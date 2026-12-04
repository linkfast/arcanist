namespace Arcanist.Extensibility;

// —— Music videos ——

/// <summary>
/// Lines up the soundtrack of a music video with its song, so that the song's audio can play with the picture
/// (ULTIMATE SYNC). Not part of Arcanist: an extension provides it (Ultimate Cloud Plus). The server decides what to
/// align and when, keeps the results and mixes the streams; without a provider videos play with their own audio, and
/// the alignments already kept wait for one.
/// </summary>
public interface IVideoSyncProvider
{
    /// <summary>
    /// Version of the alignment: alignments kept under another one are computed again. 0 when it cannot run on this
    /// platform.
    /// </summary>
    int Version { get; }

    /// <summary>One aligner per pair; null when it cannot run.</summary>
    IVideoSyncAligner? Create();
}

/// <summary>Which of the two audios: the video's soundtrack or the song.</summary>
public enum VideoSyncSide
{
    /// <summary>The soundtrack of the video.</summary>
    Video,

    /// <summary>The song's audio.</summary>
    Track,
}

/// <summary>How decoding a side went.</summary>
public enum VideoSyncStatus
{
    /// <summary>The side is in.</summary>
    Ok,

    /// <summary>It does not read this format: the server decodes it with ffmpeg and pushes the samples.</summary>
    Unsupported,

    /// <summary>Corrupt or empty audio.</summary>
    Invalid,
}

/// <summary>
/// The alignment as JSON, or why there is none. The JSON is <c>{ matched, coverage, videoGainDb, segments }</c>:
/// <c>matched</c> whether the video plays the song's recording; <c>coverage</c> the share of the video that does (0–1);
/// <c>videoGainDb</c> the gain that makes the video's own audio as loud as the song; and <c>segments</c>, covering the
/// video in order, each <c>{ videoStartMs, videoEndMs, source: "track" | "video", trackStartMs?, rate?, similarity? }</c>.
/// </summary>
public sealed record VideoSyncResult(string? Json, string? Error);

/// <summary>Aligns one pair. Synchronous and CPU-bound: the server runs it on a background thread.</summary>
public interface IVideoSyncAligner : IDisposable
{
    /// <summary>
    /// Decodes an encoded, seekable stream into a side: all of it, or from <paramref name="startMs"/> to
    /// <paramref name="endMs"/> (a track of a cue sheet).
    /// </summary>
    VideoSyncStatus Decode(VideoSyncSide side, Stream stream, string? extension, int? startMs, int? endMs);

    /// <summary>Starts feeding a side with interleaved float samples decoded by the server.</summary>
    bool Begin(VideoSyncSide side, int sampleRate, int channels);

    /// <summary>Adds samples to a side that was begun; false to stop.</summary>
    bool Push(VideoSyncSide side, ReadOnlySpan<float> samples);

    /// <summary>Aligns both sides; called once.</summary>
    VideoSyncResult Finish();
}
