using System.Collections.Concurrent;
using System.Text.Json;
using Arcanist.Core.Analysis;
using Arcanist.Core.Application.Scanning;
using Arcanist.Core.Application.Videos;
using Arcanist.Core.Extensions;
using ScanJob = Arcanist.Core.Application.Scanning.ScanJob;
using Arcanist.Core.Data;
using Arcanist.Core.Data.Entities;
using Arcanist.Core.Hosting;
using Arcanist.Core.Media;
using Arcanist.Core.Setup;
using Arcanist.Core.Storage;
using Arcanist.Extensibility;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace Arcanist.Core.Videos;

/// <summary>
/// Aligns each linked music video with the audio of its song, in the background: first the videos someone asked
/// for, then every video whose alignment is missing for this aligner version. One at a time, on a low-priority
/// thread, waiting while scans run; while streams run only the videos asked for (one being watched before it is
/// aligned is asked for by its stream: <see cref="VideoAlignmentQueue"/>). The aligning itself is an extension's
/// (<see cref="IVideoSyncProvider"/>): without one, or with the audio analysis switched off, it does nothing. Database
/// work goes in short maintenance units; decoding and aligning happen outside them.
/// </summary>
public sealed class VideoAlignmentWorker(
    IArcanistDbContextFactory databases,
    ILibraryStorageResolver storages,
    VideoLinker linker,
    VideoSignals signals,
    VideoSyncSupport videoSync,
    ExtensionHost extensions,
    SettingsStore settings,
    ScanEvents scans,
    StreamActivity streams,
    FfmpegLocator ffmpeg,
    IOptionsMonitor<SetupOptions> setup,
    IOptionsMonitor<AnalysisOptions> options,
    ArcanistPaths paths,
    VideoSyncActivity activity,
    TimeProvider time,
    DatabaseMaintenance maintenance,
    ILogger<VideoAlignmentWorker> logger) : BackgroundService, IObserver<ScanJob>
{
    private static readonly TimeSpan IdleDelay = TimeSpan.FromMinutes(10);
    private static readonly TimeSpan RetryUnreadable = TimeSpan.FromHours(1);

    private readonly SemaphoreSlim _wake = new(0);
    private readonly ConcurrentDictionary<Guid, DateTime> _unreadable = new();
    private bool _toldBroken;
    private bool _noProcess;

    /// <summary>A sync process that says nothing for this long is hung, and killed.</summary>
    internal TimeSpan Stall { get; set; } = TimeSpan.FromMinutes(3);

    /// <summary>How long one video may take at most.</summary>
    internal TimeSpan Limit { get; set; } = TimeSpan.FromMinutes(20);

    public void Wake()
    {
        if (_wake.CurrentCount == 0)
            _wake.Release();
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        await Task.Yield();
        using var subscription = scans.Subscribe(this);
        linker.Linked += Wake;
        signals.AlignmentRequested += Wake;
        // Switching the provider's extension on starts the backlog at once.
        extensions.EnabledChanged += Switched;
        try
        {
            while (!stoppingToken.IsCancellationRequested)
            {
                TimeSpan delay;
                try
                {
                    delay = await RunOnceAsync(stoppingToken);
                }
                catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
                {
                    return;
                }
                catch (Exception e)
                {
                    logger.LogError(e, "Music video alignment failed");
                    delay = TimeSpan.FromMinutes(1);
                }

                if (delay > TimeSpan.Zero)
                {
                    try
                    {
                        await _wake.WaitAsync(delay, stoppingToken);
                    }
                    catch (OperationCanceledException)
                    {
                        return;
                    }
                }
            }
        }
        finally
        {
            extensions.EnabledChanged -= Switched;
            signals.AlignmentRequested -= Wake;
            linker.Linked -= Wake;
        }
    }

    private void Switched(string extensionId) => Wake();

    /// <summary>Aligns one video and says how long to wait before the next.</summary>
    internal async Task<TimeSpan> RunOnceAsync(CancellationToken cancellationToken)
    {
        if (videoSync.Broken is not null && !_toldBroken)
        {
            _toldBroken = true;
            logger.LogWarning("The extension that syncs music videos cannot load its engine on this machine ({Platform}): videos are not synced",
                System.Runtime.InteropServices.RuntimeInformation.RuntimeIdentifier);
        }
        if (!options.CurrentValue.Enabled || !setup.CurrentValue.Completed || !databases.IsConfigured || videoSync.Provider is not { } provider)
            return IdleDelay;
        if (!await settings.GetAsync(SettingKeys.AnalysisEnabled, true, cancellationToken))
            return IdleDelay;
        if (scans.HasActiveJobs)
            return TimeSpan.FromSeconds(15);
        // While something streams only what was asked for goes ahead (above all the video being watched, which sounds
        // with its own audio until then); the backlog waits for the streams to end.
        var streaming = streams.Active > 0;

        var ffmpegPath = (await ffmpeg.GetAsync(cancellationToken))?.Path;
        var version = provider.Version;
        if (await DbAsync(db => NextAsync(db, version, ffmpegPath is not null, streaming, cancellationToken), cancellationToken) is not { } item)
            return streaming ? TimeSpan.FromSeconds(15) : IdleDelay;

        // Said before starting, so that a log shows which video it is on.
        logger.LogInformation("Syncing music video {Path} with its song", item.VideoPath);
        var skip = activity.Start(item.VideoId);
        using var run = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken, skip);
        try
        {
            var outcome = await AlignAsync(provider, item, ffmpegPath, run.Token);
            if (outcome is null)
            {
                logger.LogWarning("The extension that syncs music videos gave no aligner for {Path}", item.VideoPath);
                await FailAsync(item, VideoSyncProblem.Failed, "The extension gave no aligner.", cancellationToken);
            }
            else
            {
                await DbAsync(db => SaveAsync(db, version, item, outcome, cancellationToken), cancellationToken);
                signals.Aligned(item.VideoId);
                logger.LogInformation("Music video {Path} listened to: {Result} {Error}", item.VideoPath, outcome.Status, outcome.Error);
            }
        }
        catch (Exception e) when (!cancellationToken.IsCancellationRequested)
        {
            // One video never holds back the others: whatever happens to it, the next one goes ahead.
            var problem = skip.IsCancellationRequested ? VideoSyncProblem.Skipped
                : e switch
                {
                    VideoSyncStopped stopped => stopped.Problem,
                    TimeoutException => VideoSyncProblem.TimedOut,
                    IOException or HttpRequestException or UnauthorizedAccessException => VideoSyncProblem.Unreadable,
                    _ => VideoSyncProblem.Failed,
                };
            logger.LogWarning(e, "Music video {Path} could not be synced: {Problem}", item.VideoPath, problem);
            await FailAsync(item, problem, problem == VideoSyncProblem.Skipped ? null : e.Message, cancellationToken);
        }
        finally
        {
            activity.End();
        }

        return TimeSpan.Zero;
    }

    /// <summary>Tries these again at once, whatever happened to them before.</summary>
    internal void Retry(IEnumerable<Guid> videoIds)
    {
        foreach (var id in videoIds)
            _unreadable.TryRemove(id, out _);
        Wake();
    }

    private async Task FailAsync(WorkItem item, VideoSyncProblem problem, string? message, CancellationToken cancellationToken) =>
        await DbAsync(async db =>
        {
            var failure = await db.VideoSyncFailures.SingleOrDefaultAsync(f => f.VideoId == item.VideoId, cancellationToken);
            if (failure is null)
            {
                if (!await db.MusicVideos.AnyAsync(v => v.Id == item.VideoId, cancellationToken))
                    return 0;
                failure = new VideoSyncFailure { VideoId = item.VideoId, VideoHash = item.VideoHash };
                db.VideoSyncFailures.Add(failure);
            }
            else if (failure.VideoHash != item.VideoHash)
            {
                failure.VideoHash = item.VideoHash;
                failure.Attempts = 0;
            }

            var now = time.GetUtcNow().UtcDateTime;
            failure.Problem = problem;
            failure.Message = message is null ? null : message[..Math.Min(message.Length, 500)];
            failure.Attempts++;
            failure.FailedAt = now;
            // A file out of reach comes back by itself; what hangs or crashes twice more waits for a person.
            failure.RetryAt = problem switch
            {
                VideoSyncProblem.Unreadable => now + RetryUnreadable,
                VideoSyncProblem.Skipped => null,
                _ => failure.Attempts switch { 1 => now + RetryUnreadable, 2 => now + RetryUnreadable * 6, _ => null },
            };
            await db.SaveChangesAsync(cancellationToken);
            await db.VideoAlignmentRequests.Where(r => r.VideoId == item.VideoId).ExecuteDeleteAsync(cancellationToken);
            return 0;
        }, cancellationToken);

    /// <summary>
    /// Lines up a pair: in a process of its own when an installed extension aligns (it can be killed whatever it is
    /// doing), else on a thread, which a timeout can only leave behind.
    /// </summary>
    private async Task<VideoSyncOutcome?> AlignAsync(IVideoSyncProvider provider, WorkItem item, string? ffmpegPath, CancellationToken cancellationToken)
    {
        using var limit = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        limit.CancelAfter(Limit);
        var copies = new List<string>();
        try
        {
            VideoSyncPair pair;
            try
            {
                var video = await LocalAsync(item.VideoLocation, item.VideoPath, copies, limit.Token);
                var song = await LocalAsync(StorageLocation.From(item.Song.Source), item.Song.RelativePath, copies, limit.Token);
                pair = new VideoSyncPair(new VideoSyncInput(video, null, null, item.VideoDurationMs),
                    new VideoSyncInput(song, item.Song.StartMs, item.Song.EndMs, item.Song.DurationMs), ffmpegPath);
            }
            catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
            {
                throw new TimeoutException("Getting the files took too long.");
            }

            if (!_noProcess && extensions.PackageOf(provider) is { } package)
            {
                try
                {
                    return await VideoSyncProcess.RunAsync(new VideoSyncProcessJob(package.Root, package.DataDirectory, package.Configuration, pair),
                        Stall, Limit, activity.Report, cancellationToken);
                }
                catch (VideoSyncProcessUnavailable e)
                {
                    _noProcess = true;
                    logger.LogWarning("Music videos cannot be synced in a process of their own here, so they are synced inside the server: {Reason}", e.Message);
                }
            }

            var token = limit.Token;
            var running = Task.Factory.StartNew(() =>
            {
                Thread.CurrentThread.Priority = ThreadPriority.BelowNormal;
                return VideoSyncRun.Run(provider, pair, activity.Report, token);
            }, token, TaskCreationOptions.LongRunning, TaskScheduler.Default);
            // An aligner left behind may still be reading its copies: they stay until it ends.
            var held = copies.ToList();
            copies.Clear();
            _ = running.ContinueWith(_ => Delete(held), CancellationToken.None, TaskContinuationOptions.None, TaskScheduler.Default);
            return await running.WaitAsync(Limit, cancellationToken);
        }
        finally
        {
            Delete(copies);
        }
    }

    private void Delete(List<string> copies)
    {
        foreach (var copy in copies)
        {
            try
            {
                File.Delete(copy);
            }
            catch (Exception e) when (e is IOException or UnauthorizedAccessException)
            {
                logger.LogDebug(e, "Cannot delete {Path}", copy);
            }
        }
    }

    /// <summary>The file on this disk: where it is, or a copy.</summary>
    private async Task<string> LocalAsync(StorageLocation location, string relativePath, List<string> copies, CancellationToken cancellationToken)
    {
        var storage = storages.For(location.Kind);
        if (storage.TryGetLocalPath(location, relativePath) is { } local)
            return local;
        var copy = Path.Combine(paths.Cache, "videos", "align", $"{Guid.NewGuid():N}{Path.GetExtension(relativePath)}");
        Directory.CreateDirectory(Path.GetDirectoryName(copy)!);
        copies.Add(copy);
        await using var input = await storage.OpenReadAsync(location, relativePath, cancellationToken);
        await using var output = File.Create(copy);
        await input.CopyToAsync(output, cancellationToken);
        return copy;
    }
    internal sealed record WorkItem(Guid VideoId, string VideoHash, StorageLocation VideoLocation, string VideoPath, int VideoDurationMs, VideoSong Song);

    private async Task<WorkItem?> NextAsync(ArcanistDbContext db, int version, bool withFfmpeg, bool requestedOnly, CancellationToken cancellationToken)
    {
        var now = time.GetUtcNow().UtcDateTime;

        var requested = await db.VideoAlignmentRequests.AsNoTracking()
            .OrderByDescending(r => r.Priority).ThenBy(r => r.RequestedAt)
            .Select(r => r.VideoId)
            .Take(20)
            .ToListAsync(cancellationToken);
        var skipped = _unreadable.Where(s => s.Value > now).Select(s => s.Key).ToList();
        var pending = requestedOnly
            ? []
            : await Pending(db, version, withFfmpeg).Where(v => !skipped.Contains(v.Id)
                    && !db.VideoSyncFailures.Any(f => f.VideoId == v.Id && f.VideoHash == v.ContentHash && (f.RetryAt == null || f.RetryAt > now)))
                .OrderBy(v => v.AddedAt).Select(v => v.Id).Take(20)
                .ToListAsync(cancellationToken);

        foreach (var id in requested.Concat(pending).Distinct())
        {
            if (_unreadable.TryGetValue(id, out var until) && until > now)
                continue;
            var video = await db.MusicVideos.AsNoTracking().Include(v => v.LibrarySource).SingleOrDefaultAsync(v => v.Id == id, cancellationToken);
            var song = video is null ? null : await VideoAudio.SongAsync(db, video.TrackId, video.RecordingId, db.MediaFiles, cancellationToken);
            var current = video is not null && song is not null && await db.VideoAlignments.AnyAsync(a => a.VideoHash == video.ContentHash
                && a.AudioHash == song.ContentHash && a.AlignerVersion == version && !(withFfmpeg && a.State == VideoAlignmentState.NeedsFfmpeg), cancellationToken);
            // What failed waits for its turn to be tried again, or for a person.
            if (video is not null && await db.VideoSyncFailures.AnyAsync(f => f.VideoId == id && f.VideoHash == video.ContentHash
                && (f.RetryAt == null || f.RetryAt > now), cancellationToken))
            {
                await db.VideoAlignmentRequests.Where(r => r.VideoId == id).ExecuteDeleteAsync(cancellationToken);
                continue;
            }

            if (video is null || video.MissingSince is not null || song is null || current || video.ManualSyncOffsetMs is not null
                || video.LibrarySource.Kind is not (LibrarySourceKind.Local or LibrarySourceKind.S3))
            {
                await db.VideoAlignmentRequests.Where(r => r.VideoId == id).ExecuteDeleteAsync(cancellationToken);
                // Nothing to align now: not asked again until something changes (a scan wakes the worker).
                if (!requested.Contains(id))
                    _unreadable[id] = now + IdleDelay;
                continue;
            }
            return new WorkItem(video.Id, video.ContentHash, StorageLocation.From(video.LibrarySource), video.RelativePath, video.DurationMs, song);
        }
        return null;
    }

    /// <summary>Linked, present videos on storage this server reads, with no alignment of this version.</summary>
    internal static IQueryable<MusicVideo> Pending(ArcanistDbContext db, int version, bool withFfmpeg) =>
        db.MusicVideos.AsNoTracking()
            .Where(v => v.MissingSince == null && v.RecordingId != null && v.ManualSyncOffsetMs == null
                        && (v.LibrarySource.Kind == LibrarySourceKind.Local || v.LibrarySource.Kind == LibrarySourceKind.S3))
            .Where(v => !db.VideoAlignments.Any(a => a.VideoHash == v.ContentHash && a.AlignerVersion == version
                                                     && !(withFfmpeg && a.State == VideoAlignmentState.NeedsFfmpeg)));

    private async Task<int> SaveAsync(ArcanistDbContext db, int version, WorkItem item, VideoSyncOutcome outcome, CancellationToken cancellationToken)
    {
        var alignment = await db.VideoAlignments.SingleOrDefaultAsync(a => a.VideoHash == item.VideoHash && a.AudioHash == item.Song.ContentHash, cancellationToken);
        if (alignment is null)
        {
            alignment = new VideoAlignment { VideoHash = item.VideoHash, AudioHash = item.Song.ContentHash };
            db.VideoAlignments.Add(alignment);
        }

        alignment.AlignerVersion = version;
        alignment.AlignedAt = time.GetUtcNow().UtcDateTime;
        alignment.Error = outcome.Error is { } error ? error[..Math.Min(error.Length, 500)] : null;
        alignment.State = outcome.Status switch
        {
            VideoSyncStatus.Unsupported => VideoAlignmentState.NeedsFfmpeg,
            VideoSyncStatus.Ok => VideoAlignmentState.NoMatch,
            _ => VideoAlignmentState.Failed,
        };
        alignment.Coverage = 0;
        alignment.VideoGainDb = 0;
        alignment.Segments = null;
        if (outcome.Json is { } json)
        {
            using var document = JsonDocument.Parse(json);
            var root = document.RootElement;
            if (root.GetProperty("matched").GetBoolean())
            {
                alignment.State = VideoAlignmentState.Aligned;
                alignment.Coverage = root.GetProperty("coverage").GetDouble();
                alignment.VideoGainDb = root.GetProperty("videoGainDb").GetDouble();
            }
            alignment.Segments = root.GetProperty("segments").GetRawText();
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
        await db.SaveChangesAsync(cancellationToken);
        await db.VideoSyncFailures.Where(f => f.VideoId == item.VideoId).ExecuteDeleteAsync(cancellationToken);
        await db.VideoAlignmentRequests.Where(r => r.VideoId == item.VideoId).ExecuteDeleteAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return 0;
    }

    private async Task<T> DbAsync<T>(Func<ArcanistDbContext, Task<T>> work, CancellationToken cancellationToken)
    {
        using (await maintenance.WorkAsync(cancellationToken))
        {
            await using var db = databases.CreateDbContext();
            return await work(db);
        }
    }

    void IObserver<ScanJob>.OnNext(ScanJob job)
    {
        if (job.Status is not (ScanStatus.Queued or ScanStatus.Running))
        {
            _unreadable.Clear();
            Wake();
        }
    }

    void IObserver<ScanJob>.OnCompleted()
    {
    }

    void IObserver<ScanJob>.OnError(Exception error)
    {
    }

    public override void Dispose()
    {
        _wake.Dispose();
        base.Dispose();
    }
}
