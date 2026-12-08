using Arcanist.Core.Data.Entities;
using Arcanist.Core.Videos;

namespace Arcanist.Core.Application.Videos;

/// <summary>Whether a music video plays with its song's audio. Part of the API contract.</summary>
public enum VideoSync
{
    /// <summary>Aligned: with the track's audio, the song plays from the library wherever the video plays it.</summary>
    Ready,
    /// <summary>Aligned, but the video does not play this recording (another performance): it keeps its own audio.</summary>
    NoMatch,
    /// <summary>Waiting to be aligned; meanwhile it plays with its own audio.</summary>
    Pending,
    /// <summary>It cannot be aligned: no song linked, no copy this server reads, or no ffmpeg.</summary>
    Unavailable,
}

/// <summary>Who synced a music video with its song. Part of the API contract.</summary>
public enum VideoSyncMethod
{
    /// <summary>An extension aligned it by listening to both (ULTIMATE inSYNC): the only one that may wear that mark.</summary>
    Automatic,
    /// <summary>A person said where the song starts in the video: players say it was synced by hand.</summary>
    Manual,
}

/// <summary>A version of a music video: its size, bit rate and codec, and whether it is ready for adaptive streaming.</summary>
/// <param name="Name">"native" (the video's own picture) or the height ("720p"); what <c>rendition=</c> takes.</param>
/// <param name="Prepared">Made ahead of time: in the HLS playlist, and served at once.</param>
public sealed record VideoVersion(string Name, int Height, int Width, int BitRate, string Codec, bool Prepared);

/// <summary>A stretch of a music video and whose audio plays in it with the track's audio on.</summary>
/// <param name="TrackStartMs">Where the track is when the stretch starts (TRACK stretches).</param>
/// <param name="Rate">Track seconds per video second (TRACK stretches): 1 unless the video runs a little faster or slower.</param>
/// <param name="Similarity">How alike the two audios are there (TRACK stretches), 0–1.</param>
public sealed record VideoSegment(int VideoStartMs, int VideoEndMs, VideoAudioMode Source, int? TrackStartMs, double? Rate, double? Similarity);

/// <summary>Where the timing of a music video's lyrics comes from. Part of the API contract.</summary>
public enum VideoLyricsSync
{
    /// <summary>The song's timing, carried over to the stretches where the video plays the song.</summary>
    Song,
    /// <summary>Timed on the video's own audio (it does not play its song's recording: live, another edit).</summary>
    Video,
    /// <summary>No timing for this video (yet): only the words, if any.</summary>
    None,
}

/// <summary>A line of a music video's lyrics, on the video's timeline: shown from StartMs until EndMs.</summary>
/// <param name="Text">Empty for a break (nothing shown).</param>
/// <param name="SongTimeMs">Where the line starts in the song (lines carried over from the song's timing).</param>
public sealed record VideoLyricsLine(int StartMs, int EndMs, string Text, int? SongTimeMs);

/// <summary>
/// A music video's lyrics: its song's, timed on the video's timeline. Nothing shows over scenes that are not the
/// song; a part of the song the video cuts is left out and one it repeats shows again.
/// </summary>
/// <param name="Lines">Ordered by StartMs; null without timing (see Sync).</param>
/// <param name="Plain">The song's words, also without timing.</param>
/// <param name="Pending">The timing is being worked out (the alignment, or Lyrics Sync): asking again later may bring it.</param>
public sealed record MusicVideoLyrics(Guid VideoId, Guid? TrackId, VideoLyricsSync Sync, IReadOnlyList<VideoLyricsLine>? Lines, string? Plain,
    bool Instrumental, bool Pending);

/// <summary>The song a music video shows, as the catalog has it (the copy the user can play).</summary>
/// <param name="Artist">Its primary artists, joined ("A, B"); the album's artist when it names none.</param>
/// <param name="ArtworkId">The song's cover, or its album's.</param>
public sealed record VideoClipSong(Guid Id, string Title, string? Artist, Guid AlbumId, string Album, int? Year, Guid? ArtworkId, int DurationMs);

