# Music videos

Arcanist keeps the music videos of its libraries and plays them with the **song's audio from the library** wherever
the video plays the song, and with the video's own audio elsewhere: an intro, dialogue, a scene between two parts,
the end. A live performance keeps its own audio unless the library has that very recording. This guide is for
players: how to find a song's videos, play them, let the user switch audio, and report plays.

`serverInfo.features` lists `MUSIC_VIDEOS` on servers that have them.

**Syncing a video with its song automatically (ULTIMATE inSYNC) is not part of Arcanist.** An extension provides it, Ultimate Cloud
Plus, with no paid plan needed ([`IVideoSyncProvider`](extensions.md#syncing-music-videos)). Without one, videos are
scanned, linked and streamed as usual with their own audio, and `sync` is `UNAVAILABLE`. Alignments already made are
kept and used again when a provider of their version is back. `videoSettings.syncAvailable` says whether there is one.

**Syncing by hand** (`MANUAL_VIDEO_SYNC`) needs no extension: see [Automatic and manual sync](#automatic-and-manual-sync).
`VIDEO_AUTO_SYNC` is in `serverInfo.features` while an extension that syncs by itself is running; unlike
`videoSettings`, every user can read it.

**Copies in Ultimate Cloud** (`MY_CLOUD_VIDEO_UPLOADS`, also Ultimate Cloud Plus, with the Cloud plan):
`uploadVideosToMyCloud` sends chosen videos to the user's own account, and a library that syncs with an account
uploading can include all its videos (`includeVideos`). Nothing is deleted on either side.

## Where videos come from

- **Files in the libraries** (MP4, M4V, MKV, WebM, MOV). A video named like an audio file of its folder
  (`03 Song.mp4` next to `03 Song.flac`) is that song's; otherwise its tags or file name (`Artist - Title (Official
  Video)`) name the song. Words such as *live*, *en vivo* or *unplugged* make it a live performance, linked only to a
  live track.
- **Uploads**: `POST /rest/v1/tracks/{id}/video?fileName=clip.mp4&client=WEB` with the file as the body (UPLOAD
  permission) puts it next to the track's copy in a library the user adds to. A video sent to
  `POST /rest/v1/libraries/{id}/uploads` without a track goes where the library's template puts the artist's music
  videos. With `wishId`, a video goes next to the wish's song.
- **Extensions**, such as YouTube Audio, which can find a song's video and bring it.

Managers (MANAGE_LIBRARIES or EDIT_METADATA) can link a video by hand (`linkMusicVideo`), give it back to the automatic
linking (`unlockMusicVideo`), mark it live (`setMusicVideoLive`), sync it by hand (`setMusicVideoSyncOffset`), align
it again (`realignMusicVideo`; `video_sync_unavailable` without an extension, and nothing is lost) and delete it
(`deleteMusicVideo`, DELETE_TRACKS).

## Finding them

- `Track.videos`: the videos of a track's song (also those linked to another track of the same recording).
- `musicVideos(input: { libraryId, search, linked, live, trackId, after, first })` /
  `GET /rest/v1/videos`: every video the user can see, by title, with keyset pagination. `sync` filters by how its
  sync goes (every video is in one): `SYNCED` (automatically or by hand), `SYNCING` (waiting for the extension),
  `PROBLEMS` (the automatic sync could not finish it), `UNSYNCED` (could be, but there is no extension: sync it by
  hand) and `NOT_SYNCABLE` (no song, another performance, or in a source this server does not analyse).
- `musicVideoSyncOverview(libraryId)` / `GET /rest/v1/videos/sync-overview`: the counts of those groups (`manual` of
  the synced ones), `progress` of the automatic sync (0–1, null without an extension or with nothing to do),
  `available`, `extensionName`, `paused` (audio analysis off) and `failing` (the extension is on but its engine cannot
  load on this machine) and `problems`.
- `musicVideoSyncQueue(libraryId)` / `GET /rest/v1/videos/sync-queue`: the video being synced now (`current`: its
  `stage`, `PREPARING`, `VIDEO`, `SONG` or `COMPARING`; `progress` 0–1; `startedAt`; `idleSeconds` without advancing)
  and up to 100 `problems`: `STALLED`, `TIMED_OUT`, `CRASHED`, `UNREADABLE`, `FAILED` or `SKIPPED`, with `attempts`,
  `failedAt`, `retryAt` (null: it waits to be asked) and, for managers, a technical `message`. There is no
  subscription: read it every couple of seconds while something is being synced.
- `retryMusicVideoSync(videoId)` / `POST /rest/v1/videos/sync-retry` (`{ "videoId": null }` retries all) and
  `skipMusicVideoSync(id)` / `POST /rest/v1/videos/{id}/sync-skip` (the one being synced), both for managers.

Each video is synced in a process of its own, which is killed when it does not advance for 3 minutes or takes more
than 20: a video that hangs or crashes the engine never stops the server or the others. It is tried again after an
hour and after six; a third failure waits for a person.
- `musicVideo(id)` / `GET /rest/v1/videos/{id}`: one, with its `segments`.

A `VideoClip` has its `title` and `artist`, `durationMs`, `width` and `height`, `isLive`, `artworkId` (a frame of the
video, served by the artwork endpoint) and `trackId` (its song, when the libraries have it).

## Playing them

`sync` says whether the song's audio can play with it:

| `sync` | Meaning |
| --- | --- |
| `READY` | Synced (see `syncMethod`): `trackAudioUrl` plays the song's audio where the video plays it. `coverage` is the share of the video that does. |
| `NO_MATCH` | Aligned, but another performance: it plays with its own audio. |
| `PENDING` | Not aligned yet (it happens in the background, a second or two per video): its own audio until then. |
| `UNAVAILABLE` | No song, nothing to align with (another server's copy, no ffmpeg), or no extension that syncs. |

### Automatic and manual sync

With `sync: READY`, `syncMethod` says who did it:

| `syncMethod` | Meaning | What the player shows |
| --- | --- | --- |
| `AUTOMATIC` | An extension aligned it by listening to both. | The ULTIMATE inSYNC mark. |
| `MANUAL` | A person said where the song starts (`manualOffsetMs`). | “Synced manually”, **never** the inSYNC mark. |

A client must not take `READY` alone as the inSYNC mark.

`setMusicVideoSyncOffset(id, offsetMs)` / `PUT /rest/v1/videos/{id}/sync-offset` `{ "offsetMs": 5000 }`
(MANAGE_LIBRARIES or EDIT_METADATA): `offsetMs` is the moment of the video where the song starts, negative when the
video starts that far into the song. At least a second of the song must fall inside the video. The song plays from
there to the end of either, the video keeps its own audio around it, and it wins over the automatic alignment until
`offsetMs: null`. It is forgotten when the video's song or file changes. Segments, lyrics, streams and HLS work as with
an aligned video. A video with no song this server reads answers `video_not_syncable`.

When a video with a song is **not** synced, say so briefly and let the notice go away after a few seconds: with no
`VIDEO_AUTO_SYNC`, that the server does not have the extension that syncs videos; otherwise, that it is not synced.

The URLs carry a stream token (`st`), so they work in `<video>` elements:

- `trackAudioUrl`: MP4 with the song's audio where it matches (the video's own elsewhere, with its loudness matched
  and short crossfades at each switch).
- `videoAudioUrl`: MP4 with the video's own audio.
- `streamUrl`: one of the two, as the user chose (`audioMode`: `TRACK` or `VIDEO`). Users choose in their account
  (`myVideoSettings` / `setMyVideoSettings`); administrators set the default (`videoSettings`).

**Both have the same timeline.** To switch audio while playing, load the other URL and seek to the same position.
`X-Arcanist-Video-Audio` says whose audio a response has (`video` until the alignment is ready).

Append `maxHeight`, `maxBitRate` (bits per second) or `rendition` (`native`, `2160p` … `360p`, from `versions`) to
choose a version. A version not made yet streams while ffmpeg makes it: fragmented MP4 without ranges (seek by asking
again with `t`, in seconds, as for audio). Once made it is kept and served with ranges.

### Players that cannot decode every codec

The `native` version keeps the file's picture, which can be AV1 or VP9: Apple TV and many older devices decode neither.
Such a video also has an encoded version of its own size in H.264 (HEVC above 1080p when the server's ffmpeg has the
encoder), listed in `versions` with its `codec`, and the server prepares it along with the others. `hlsUrl` appears
once one of those every player shows is prepared, so its playlist never holds only AV1 or VP9 (unless the server has no
encoder for anything else).

Say what the player decodes with `codecs`, comma separated (`h264`, `hevc`, `av1`, `vp9`): only versions in those are
chosen. An Apple TV without AV1 asks `…&codecs=h264,hevc`. A player with only `h264` gets at most the versions that are
H.264. Without ffmpeg's `libx264` there is nothing to convert to, and the file is sent as it is.

AVPlayer (Apple) needs byte ranges, which a version being made does not have: use `hlsUrl` when there is one, or ask
again once the version is made.

### Adaptive streaming

`hlsUrl`, when the server prepared the video (ahead of time, or after someone played it), is an HLS master playlist:
the picture in every prepared height and the audio as alternative renditions in group `audio`: `NAME="Song"` (the
song's audio) and `NAME="Video"` (its own), the default per the user's choice. Switching renditions (hls.js:
`hls.audioTrack = index`; Safari: `video.audioTracks`) changes the audio without touching the picture. Every URI in
the playlists carries the token.

## Segments

`musicVideo(id).segments` lists, in order, the stretches of the video and whose audio plays in each with the song's
audio on: `TRACK` stretches give `trackStartMs` (where the song is when the stretch starts), `rate` (song seconds per
video second, 1 unless the video runs a little faster or slower) and `similarity`. Players can draw them on a seek bar.

## Lyrics

Do not show the song's timed lyrics (`trackLyrics`) against the video's clock: a video is not its song. It can open with
a scene, stop the song for a dialogue, cut a verse or repeat a chorus. `musicVideoLyrics(id)` (REST
`GET /rest/v1/videos/{id}/lyrics`, servers with `VIDEO_LYRICS`) gives the lines on the **video's** timeline, each with
`startMs` and `endMs` (an empty `text` is a break); show a line while `currentTime` is in its range and nothing
otherwise. Both audios share the video's timeline, so the lines are the same with the song's audio or the video's.

- `sync: SONG`: the song's timing, carried through the segments. Lines go wherever the video plays their part of the
  song (twice if it repeats it, never if it cuts it) and nothing shows over `VIDEO` stretches; a line cut by a scene
  ends there (`songTimeMs` says where it starts in the song).
- `sync: VIDEO`: the video does not play its song's recording (`NO_MATCH`: live, another edit), so the song's timing
  does not fit; the lines were timed on the video's own audio by the Lyrics Sync extension.
- `sync: NONE`: no timing (yet); `plain` has the words. With `pending`, it is being worked out (the alignment, or
  Lyrics Sync, which is asked for it when the lyrics are read): ask again in a while.

## Reporting plays

A music video played with the song's audio is the song played: report it with `recordPlay` for its `trackId`, with the
time watched, as for audio.

## DLNA and Subsonic

DLNA devices find the videos of the published libraries in the **Music videos** section (when the administrator adds
it), each with the server's default audio first and the other second. Subsonic apps get them from `getVideos`, and
`stream` takes `audioTrack=track|video` (`getVideoInfo` lists both).
