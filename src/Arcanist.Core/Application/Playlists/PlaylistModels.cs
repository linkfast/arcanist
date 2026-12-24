using Arcanist.Core.Application.Catalog;

namespace Arcanist.Core.Application.Playlists;

// Types in this file are part of the public API contracts (GraphQL schema and OpenAPI document).

/// <summary>What the user can do with a playlist.</summary>
public enum PlaylistRole
{
    /// <summary>Everything: rename it, share it, invite collaborators, delete it.</summary>
    Owner,

    /// <summary>Rename it, share it with others and manage its public link; not delete it.</summary>
    Manager,

    /// <summary>Add, remove and reorder its tracks.</summary>
    Collaborator,

    /// <summary>Listen to it and copy it (shared to listen, or a public playlist of someone else).</summary>
    Viewer,
}

/// <summary>What a user a playlist is shared with can do.</summary>
public enum PlaylistShareRole
{
    /// <summary>See it and play it.</summary>
    Listen,

    /// <summary>Also add, remove and reorder its tracks.</summary>
    Edit,

    /// <summary>Also rename it, share it with others and manage its public link.</summary>
    Manage,
}

public enum PlaylistType
{
    Normal,

    /// <summary>The queue of a Jukebox Jam (see <c>jukeboxJam</c>).</summary>
    JukeboxJam,

    /// <summary>
    /// Its tracks are found by its rules (<see cref="Playlist.Smart"/>) each time it is read: nothing is stored per track,
    /// and its entries cannot be added, removed or moved (<c>playlist_is_smart</c>).
    /// </summary>
    Smart,
}

/// <summary>Whether a track must meet every rule of a smart playlist or any of them.</summary>
public enum SmartPlaylistMatch
{
    All,
    Any,
}

/// <summary>What a rule of a smart playlist looks at, and the operators it takes.</summary>
public enum SmartPlaylistField
{
    /// <summary>Text: CONTAINS, NOT_CONTAINS, IS, IS_NOT, STARTS_WITH (case and accents ignored).</summary>
    Title,

    /// <summary>Text, of any of the track's performers or its album artist.</summary>
    Artist,

    /// <summary>Text, the album's title.</summary>
    Album,

    /// <summary>Text, of any of its genres.</summary>
    Genre,

    /// <summary>Number (its album's year): IS, IS_NOT, GREATER_THAN, LESS_THAN, BETWEEN.</summary>
    Year,

    /// <summary>
    /// AT_LEAST, IS, IS_NOT with STANDARD, LOSSLESS or HI_RES, by its best copy the viewer can play: HI_RES is a lossless
    /// format above 16 bits or 48 kHz.
    /// </summary>
    Quality,

    /// <summary>IS_TRUE, IS_FALSE: a StarTrack of the playlist's owner.</summary>
    Starred,

    /// <summary>Number: the owner's plays of it.</summary>
    Plays,

    /// <summary>Date: IN_LAST, NOT_IN_LAST a number of days.</summary>
    DateAdded,

    /// <summary>Date: when the owner last played it (never played is never in the last days).</summary>
    LastPlayed,

    /// <summary>Number, in minutes.</summary>
    Duration,

    /// <summary>Number: the tempo its tags say, else the one measured.</summary>
    Bpm,

    /// <summary>Text: the extension of any of its copies (FLAC, MP3, M4A…).</summary>
    Format,
}

/// <summary>How a rule compares (which ones each field takes: <see cref="SmartPlaylistField"/>).</summary>
public enum SmartPlaylistOperator
{
    Contains,
    NotContains,
    Is,
    IsNot,
    StartsWith,
    GreaterThan,
    LessThan,

    /// <summary>Between <c>value</c> and <c>value2</c>, both included, in any order.</summary>
    Between,

    /// <summary>Quality: this one or better.</summary>
    AtLeast,

    /// <summary>Dates: in the last <c>value</c> days.</summary>
    InLast,

    /// <summary>Dates: not in the last <c>value</c> days.</summary>
    NotInLast,
    IsTrue,
    IsFalse,
}

/// <summary>The order of a smart playlist's tracks, which also says which ones a <c>limit</c> keeps.</summary>
public enum SmartPlaylistOrder
{
    /// <summary>By artist, then album and track number.</summary>
    Artist,
    Title,
    MostPlayed,
    LeastPlayed,
    RecentlyAdded,
    OldestAdded,
    RecentlyPlayed,

    /// <summary>The newest albums (by year) first.</summary>
    Newest,

    /// <summary>Shuffled again each day (UTC) and whenever the rules change; the same for every page in between.</summary>
    Random,
}

/// <param name="Value">As typed: text, a number (with a dot or a comma), days, or a quality; none for IS_TRUE/IS_FALSE.</param>
/// <param name="Value2">The other bound of BETWEEN.</param>
public sealed record SmartPlaylistRule(SmartPlaylistField Field, SmartPlaylistOperator Operator, string? Value, string? Value2);

