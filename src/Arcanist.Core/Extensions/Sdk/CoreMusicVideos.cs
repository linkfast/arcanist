using Arcanist.Core.Application;
using Arcanist.Core.Application.Videos;
using Arcanist.Core.Data;
using Arcanist.Core.Data.Entities;
using Arcanist.Core.Hosting;
using Arcanist.Core.Scanning;
using Arcanist.Core.Storage;
using Arcanist.Core.Videos;
using Arcanist.Extensibility;
using Microsoft.EntityFrameworkCore;

namespace Arcanist.Core.Extensions.Sdk;

/// <summary>The server's music videos, for extensions (<see cref="IMusicVideos"/>).</summary>
internal sealed class CoreMusicVideos(
    IArcanistDbContextFactory databases,
    ILibraryStorageResolver storages,
    IMusicLibraries libraries,
    VideoSyncSupport videoSync,
    ArtworkStore artwork,
    ArcanistPaths paths,
    ILogger<CoreMusicVideos> logger) : IMusicVideos
{
    public async Task<IReadOnlyList<LibraryVideo>> VideosAsync(Guid libraryId, CancellationToken cancellationToken)
    {
        await using var db = databases.CreateDbContext();
        var videos = await db.MusicVideos.AsNoTracking().Include(v => v.LibrarySource)
            .Where(v => v.MissingSince == null && v.LibrarySource.LibraryId == libraryId && v.LibrarySource.Kind == LibrarySourceKind.Local)
            .OrderBy(v => v.NormalizedTitle).ThenBy(v => v.Id)
            .ToListAsync(cancellationToken);
        return videos.Select(ToModel).ToList();
    }

    public async Task<LibraryVideo?> VideoAsync(Guid videoId, CancellationToken cancellationToken)
    {
        await using var db = databases.CreateDbContext();
        return await db.MusicVideos.AsNoTracking().Include(v => v.LibrarySource)
            .SingleOrDefaultAsync(v => v.Id == videoId && v.MissingSince == null, cancellationToken) is { } video
            ? ToModel(video)
            : null;
    }

    public async Task<LibraryVideoDetails> DetailsAsync(LibraryVideo video, CancellationToken cancellationToken)
    {
        await using var db = databases.CreateDbContext();
        var row = await db.MusicVideos.AsNoTracking().Include(v => v.LibrarySource).ThenInclude(s => s.Library)
            .SingleOrDefaultAsync(v => v.Id == video.Id, cancellationToken);
        if (row is null)
            return new LibraryVideoDetails(video, null, LibraryVideoSync.Unavailable, null, []);

        // The song as the video's own audience has it: shared libraries, and the owner's when the video is theirs.
        var owner = row.LibrarySource.Library.OwnerUserId;
        var files = db.MediaFiles.Where(f => f.LibrarySource.Library.OwnerUserId == null || f.LibrarySource.Library.OwnerUserId == owner);
        var song = await VideoAudio.SongAsync(db, row.TrackId, row.RecordingId, files, cancellationToken);
        var version = videoSync.Version;
        var alignment = song is null
            ? null
            : await db.VideoAlignments.AsNoTracking()
                .FirstOrDefaultAsync(a => a.VideoHash == row.ContentHash && a.AudioHash == song.ContentHash && a.AlignerVersion == version, cancellationToken);
        // A video synced by hand is not an aligner's work: the SDK has no way to say so yet, and passing it as
        // aligned would put the automatic sync's mark on it.
        var automatic = ManualSync.OffsetFor(row, song) is null ? VideoClips.Sync(row, song, alignment, videoSync.Available) : VideoSync.Unavailable;
        var sync = automatic switch
        {
            VideoSync.Ready => LibraryVideoSync.Ready,
            VideoSync.NoMatch => LibraryVideoSync.NoMatch,
            VideoSync.Pending => LibraryVideoSync.Pending,
            _ => LibraryVideoSync.Unavailable,
        };
        var segments = sync == LibraryVideoSync.Ready
            ? VideoMix.Parse(alignment!.Segments)
                .Select(s => new LibraryVideoSegment(s.VideoStartMs, s.VideoEndMs, s.FromTrack, s.FromTrack ? s.TrackStartMs : null,
                    s.FromTrack ? s.Rate : null, s.Similarity))
                .ToList()
            : [];
        return new LibraryVideoDetails(video, song is null ? null : await libraries.FileAsync(song.FileId, cancellationToken), sync,
            sync == LibraryVideoSync.Ready ? alignment!.Coverage : null, segments);
    }

    public async Task<LocalSongFile> OpenAsync(LibraryVideo video, CancellationToken cancellationToken)
    {
        LibrarySource source;
        await using (var db = databases.CreateDbContext())
            source = await db.LibrarySources.AsNoTracking().SingleOrDefaultAsync(s => s.Id == video.FolderId, cancellationToken)
                     ?? throw new SongUnavailableException(ErrorCodes.NotFound);
        var storage = storages.For(source.Kind);
        var location = StorageLocation.From(source);
        if (storage.TryGetLocalPath(location, video.Path) is { } local)
            return File.Exists(local) ? new LocalSongFile(local, false) : throw new SongUnavailableException(ErrorCodes.NotFound);

        var folder = Path.Combine(paths.Cache, "extensions");
        Directory.CreateDirectory(folder);
        var copy = Path.Combine(folder, $"{Guid.NewGuid():N}{Path.GetExtension(video.Path)}");
        try
        {
            await using (var input = await storage.OpenReadAsync(location, video.Path, cancellationToken))
            await using (var output = File.Create(copy))
                await input.CopyToAsync(output, cancellationToken);
            return new LocalSongFile(copy, true);
        }
        catch (Exception e) when (e is IOException or HttpRequestException or UnauthorizedAccessException)
        {
            File.Delete(copy);
            logger.LogWarning("Reading {Path} for an extension failed: {Error}", video.Path, e.Message);
            throw new SongUnavailableException(e.Message == ErrorCodes.DownloadNotAllowed ? ErrorCodes.DownloadNotAllowed
                : e is FileNotFoundException ? ErrorCodes.NotFound : ErrorCodes.UploadFailed);
        }
    }

    public async Task<SongArtwork?> PosterAsync(Guid videoId, long maxBytes, CancellationToken cancellationToken)
    {
        await using var db = databases.CreateDbContext();
        var poster = await db.MusicVideos.AsNoTracking()
            .Where(v => v.Id == videoId && v.Artwork != null)
            .Select(v => new { v.Artwork!.Hash, v.Artwork.MimeType })
            .FirstOrDefaultAsync(cancellationToken);
        if (poster is null)
            return null;
        var file = artwork.PathFor(poster.Hash, poster.MimeType);
        return File.Exists(file) && new FileInfo(file).Length <= maxBytes ? new SongArtwork(await File.ReadAllBytesAsync(file, cancellationToken), poster.MimeType) : null;
    }

    private static LibraryVideo ToModel(MusicVideo v) => new(
        v.Id, v.LibrarySource.LibraryId, v.LibrarySourceId,
        v.LibrarySource.Kind switch
        {
            LibrarySourceKind.S3 => LibraryFolderKind.S3,
            LibrarySourceKind.Peer => LibraryFolderKind.Peer,
            LibrarySourceKind.UltimateCloud => LibraryFolderKind.UltimateCloud,
            _ => LibraryFolderKind.Local,
        },
        v.RelativePath, v.ContentHash, v.Size, v.Title, v.Artist, v.DurationMs, v.Width, v.Height, v.IsLive);
}