/// <summary>A music video of the libraries, with how to play it.</summary>
/// <param name="LibraryId">The library its file is in.</param>
/// <param name="Path">Its path in the library; only for users who manage libraries.</param>
/// <param name="TrackId">The song it shows, when the libraries have it.</param>
/// <param name="LinkLocked">Linked (or unlinked) by a person: scans never change it.</param>
/// <param name="Coverage">Share of the video that plays the track (0–1), once aligned.</param>
/// <param name="AudioMode">Whose audio <paramref name="StreamUrl"/> plays: the user's choice, else the server's default.</param>
/// <param name="StreamUrl">MP4 of the video with the audio of <paramref name="AudioMode"/> (append <c>maxHeight</c>, <c>maxBitRate</c> or <c>rendition</c> to choose a version).</param>
/// <param name="TrackAudioUrl">The same with the song's audio from the library where it matches.</param>
/// <param name="VideoAudioUrl">The same with the video's own audio. Both have the same timeline: switch between them keeping the position.</param>
/// <param name="HlsUrl">Adaptive streaming (HLS) when some version is prepared: its audio has two renditions, the song's (default per the user's choice) and the video's, to switch while playing.</param>
/// <param name="Segments">Where its audio and the track's line up; only in <c>musicVideo</c>.</param>
/// <param name="CanManage">The user can link it, mark it live, align it again or delete it.</param>
/// <param name="SyncMethod">Who synced it, when <paramref name="Sync"/> is READY; null otherwise.</param>
/// <param name="ManualOffsetMs">Where a person said the song starts in the video, in milliseconds (negative: the video
/// starts that far into the song); null without a manual sync.</param>
/// <param name="Song">The song of <paramref name="TrackId"/>: its title, artists, album and cover (<paramref name="Title"/> and
/// <paramref name="Artist"/> are what the video's own file says).</param>
public sealed record VideoClip(
    Guid Id,
    string Title,
    string? Artist,
    int DurationMs,
    int? Width,
    int? Height,
    bool IsLive,
    Guid? ArtworkId,
    Guid LibraryId,
    string? Path,
    Guid? TrackId,
    Guid? RecordingId,
    VideoLinkMethod? LinkMethod,
    bool LinkLocked,
    VideoSync Sync,
    double? Coverage,
    VideoAudioMode AudioMode,
    string StreamUrl,
    string TrackAudioUrl,
    string VideoAudioUrl,
    string? HlsUrl,
    IReadOnlyList<VideoVersion> Versions,
    IReadOnlyList<VideoSegment>? Segments,
    DateTime AddedAt,
    bool CanManage,
    VideoClipSong? Song = null,
    VideoSyncMethod? SyncMethod = null,
    int? ManualOffsetMs = null);

/// <summary>A page of music videos.</summary>
public sealed record VideoClipPage(IReadOnlyList<VideoClip> Items, string? NextCursor, int TotalCount);

/// <summary>Which music videos to list.</summary>
/// <param name="Linked">True: only those linked to a song; false: only those that are not.</param>
/// <param name="Live">True: only live performances; false: only the others.</param>
/// <param name="TrackId">Only those of this track's song.</param>
public sealed record MusicVideosInput(Guid? LibraryId, string? Search, bool? Linked, bool? Live, Guid? TrackId, string? After, int? First,
    VideoSyncFilter? Sync = null);

/// <summary>Where a music video stands in being synced with its song. Every video is in exactly one. Part of the API contract.</summary>
public enum VideoSyncFilter
{
    /// <summary>Plays with its song's audio, synced by an extension or by hand.</summary>
    Synced,
    /// <summary>Waiting for the extension that syncs videos.</summary>
    Syncing,
    /// <summary>It could be synced, but nothing does it by itself on this server: a person can, by hand.</summary>
    Unsynced,
    /// <summary>
    /// The automatic sync cannot do it: no song in the libraries, another performance, or it could not be read.
    /// With a song, a person may still sync it by hand.
    /// </summary>
    NotSyncable,
    /// <summary>The automatic sync hung, crashed or failed on it (see musicVideoSyncQueue); it can be tried again.</summary>
    Problems,
}

