using Arcanist.Core.Application.Videos;

namespace Arcanist.Core.Videos;

/// <summary>The video being synced right now.</summary>
public sealed record VideoSyncNow(Guid VideoId, VideoSyncStage Stage, double Progress, DateTime StartedAt, DateTime LastActivityAt);

/// <summary>What the sync is doing, for the panel to show, and the way to make it let go of a video.</summary>
public sealed class VideoSyncActivity(TimeProvider time)
{
    private readonly Lock _gate = new();
    private VideoSyncNow? _current;
    private CancellationTokenSource? _skip;

    public VideoSyncNow? Current
    {
        get
        {
            lock (_gate)
                return _current;
        }
    }

    /// <summary>Starts on a video; the token it returns is cancelled when someone skips it.</summary>
    internal CancellationToken Start(Guid videoId)
    {
        lock (_gate)
        {
            var now = time.GetUtcNow().UtcDateTime;
            _skip = new CancellationTokenSource();
            _current = new VideoSyncNow(videoId, VideoSyncStage.Preparing, 0, now, now);
            return _skip.Token;
        }
    }

    internal void Report(VideoSyncStage stage, double progress)
    {
        lock (_gate)
        {
            if (_current is { } current)
                _current = current with { Stage = stage, Progress = Overall(stage, progress), LastActivityAt = time.GetUtcNow().UtcDateTime };
        }
    }

    internal void End()
    {
        lock (_gate)
        {
            _current = null;
            _skip?.Dispose();
            _skip = null;
        }
    }

    /// <summary>Lets go of the video being synced, if it is that one.</summary>
    public bool Skip(Guid videoId)
    {
        lock (_gate)
        {
            if (_current?.VideoId != videoId || _skip is null)
                return false;
            _skip.Cancel();
            return true;
        }
    }

    // Reading the video takes most of it; comparing both is short and gives no progress of its own.
    private static double Overall(VideoSyncStage stage, double progress) => stage switch
    {
        VideoSyncStage.Video => 0.6 * Math.Clamp(progress, 0, 1),
        VideoSyncStage.Song => 0.6 + 0.3 * Math.Clamp(progress, 0, 1),
        VideoSyncStage.Comparing => 0.9,
        _ => 0,
    };
}
