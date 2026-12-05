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

// —— The libraries' music videos, for extensions ——

/// <summary>A music video of a library: a present file.</summary>
/// <param name="FolderId">The library folder it is in.</param>
/// <param name="Path">Relative to its folder.</param>
/// <param name="ContentHash">The server's hash of the file: it changes when the file does.</param>
public sealed record LibraryVideo(
    Guid Id,
    Guid LibraryId,
    Guid FolderId,
    LibraryFolderKind FolderKind,
    string Path,
    string ContentHash,
    long Size,
    string Title,
    string? Artist,
    int DurationMs,
    int? Width,
    int? Height,
    bool IsLive);

/// <summary>Whether a music video plays with its song's audio.</summary>
public enum LibraryVideoSync
{
    /// <summary>Not aligned yet.</summary>
    Pending,

    /// <summary>Aligned: the segments say where it plays the song.</summary>
    Ready,

    /// <summary>Aligned, but it does not play this recording: it keeps its own audio.</summary>
    NoMatch,

    /// <summary>It cannot be aligned (no song, or nothing here aligns videos).</summary>
    Unavailable,
}

/// <summary>A stretch of a video and whose audio plays in it with the song's audio on.</summary>
/// <param name="TrackStartMs">Where the song is when the stretch starts (from the track).</param>
/// <param name="Rate">Song seconds per video second (from the track).</param>
public sealed record LibraryVideoSegment(int VideoStartMs, int VideoEndMs, bool FromTrack, int? TrackStartMs, double? Rate, double? Similarity);

/// <summary>A music video with the song it shows and how their audio lines up.</summary>
/// <param name="Song">The copy of its song the server uses; null when it has none (or only part of a CUE album).</param>
/// <param name="Coverage">Share of the video that plays the song (0–1), when <paramref name="Sync"/> is Ready.</param>
/// <param name="Segments">Covering the video in order, when <paramref name="Sync"/> is Ready; empty otherwise.</param>
public sealed record LibraryVideoDetails(
    LibraryVideo Video,
    LibrarySong? Song,
    LibraryVideoSync Sync,
    double? Coverage,
    IReadOnlyList<LibraryVideoSegment> Segments);

/// <summary>The server's music videos. Get it from the services (<c>IMusicVideos</c>). It does not check permissions.</summary>
public interface IMusicVideos
{
    /// <summary>The videos a library has in its folders on this server.</summary>
    Task<IReadOnlyList<LibraryVideo>> VideosAsync(Guid libraryId, CancellationToken cancellationToken);

    /// <summary>One video (any kind of folder), when it is present.</summary>
    Task<LibraryVideo?> VideoAsync(Guid videoId, CancellationToken cancellationToken);

    Task<LibraryVideoDetails> DetailsAsync(LibraryVideo video, CancellationToken cancellationToken);

    /// <summary>The video's file on this server's disk (a temporary copy when it is elsewhere).</summary>
    /// <exception cref="SongUnavailableException">It cannot be read.</exception>
    Task<LocalSongFile> OpenAsync(LibraryVideo video, CancellationToken cancellationToken);

    /// <summary>The frame the server shows for it, when it has one of at most <paramref name="maxBytes"/>.</summary>
    Task<SongArtwork?> PosterAsync(Guid videoId, long maxBytes, CancellationToken cancellationToken);
}