/// <summary>What the sync is doing with a video. Part of the API contract.</summary>
public enum VideoSyncStage
{
    /// <summary>Getting the files (a copy of those not on this disk) and starting.</summary>
    Preparing,
    /// <summary>Listening to the video's soundtrack.</summary>
    Video,
    /// <summary>Listening to the song.</summary>
    Song,
    /// <summary>Lining them up.</summary>
    Comparing,
}

/// <summary>Why the automatic sync could not finish a video. Part of the API contract.</summary>
public enum VideoSyncProblem
{
    /// <summary>It stopped advancing and was stopped.</summary>
    Stalled,
    /// <summary>It took too long and was stopped.</summary>
    TimedOut,
    /// <summary>The process that synced it ended unexpectedly.</summary>
    Crashed,
    /// <summary>The video or its song could not be read.</summary>
    Unreadable,
    /// <summary>The extension failed.</summary>
    Failed,
    /// <summary>Someone told the server to leave it.</summary>
    Skipped,
}

/// <summary>The video being synced now.</summary>
/// <param name="Progress">0–1.</param>
/// <param name="IdleSeconds">Time since it last advanced; a long one is stopped by itself.</param>
public sealed record VideoSyncJobInfo(Guid VideoId, string Title, string? Artist, VideoSyncStage Stage, double Progress, DateTime StartedAt, int IdleSeconds);

/// <summary>A video the automatic sync could not finish.</summary>
/// <param name="Message">Technical detail, for who manages the videos.</param>
/// <param name="RetryAt">When it is tried again by itself; null when it waits for someone to ask.</param>
public sealed record VideoSyncProblemInfo(Guid VideoId, string Title, string? Artist, VideoSyncProblem Problem, string? Message, int Attempts,
    DateTime FailedAt, DateTime? RetryAt);

/// <summary>What the automatic sync is doing and what it could not do.</summary>
public sealed record VideoSyncQueue(VideoSyncJobInfo? Current, IReadOnlyList<VideoSyncProblemInfo> Problems);

/// <summary>How the sync of the music videos a user sees is going.</summary>
/// <param name="Available">An extension is there to sync videos by itself (ULTIMATE inSYNC).</param>
/// <param name="ExtensionName">The extension that does it, if an installed one.</param>
/// <param name="Failing">The extension is on but its engine cannot load on this machine, so nothing syncs by itself.</param>
/// <param name="Paused">The audio analysis is switched off, so nothing syncs by itself.</param>
/// <param name="Manual">Of the synced ones, those a person synced by hand.</param>
/// <param name="Progress">
/// How much of the automatic sync is done, 0–1: the videos it has already listened to (synced or not) out of those and
/// the waiting ones. Null without the extension, or with nothing for it to do.
/// </param>
public sealed record VideoSyncOverview(bool Available, string? ExtensionName, bool Failing, bool Paused, int Total, int Synced, int Manual, int Syncing,
    int Unsynced, int NotSyncable, double? Progress, int Problems);

/// <summary>The server's music video settings (see <see cref="VideoConfig"/>).</summary>
public sealed record VideoSettingsInput(
    VideoAudioMode DefaultAudio,
    long CacheMaxBytes,
    int CacheMaxAgeDays,
    IReadOnlyList<Guid> PrepareLibraryIds,
    IReadOnlyList<int> PrepareHeights,
    bool PrepareWhenPlayed);

/// <summary>The server's music video settings, with what the cache and the prepared versions hold.</summary>
/// <param name="SyncAvailable">Whether an extension is there to sync videos with their songs.</param>
public sealed record VideoSettingsInfo(
    VideoAudioMode DefaultAudio,
    long CacheMaxBytes,
    int CacheMaxAgeDays,
    IReadOnlyList<Guid> PrepareLibraryIds,
    IReadOnlyList<int> PrepareHeights,
    bool PrepareWhenPlayed,
    long CacheBytes,
    long PreparedBytes,
    int Videos,
    int Linked,
    int Aligned,
    int Pending,
    bool SyncAvailable);

/// <summary>A user's music video choice: null follows the server's default.</summary>
public sealed record MyVideoSettings(VideoAudioMode? Audio, VideoAudioMode ServerDefault, VideoAudioMode Effective);