/// <summary>
/// The rules of a smart playlist. Its tracks are those of the libraries the viewer can access that meet them, with the
/// owner's StarTracks and plays; a rule that cannot be read (an empty number, an operator its field does not take) is
/// ignored, and no rules at all means every track.
/// </summary>
/// <param name="Limit">At most this many tracks, after ordering (never more than a playlist holds, 10,000).</param>
public sealed record SmartPlaylistRules(SmartPlaylistMatch Match, IReadOnlyList<SmartPlaylistRule> Rules, int? Limit, SmartPlaylistOrder Order);

/// <param name="Value">As typed: text, a number (with a dot or a comma), days, or a quality; none for IS_TRUE/IS_FALSE.</param>
/// <param name="Value2">The other bound of BETWEEN.</param>
public sealed record SmartPlaylistRuleInput(SmartPlaylistField Field, SmartPlaylistOperator Operator, string? Value = null, string? Value2 = null);

/// <param name="Match">ALL by default.</param>
/// <param name="Limit">At most this many tracks (positive), after ordering; all of them (up to 10,000) when null.</param>
/// <param name="Order">ARTIST by default.</param>
public sealed record SmartPlaylistRulesInput(
    IReadOnlyList<SmartPlaylistRuleInput> Rules,
    SmartPlaylistMatch? Match = null,
    int? Limit = null,
    SmartPlaylistOrder? Order = null);

/// <summary>Another user of the server, by the name shown to others.</summary>
public sealed record UserReference(Guid Id, string Name);

/// <summary>A user a playlist is shared with.</summary>
public sealed record PlaylistMember(UserReference User, PlaylistShareRole Role);

/// <param name="Url">Where it opens, relative to the server (a player's page): add the server's address to share it.</param>
public sealed record PlaylistLink(string Token, string Url, DateTime CreatedAt);

/// <param name="TrackCount">Tracks the user can play (tracks from libraries they cannot access are left out).</param>
/// <param name="ArtworkIds">Up to four different album covers from the first tracks, for a collage.</param>
/// <param name="Collaborators">The members who can edit it (or manage it); <see cref="Members"/> has them all.</param>
/// <param name="Link">Its public link, to those who manage it (null without one).</param>
/// <param name="JukeboxJamCode">The code of its Jukebox Jam while it lasts (<see cref="PlaylistType.JukeboxJam"/>).</param>
/// <param name="Smart">The rules of a smart playlist (<see cref="PlaylistType.Smart"/>); null for the others.</param>
public sealed record Playlist(
    Guid Id,
    string Name,
    string? Description,
    bool IsPublic,
    UserReference Owner,
    PlaylistRole Role,
    IReadOnlyList<UserReference> Collaborators,
    int TrackCount,
    long DurationMs,
    IReadOnlyList<Guid> ArtworkIds,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    PlaylistType Type,
    IReadOnlyList<PlaylistMember> Members,
    PlaylistLink? Link,
    string? JukeboxJamCode,
    SmartPlaylistRules? Smart = null);

public sealed record PlaylistMemberInput(Guid UserId, PlaylistShareRole Role);

/// <summary>A change to a playlist the user can see: its tracks, name or sharing, or <see cref="Deleted"/>.</summary>
public sealed record PlaylistChange(Guid PlaylistId, bool Deleted, DateTime At);

/// <summary>A track in a playlist. Entries, not tracks, are removed and moved: the same track can be there twice.</summary>
/// <param name="Position">0-based place in the whole playlist (entries the user cannot play keep their place).</param>
public sealed record PlaylistEntry(Guid Id, int Position, Track Track, DateTime AddedAt, UserReference? AddedBy);

/// <param name="NextCursor">Pass as <c>after</c> to get the next page; null on the last page.</param>
public sealed record PlaylistEntryPage(IReadOnlyList<PlaylistEntry> Items, string? NextCursor, int TotalCount);

/// <param name="TrackIds">Tracks to start with, in order (none for a smart playlist).</param>
/// <param name="Smart">Makes it a smart playlist with these rules (it cannot become a normal one, nor the other way).</param>
public sealed record CreatePlaylistInput(string Name, string? Description, bool IsPublic, IReadOnlyList<Guid>? TrackIds, SmartPlaylistRulesInput? Smart = null);

/// <param name="Smart">New rules of a smart playlist; null keeps them (only smart playlists take them).</param>
public sealed record UpdatePlaylistInput(string Name, string? Description, bool IsPublic, SmartPlaylistRulesInput? Smart = null);

/// <param name="Position">Where to insert them; at the end when null.</param>
public sealed record AddPlaylistTracksInput(IReadOnlyList<Guid> TrackIds, int? Position);

/// <param name="Position">Where the entries go, as a position in the playlist without them; they keep their order.</param>
public sealed record MovePlaylistEntriesInput(IReadOnlyList<Guid> EntryIds, int Position);
