using Arcanist.Core.Analysis;
using Arcanist.Core.Application.Catalog;
using Arcanist.Core.Auth;
using Arcanist.Core.Data;
using Arcanist.Core.Data.Entities;
using Arcanist.Core.Data.Search;
using Arcanist.Core.Extensions;
using Arcanist.Core.Setup;
using Arcanist.Core.Storage;
using Arcanist.Core.Videos;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace Arcanist.Core.Application.Videos;

/// <summary>
/// The music videos of the libraries: listing them (what the user can access), linking them to their songs by hand,
/// marking them live, aligning them again and deleting them (to the trash of their location), and the settings of
/// whose audio plays with them.
/// </summary>
public sealed class MusicVideoService(
    ArcanistDbContext db,
    VideoSyncSupport videoSync,
    AccessGuard guard,
    CatalogService catalog,
    VideoClips clips,
    VideoSettings settings,
    VideoStore store,
    VideoSignals signals,
    ILibraryStorageResolver storages,
    ExtensionHost extensions,
    SettingsStore serverSettings,
    IOptionsMonitor<AnalysisOptions> analysis,
    VideoSyncActivity activity,
    VideoAlignmentWorker worker,
    TimeProvider time)
{
    public async Task<VideoClipPage> ListAsync(MusicVideosInput input, CancellationToken cancellationToken)
    {
        var access = guard.Authenticated();
        var videos = catalog.VisibleVideos(access).Include(v => v.LibrarySource).AsQueryable();
        if (Libraries.VirtualLibraries.Filter(input.LibraryId) is { } library)
        {
            if (!access.CanAccessLibrary(library))
                throw new ArcanistException.NotFound();
            videos = videos.Where(v => v.LibrarySource.LibraryId == library);
        }
        if (input.Linked is { } linked)
            videos = linked ? videos.Where(v => v.RecordingId != null) : videos.Where(v => v.RecordingId == null);
        if (input.Live is { } live)
            videos = videos.Where(v => v.IsLive == live);
        if (input.TrackId is { } trackId)
        {
            var recording = await db.Tracks.Where(t => t.Id == trackId).Select(t => (Guid?)t.RecordingId).SingleOrDefaultAsync(cancellationToken);
            videos = videos.Where(v => v.TrackId == trackId || (recording != null && v.RecordingId == recording));
        }
        if (FullTextSearch.Match(db, SearchKind.MusicVideos, input.Search) is { } hits)
            videos = videos.Where(v => hits.Any(h => h.Id == v.Id));
        if (input.Sync is { } state)
        {
            var ids = InState(videos, catalog.VisibleFiles(access), state);
            videos = videos.Where(v => ids.Contains(v.Id));
        }

        var (page, next, total) = await Keyset.PageAsync(videos, v => v.NormalizedTitle, input.After, input.First, cancellationToken);
        return new VideoClipPage(await clips.BuildAsync(page, access, guard.SessionId, catalog.VisibleFiles(access), false, cancellationToken), next, total);
    }

    /// <summary>How the sync of the videos the user sees is going, in all libraries or one.</summary>
    public async Task<VideoSyncOverview> SyncOverviewAsync(Guid? libraryId, CancellationToken cancellationToken)
    {
        var access = guard.Authenticated();
        var videos = catalog.VisibleVideos(access);
        if (Libraries.VirtualLibraries.Filter(libraryId) is { } library)
        {
            if (!access.CanAccessLibrary(library))
                throw new ArcanistException.NotFound();
            videos = videos.Where(v => v.LibrarySource.LibraryId == library);
        }

        var provider = videoSync.Provider;
        var files = catalog.VisibleFiles(access);
        var states = Describe(videos, files);
        var total = await videos.CountAsync(cancellationToken);
        var synced = await states.CountAsync(x => x.HasSong && (x.Manual || x.Aligned), cancellationToken);
        var manual = await states.CountAsync(x => x.HasSong && x.Manual, cancellationToken);
        var pending = states.Where(x => x.HasSong && !x.Manual && !x.Aligned && !x.Failed && x.Readable);
        var problems = provider is null ? 0 : await pending.CountAsync(x => x.Problem, cancellationToken);
        var waiting = await pending.CountAsync(cancellationToken) - problems;
        // Listened to without a match: done too, as far as the automatic sync goes.
        var unmatched = await states.CountAsync(x => x.HasSong && !x.Manual && !x.Aligned && x.Failed && x.Readable, cancellationToken);
        var syncing = provider is null ? 0 : waiting;
        var done = synced - manual + unmatched;
        var paused = !analysis.CurrentValue.Enabled
                     || !await serverSettings.GetAsync(SettingKeys.AnalysisEnabled, true, cancellationToken);
        var broken = videoSync.Broken;
        return new VideoSyncOverview(provider is not null, (provider ?? broken) is { } offered ? extensions.NameOf(offered) : null, broken is not null, paused, total, synced, manual,
            syncing, waiting - syncing, total - synced - waiting - problems,
            provider is null || done + syncing == 0 ? null : done / (double)(done + syncing), problems);
    }

    /// <summary>The video being synced now and those that could not be, among the ones the user sees.</summary>
    public async Task<VideoSyncQueue> SyncQueueAsync(Guid? libraryId, CancellationToken cancellationToken)
    {
        var access = guard.Authenticated();
        var videos = catalog.VisibleVideos(access);
        if (Libraries.VirtualLibraries.Filter(libraryId) is { } library)
        {
            if (!access.CanAccessLibrary(library))
                throw new ArcanistException.NotFound();
            videos = videos.Where(v => v.LibrarySource.LibraryId == library);
        }

        VideoSyncJobInfo? current = null;
        if (activity.Current is { } now
            && await videos.Where(v => v.Id == now.VideoId).Select(v => new { v.Title, v.Artist }).SingleOrDefaultAsync(cancellationToken) is { } playing)
        {
            current = new VideoSyncJobInfo(now.VideoId, playing.Title, playing.Artist, now.Stage, now.Progress, now.StartedAt,
                Math.Max(0, (int)(time.GetUtcNow().UtcDateTime - now.LastActivityAt).TotalSeconds));
        }

        // Technical messages may name files: only for who manages them.
        var manages = access.Has(Permissions.ManageLibraries) || access.Has(Permissions.EditMetadata);
        var failures = await db.VideoSyncFailures.AsNoTracking()
            .Join(videos.Where(v => v.ManualSyncOffsetMs == null), f => f.VideoId, v => v.Id, (f, v) => new { Failure = f, Video = v })
            .Where(x => x.Failure.VideoHash == x.Video.ContentHash)
            .OrderByDescending(x => x.Failure.FailedAt)
            .Take(100)
            .Select(x => new { x.Video.Id, x.Video.Title, x.Video.Artist, x.Failure.Problem, x.Failure.Message, x.Failure.Attempts, x.Failure.FailedAt, x.Failure.RetryAt })
            .ToListAsync(cancellationToken);
        return new VideoSyncQueue(current, failures.Select(x => new VideoSyncProblemInfo(x.Id, x.Title, x.Artist, x.Problem,
            manages ? x.Message : null, x.Attempts, x.FailedAt, x.RetryAt)).ToList());
    }

    /// <summary>Tries again the videos that could not be synced: one, or all those the user sees. Returns how many.</summary>
    public async Task<int> RetrySyncAsync(Guid? videoId, CancellationToken cancellationToken)
    {
        var access = Manager();
        if (!videoSync.Available)
            throw new ArcanistException.Conflict(ErrorCodes.VideoSyncUnavailable);
        var videos = catalog.VisibleVideos(access);
        if (videoId is { } one)
        {
            await FindAsync(access, one, cancellationToken);
            videos = videos.Where(v => v.Id == one);
        }

        var ids = await db.VideoSyncFailures.Where(f => videos.Any(v => v.Id == f.VideoId)).Select(f => f.VideoId).ToListAsync(cancellationToken);
        await db.VideoSyncFailures.Where(f => ids.Contains(f.VideoId)).ExecuteDeleteAsync(cancellationToken);
        // One asked for by name goes first; all of them keep the usual order.
        if (videoId is { } asked)
            await RequestAlignmentAsync(asked, cancellationToken);
        worker.Retry(ids);
        return ids.Count;
    }

    /// <summary>Stops syncing the video being synced now; it waits until someone asks for it again.</summary>
    public async Task<bool> SkipSyncAsync(Guid id, CancellationToken cancellationToken)
    {
        var access = Manager();
        await FindAsync(access, id, cancellationToken);
        return activity.Skip(id);
    }

    /// <summary>What decides a video's sync state, for the user's copies of its song (see <see cref="VideoClips.Sync"/>).</summary>
    private sealed class SyncFacts
    {
        public Guid Id { get; init; }
        public bool HasSong { get; init; }
        public bool Manual { get; init; }
        public bool Readable { get; init; }
        public bool Aligned { get; init; }
        public bool Failed { get; init; }
        public bool Problem { get; init; }
    }

    private IQueryable<SyncFacts> Describe(IQueryable<MusicVideo> videos, IQueryable<MediaFile> files)
    {
        // Without an aligner the version matches no alignment: only manual syncs play with their song.
        var version = videoSync.Version;
        var songs = files.Where(f => f.MissingSince == null
                                     && (f.LibrarySource.Kind == LibrarySourceKind.Local || f.LibrarySource.Kind == LibrarySourceKind.S3));
        // Initializers, not a constructor: EF can only filter further on those.
        return videos.Select(v => new SyncFacts
        {
            Id = v.Id,
            Problem = db.VideoSyncFailures.Any(f => f.VideoId == v.Id && f.VideoHash == v.ContentHash),
            HasSong = songs.Any(f => f.TrackId == v.TrackId || (v.RecordingId != null && f.Track.RecordingId == v.RecordingId)),
            Manual = v.ManualSyncOffsetMs != null,
            Readable = v.LibrarySource.Kind == LibrarySourceKind.Local || v.LibrarySource.Kind == LibrarySourceKind.S3,
            Aligned = db.VideoAlignments.Any(a => a.VideoHash == v.ContentHash && a.AlignerVersion == version && a.State == VideoAlignmentState.Aligned
                && songs.Any(f => f.ContentHash == a.AudioHash && (f.TrackId == v.TrackId || (v.RecordingId != null && f.Track.RecordingId == v.RecordingId)))),
            Failed = db.VideoAlignments.Any(a => a.VideoHash == v.ContentHash && a.AlignerVersion == version && a.State != VideoAlignmentState.Aligned
                && songs.Any(f => f.ContentHash == a.AudioHash && (f.TrackId == v.TrackId || (v.RecordingId != null && f.Track.RecordingId == v.RecordingId)))),
        });
    }

    private IQueryable<Guid> InState(IQueryable<MusicVideo> videos, IQueryable<MediaFile> files, VideoSyncFilter state)
    {
        var facts = Describe(videos, files);
        var available = videoSync.Available;
        facts = state switch
        {
            VideoSyncFilter.Synced => facts.Where(x => x.HasSong && (x.Manual || x.Aligned)),
            VideoSyncFilter.Syncing => facts.Where(x => available && x.HasSong && !x.Manual && !x.Aligned && !x.Failed && x.Readable && !x.Problem),
            VideoSyncFilter.Problems => facts.Where(x => available && x.HasSong && !x.Manual && !x.Aligned && !x.Failed && x.Readable && x.Problem),
            VideoSyncFilter.Unsynced => facts.Where(x => !available && x.HasSong && !x.Manual && !x.Aligned && !x.Failed && x.Readable),
            _ => facts.Where(x => !x.HasSong || (!x.Manual && !x.Aligned && (x.Failed || !x.Readable))),
        };
        return facts.Select(x => x.Id);
    }

    public async Task<VideoClip> GetAsync(Guid id, CancellationToken cancellationToken)
    {
        var access = guard.Authenticated();
        var video = await FindAsync(access, id, cancellationToken);
        return (await clips.BuildAsync([video], access, guard.SessionId, catalog.VisibleFiles(access), true, cancellationToken))[0];
    }

    /// <summary>Links the video to a track's song (or, with no track, leaves it unlinked); scans keep it so.</summary>
    public async Task<VideoClip> LinkAsync(Guid id, Guid? trackId, CancellationToken cancellationToken)
    {
        var access = Manager();
        var video = await FindAsync(access, id, cancellationToken, tracked: true);
        if (trackId is { } track)
        {
            var recording = await catalog.Visible(access, null).Where(t => t.Id == track).Select(t => (Guid?)t.RecordingId).SingleOrDefaultAsync(cancellationToken)
                             ?? throw ArcanistException.Field("trackId", ErrorCodes.NotFound);
            // Another song starts somewhere else.
            if (video.RecordingId != recording)
                video.ManualSyncOffsetMs = null;
            video.TrackId = track;
            video.RecordingId = recording;
            video.LinkMethod = VideoLinkMethod.Manual;
        }
        else
        {
            video.TrackId = null;
            video.RecordingId = null;
            video.LinkMethod = null;
            video.ManualSyncOffsetMs = null;
        }
        video.LinkLocked = true;
        await db.SaveChangesAsync(cancellationToken);
        await RequestAlignmentAsync(video.Id, cancellationToken);
        return await GetAsync(id, cancellationToken);
    }

    /// <summary>Gives the video back to the automatic linking (what scans would do).</summary>
    public async Task<VideoClip> UnlockAsync(Guid id, CancellationToken cancellationToken)
    {
        var access = Manager();
        var video = await FindAsync(access, id, cancellationToken, tracked: true);
        video.LinkLocked = false;
        video.LiveLocked = false;
        video.ManualSyncOffsetMs = null;
        video.IsLive = VideoTitles.IsLive(video.Title);
        if (await VideoLinker.FindAsync(db, video, cancellationToken) is { } link)
        {
            video.TrackId = link.TrackId;
            video.RecordingId = link.RecordingId;
            video.LinkMethod = link.Method;
        }
        else
        {
            video.TrackId = null;
            video.RecordingId = null;
            video.LinkMethod = null;
        }
        await db.SaveChangesAsync(cancellationToken);
        await RequestAlignmentAsync(video.Id, cancellationToken);
        return await GetAsync(id, cancellationToken);
    }

    public async Task<VideoClip> SetLiveAsync(Guid id, bool live, CancellationToken cancellationToken)
    {
        var access = Manager();
        var video = await FindAsync(access, id, cancellationToken, tracked: true);
        video.IsLive = live;
        video.LiveLocked = true;
        await db.SaveChangesAsync(cancellationToken);
        return await GetAsync(id, cancellationToken);
    }

    /// <summary>
    /// Sets where the song starts in the video (a manual sync, which wins over the aligner's and needs no
    /// extension), or with null goes back to the automatic sync. The link to the song is kept from then on.
    /// </summary>
    public async Task<VideoClip> SetSyncOffsetAsync(Guid id, int? offsetMs, CancellationToken cancellationToken)
    {
        var access = Manager();
        var video = await FindAsync(access, id, cancellationToken, tracked: true);
        if (offsetMs is { } offset)
        {
            var song = await VideoAudio.SongAsync(db, video.TrackId, video.RecordingId, catalog.VisibleFiles(access), cancellationToken);
            if (song is null || video.LibrarySource.Kind is not (LibrarySourceKind.Local or LibrarySourceKind.S3))
                throw new ArcanistException.Conflict(ErrorCodes.VideoNotSyncable);
            if (!ManualSync.IsValid(offset, video.DurationMs, song.DurationMs))
                throw ArcanistException.Field("offsetMs", ErrorCodes.InvalidFormat);
            video.LinkLocked = true;
        }
        video.ManualSyncOffsetMs = offsetMs;
        await db.SaveChangesAsync(cancellationToken);
        if (offsetMs is null)
            await RequestAlignmentAsync(video.Id, cancellationToken);
        else
            // The mix is made ahead, as after an alignment.
            signals.Aligned(video.Id);
        return await GetAsync(id, cancellationToken);
    }

    /// <summary>Aligns the video again first of all (after its song's audio changed, or to retry a failure).</summary>
    public async Task<VideoClip> RealignAsync(Guid id, CancellationToken cancellationToken)
    {
        var access = Manager();
        var video = await FindAsync(access, id, cancellationToken);
        // Without anything to align with, what was aligned stays for when there is.
        if (!videoSync.Available)
            throw new ArcanistException.Conflict(ErrorCodes.VideoSyncUnavailable);
        await db.VideoAlignments.Where(a => a.VideoHash == video.ContentHash).ExecuteDeleteAsync(cancellationToken);
        await db.VideoSyncFailures.Where(f => f.VideoId == video.Id).ExecuteDeleteAsync(cancellationToken);
        worker.Retry([video.Id]);
        await RequestAlignmentAsync(video.Id, cancellationToken);
        return await GetAsync(id, cancellationToken);
    }

    /// <summary>Moves the video's file to the trash of its location and removes it from the catalog.</summary>
    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken)
    {
        var access = guard.Permission(Permissions.DeleteTracks);
        var video = await FindAsync(access, id, cancellationToken);
        if (!access.CanChange(video.LibrarySource.LibraryId))
            throw new ArcanistException.Forbidden(ErrorCodes.LibraryReadOnly);
        if (video.LibrarySource.Kind is not (LibrarySourceKind.Local or LibrarySourceKind.S3))
            throw new ArcanistException.Conflict(ErrorCodes.ReadOnly);
        var location = StorageLocation.From(video.LibrarySource);
        try
        {
            await storages.For(location.Kind).TrashAsync(location, video.RelativePath, cancellationToken);
        }
        catch (FileNotFoundException)
        {
        }
        await db.MusicVideos.Where(v => v.Id == id).ExecuteDeleteAsync(cancellationToken);
    }

    public async Task<VideoSettingsInfo> SettingsAsync(CancellationToken cancellationToken)
    {
        guard.Permission(Permissions.ManageSettings);
        var config = await settings.GetAsync(cancellationToken);
        var version = videoSync.Version;
        var videos = await db.MusicVideos.CountAsync(v => v.MissingSince == null, cancellationToken);
        var linked = await db.MusicVideos.CountAsync(v => v.MissingSince == null && v.RecordingId != null, cancellationToken);
        // Synced is only what plays its song: a video listened to without a match is neither that nor waiting.
        var aligned = await db.MusicVideos.CountAsync(v => v.MissingSince == null && v.RecordingId != null
            && (v.ManualSyncOffsetMs != null || db.VideoAlignments.Any(a => a.VideoHash == v.ContentHash && a.AlignerVersion == version
                && a.State == VideoAlignmentState.Aligned)), cancellationToken);
        var waiting = await db.MusicVideos.CountAsync(v => v.MissingSince == null && v.RecordingId != null && v.ManualSyncOffsetMs == null
            && !db.VideoAlignments.Any(a => a.VideoHash == v.ContentHash && a.AlignerVersion == version), cancellationToken);
        return new VideoSettingsInfo(config.DefaultAudio, config.CacheMaxBytes, config.CacheMaxAgeDays, config.PrepareLibraryIds, config.PrepareHeights,
            config.PrepareWhenPlayed, store.Cache.Usage().Bytes, store.PreparedBytes(), videos, linked, aligned, waiting, videoSync.Available);
    }

    public async Task<VideoSettingsInfo> SetSettingsAsync(VideoSettingsInput input, CancellationToken cancellationToken)
    {
        guard.Permission(Permissions.ManageSettings);
        if (input.PrepareHeights.Any(h => !VideoLadder.Heights.Contains(h)))
            throw ArcanistException.Field("prepareHeights", ErrorCodes.InvalidFormat);
        await settings.SetAsync(new VideoConfig(input.DefaultAudio, input.CacheMaxBytes, input.CacheMaxAgeDays, input.PrepareLibraryIds,
            input.PrepareHeights, input.PrepareWhenPlayed), cancellationToken);
        return await SettingsAsync(cancellationToken);
    }

    public async Task<MyVideoSettings> MySettingsAsync(CancellationToken cancellationToken)
    {
        var access = guard.Authenticated();
        var mine = await settings.UserAsync(access.UserId, cancellationToken);
        var server = (await settings.GetAsync(cancellationToken)).DefaultAudio;
        return new MyVideoSettings(mine.Audio, server, mine.Audio ?? server);
    }

    public async Task<MyVideoSettings> SetMySettingsAsync(VideoAudioMode? audio, CancellationToken cancellationToken)
    {
        var access = guard.Authenticated();
        await settings.SetUserAsync(access.UserId, new UserVideoConfig(audio), cancellationToken);
        return await MySettingsAsync(cancellationToken);
    }

    private UserAccess Manager()
    {
        var access = guard.Authenticated();
        if (!access.Has(Permissions.ManageLibraries) && !access.Has(Permissions.EditMetadata))
            throw new ArcanistException.Forbidden();
        return access;
    }

    private async Task<MusicVideo> FindAsync(UserAccess access, Guid id, CancellationToken cancellationToken, bool tracked = false)
    {
        var videos = catalog.VisibleVideos(access).Include(v => v.LibrarySource);
        return await (tracked ? videos : videos.AsNoTracking()).SingleOrDefaultAsync(v => v.Id == id, cancellationToken)
               ?? throw new ArcanistException.NotFound();
    }

    private Task RequestAlignmentAsync(Guid videoId, CancellationToken cancellationToken) =>
        VideoAlignmentQueue.RequestFirstAsync(db, signals, videoId, time.GetUtcNow().UtcDateTime, cancellationToken);
}
