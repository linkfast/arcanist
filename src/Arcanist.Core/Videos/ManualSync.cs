using Arcanist.Core.Data.Entities;

namespace Arcanist.Core.Videos;

/// <summary>
/// A person's own sync of a music video with its song: the moment of the video where the song starts. It needs no
/// aligner: the song plays from there (a negative offset starts that far into the song) until one of the two ends,
/// and the video keeps its own audio around it. It wins over what an extension aligned.
/// </summary>
public static class ManualSync
{
    /// <summary>The song must sound for at least this long inside the video.</summary>
    public const int MinimumOverlapMs = 1000;

    /// <summary>A shorter rest of the video than this is left to the song's silence: too short to crossfade into.</summary>
    private const int MinimumTailMs = 500;

    public static bool IsValid(int offsetMs, int videoDurationMs, int songDurationMs) =>
        offsetMs >= (long)MinimumOverlapMs - songDurationMs && offsetMs <= (long)videoDurationMs - MinimumOverlapMs;

    public static IReadOnlyList<AlignedSegment> Segments(int offsetMs, int videoDurationMs, int songDurationMs)
    {
        var start = Math.Max(0, offsetMs);
        var end = (int)Math.Min(videoDurationMs, (long)offsetMs + songDurationMs);
        if (videoDurationMs - end < MinimumTailMs)
            end = videoDurationMs;

        var segments = new List<AlignedSegment>(3);
        if (start > 0)
            segments.Add(new AlignedSegment(0, start, false, 0, 1, null));
        segments.Add(new AlignedSegment(start, end, true, Math.Max(0, -offsetMs), 1, null));
        if (end < videoDurationMs)
            segments.Add(new AlignedSegment(end, videoDurationMs, false, 0, 1, null));
        return segments;
    }

    /// <summary>The offset in effect: the video's, while it still fits the song's copy.</summary>
    public static int? OffsetFor(MusicVideo video, VideoSong? song) =>
        song is not null && video.ManualSyncOffsetMs is { } offset && IsValid(offset, video.DurationMs, song.DurationMs) ? offset : null;

    /// <summary>The audio key of the mix made with an offset (see <see cref="VideoStore.AudioKey"/>).</summary>
    public static string AudioKey(string songHash, int offsetMs) => $"track-{VideoStore.Short(songHash)}-m{offsetMs}";

    /// <summary>Whether a prepared audio folder or key is a manual mix.</summary>
    public static bool IsManualKey(string name)
    {
        var at = name.LastIndexOf("-m", StringComparison.Ordinal);
        return at >= 0 && int.TryParse(name.AsSpan(at + 2), out _);
    }
}
