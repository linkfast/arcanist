using System.Diagnostics;
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Xml.Linq;
using Arcanist.Core.Data.Entities;
using Arcanist.Core.Setup;
using Arcanist.Core.Tests.Media;
using Arcanist.Core.Tests.Scanning;
using Arcanist.Core.Videos;
using Arcanist.Extensibility;
using Microsoft.Extensions.DependencyInjection;

namespace Arcanist.Core.Tests.Videos;

/// <summary>
/// Music videos with a real ffmpeg: scanned next to their songs or named after them, aligned with the song's audio,
/// streamed with the song's audio or their own (the switch keeping the timeline), prepared for HLS and uploaded. The
/// alignment comes from an extension, here <see cref="FakeVideoSync"/>.
/// </summary>
public sealed class VideoTests : IAsyncLifetime
{
    private static CancellationToken Cancel => TestContext.Current.CancellationToken;

    private readonly string _music = Directory.CreateTempSubdirectory("arcanist-videos-").FullName;
    private readonly string _work = Directory.CreateTempSubdirectory("arcanist-videos-work-").FullName;
    private ArcanistFactory _factory = null!;
    private HttpClient _admin = null!;
    private string _ffmpeg = null!;

    public ValueTask InitializeAsync() => ValueTask.CompletedTask;

    /// <summary>
    /// A library with a song (40 s of melody) and, next to it, its video: 5 s of a scene, the song's first 30 s,
    /// 4 s of a scene. Also a video named after the song, a live one of another performance and one of nothing here.
    /// </summary>
    private async Task StartAsync(Action<IServiceProvider>? beforeSetup = null, bool sync = true, IVideoSyncProvider? provider = null,
        string? installedSync = null)
    {
        _ffmpeg = TestFfmpeg.Require();

        var album = Path.Combine(_music, "Band", "Album");
        Directory.CreateDirectory(album);
        await File.WriteAllBytesAsync(Path.Combine(album, "01 Song.wav"), AudioFixtures.Wav(AudioFixtures.Melody(3, 40)), Cancel);
        AudioFixtures.Tag(Path.Combine(album, "01 Song.wav"), new FixtureTags(Title: "Song", Artist: "Band", Album: "Album", AlbumArtist: "Band", TrackNumber: 1));
        // Its timed lyrics: the last line is past the part of the song the video plays.
        await File.WriteAllTextAsync(Path.Combine(album, "01 Song.lrc"),
            "[00:02.00]Line one\n[00:10.00]Line two\n[00:25.00]Line three\n[00:33.00]After the cut\n[00:38.00]\n", Cancel);

        MakeVideo(Path.Combine(album, "01 Song.mp4"), [AudioFixtures.Noise(1, 5), AudioFixtures.Melody(3, 30), AudioFixtures.Noise(2, 4)]);
        MakeVideo(Path.Combine(_music, "Videos", "Band - Song (Official Video).mp4"), [AudioFixtures.Noise(5, 3), AudioFixtures.Melody(3, 20)]);
        MakeVideo(Path.Combine(_music, "Videos", "Band - Song (Live).mp4"), [AudioFixtures.Melody(9, 20)]);
        MakeVideo(Path.Combine(_music, "Videos", "Nobody - Nothing.mp4"), [AudioFixtures.Melody(11, 10)]);

        var settings = new Dictionary<string, string?>
        {
            ["Arcanist:Analysis:Enabled"] = "true",
            ["Arcanist:Ffmpeg:Path"] = _ffmpeg,
            ["Arcanist:Ffmpeg:SearchSystem"] = "false",
            ["Arcanist:Uploads:ScanDelay"] = "00:00:01",
            ["Arcanist:Extensions:dlna:Enabled"] = "true",
            ["Arcanist:Dlna:Port"] = "8484",
            ["Arcanist:Extensions:subsonic:Enabled"] = "true",
        };
        if (installedSync is not null)
        {
            settings["Arcanist:Extensions:hello:Enabled"] = "true";
            settings["Arcanist:Extensions:hello:VideoSync"] = installedSync;
        }

        _factory = new ArcanistFactory(settings, services: provider is not null ? services => services.AddSingleton(provider)
            : sync && installedSync is null ? services => services.AddSingleton<IVideoSyncProvider, FakeVideoSync>() : null);
        if (installedSync is not null)
        {
            var folder = Path.Combine(_factory.DataPath, "extensions", "hello");
            Directory.CreateDirectory(folder);
            await File.WriteAllTextAsync(Path.Combine(folder, "arcanist-extension.json"), Hosting.ExtensionTests.Manifest(), Cancel);
            File.Copy(Hosting.ExtensionTests.Assembly, Path.Combine(folder, "Arcanist.TestExtension.dll"));
        }

        beforeSetup?.Invoke(_factory.Services);
        await _factory.CompleteSetupAsync(new SetupLibrary("Music", [_music]));
        _admin = await _factory.CreateAuthenticatedClientAsync();
        await _factory.WaitForScansAsync(_admin);
    }

    /// <summary>An MP4 (H.264 320×240 and AAC) whose audio is the given pieces one after another.</summary>
    private void MakeVideo(string path, float[][] audio)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        var wav = Path.Combine(_work, $"{Guid.NewGuid():N}.wav");
        File.WriteAllBytes(wav, AudioFixtures.Wav(audio.SelectMany(a => a).ToArray()));
        var seconds = audio.Sum(a => a.Length) / 44100.0;
        Run(_ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", $"testsrc=size=320x240:rate=25:duration={seconds:0.###}",
            "-i", wav, "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-shortest", path);
    }

    private static void Run(string program, params string[] arguments)
    {
        var start = new ProcessStartInfo(program) { UseShellExecute = false, RedirectStandardError = true };
        foreach (var argument in arguments)
            start.ArgumentList.Add(argument);
        using var process = Process.Start(start)!;
        var errors = process.StandardError.ReadToEnd();
        process.WaitForExit();
        Assert.True(process.ExitCode == 0, errors);
    }

    /// <summary>A file's audio as the server decodes it, one channel.</summary>
    private (float[] Samples, int Rate) Samples(string path)
    {
        using var capture = new FakeVideoSyncAligner();
        Assert.Null(Arcanist.Core.Media.FfmpegDecoder.Align(_ffmpeg, capture, VideoSyncSide.Video, path, null, Cancel));
        return capture.Mono(VideoSyncSide.Video);
    }

    /// <summary>How alike a second of each is (1: the same wave), allowing 100 ms for the encoder's delay.</summary>
    private static double Correlation((float[] Samples, int Rate) a, int atA, (float[] Samples, int Rate) b, int atB)
    {
        Assert.Equal(a.Rate, b.Rate);
        var rate = a.Rate;
        var best = -1.0;
        for (var lag = -rate / 10; lag <= rate / 10; lag++)
        {
            double dot = 0, left = 0, right = 0;
            for (var i = 0; i < rate; i++)
            {
                double x = a.Samples[atA * rate + i], y = b.Samples[atB * rate + i + lag];
                dot += x * y;
                left += x * x;
                right += y * y;
            }
            best = Math.Max(best, dot / Math.Sqrt(left * right));
        }
        return best;
    }

    private async Task<JsonElement> VideosAsync(string query = "") =>
        await _admin.GetFromJsonAsync<JsonElement>($"/rest/v1/videos{query}", ArcanistFactory.Json, Cancel);

    private static JsonElement Named(JsonElement page, string fileEnd) =>
        page.GetProperty("items").EnumerateArray().Single(v => v.GetProperty("path").GetString()!.EndsWith(fileEnd, StringComparison.Ordinal));

    /// <summary>The video once its alignment is done (READY or NO_MATCH).</summary>
    private async Task<JsonElement> AlignedAsync(string id)
    {
        for (var tries = 0; ; tries++)
        {
            var video = await _admin.GetFromJsonAsync<JsonElement>($"/rest/v1/videos/{id}", ArcanistFactory.Json, Cancel);
            if (video.GetProperty("sync").GetString() is "READY" or "NO_MATCH" || tries == 300)
                return video;
            await Task.Delay(200, Cancel);
        }
    }

    [Fact]
    public async Task Extensions_read_a_videos_file_song_and_alignment()
    {
        await StartAsync();
        var sidecar = Named(await VideosAsync(), "Album/01 Song.mp4");
        var id = sidecar.GetProperty("id").GetGuid();
        await AlignedAsync(id.ToString());

        var videos = _factory.Services.GetRequiredService<IMusicVideos>();
        var library = (await _factory.Services.GetRequiredService<IMusicLibraries>().ListAsync(Cancel)).Single();
        var all = await videos.VideosAsync(library.Id, Cancel);
        Assert.Equal(4, all.Count);
        var video = all.Single(v => v.Id == id);
        Assert.Equal(video, await videos.VideoAsync(id, Cancel));

        var details = await videos.DetailsAsync(video, Cancel);
        Assert.Equal(LibraryVideoSync.Ready, details.Sync);
        Assert.Equal("Song", details.Song!.Title);
        Assert.Equal([false, true, false], details.Segments.Select(s => s.FromTrack));
        Assert.NotNull(details.Segments[1].TrackStartMs);
        Assert.Null(details.Segments[0].TrackStartMs);
        Assert.InRange(details.Coverage!.Value, 0.7, 0.9);

        await using (var file = await videos.OpenAsync(video, Cancel))
            Assert.Equal(video.Size, new FileInfo(file.Path).Length);
        Assert.NotNull(await videos.PosterAsync(id, 2 * 1024 * 1024, Cancel));

        // One with no song has none to report.
        var nothing = await videos.DetailsAsync(all.Single(v => v.Path.EndsWith("Nothing.mp4", StringComparison.Ordinal)), Cancel);
        Assert.Equal((LibraryVideoSync.Unavailable, null, 0), (nothing.Sync, nothing.Song, nothing.Segments.Count));
    }

    [Fact]
    public async Task The_video_encoders_of_the_real_ffmpeg_are_found()
    {
        await StartAsync();

        var installation = await _factory.Services.GetRequiredService<Arcanist.Core.Media.FfmpegLocator>().GetAsync(Cancel);

        Assert.Contains("libx264", installation!.Encoders);
    }

    [Fact]
    public async Task Videos_are_linked_to_their_songs_and_aligned_with_them()
    {
        await StartAsync();

        var page = await VideosAsync();
        Assert.Equal(4, page.GetProperty("totalCount").GetInt32());
        var sidecar = Named(page, "Album/01 Song.mp4");
        var named = Named(page, "Band - Song (Official Video).mp4");
        var live = Named(page, "Band - Song (Live).mp4");
        var nothing = Named(page, "Nobody - Nothing.mp4");

        Assert.Equal("SIDECAR", sidecar.GetProperty("linkMethod").GetString());
        Assert.Equal("TAGS", named.GetProperty("linkMethod").GetString());
        Assert.Equal("Song", named.GetProperty("title").GetString());
        Assert.Equal("Band", named.GetProperty("artist").GetString());
        // A live video does not go with the studio song; nothing here is "Nothing".
        Assert.True(live.GetProperty("isLive").GetBoolean());
        Assert.Equal(JsonValueKind.Null, live.GetProperty("trackId").ValueKind);
        Assert.Equal(JsonValueKind.Null, nothing.GetProperty("trackId").ValueKind);
        Assert.Equal(JsonValueKind.Null, nothing.GetProperty("song").ValueKind);
        Assert.Equal("UNAVAILABLE", nothing.GetProperty("sync").GetString());
        // A linked one says which song it is, as the catalog has it.
        var linkedSong = named.GetProperty("song");
        Assert.Equal(named.GetProperty("trackId").GetString(), linkedSong.GetProperty("id").GetString());
        Assert.Equal(("Song", "Band"), (linkedSong.GetProperty("title").GetString(), linkedSong.GetProperty("artist").GetString()));
        Assert.False(string.IsNullOrEmpty(linkedSong.GetProperty("album").GetString()));
        Assert.Equal(320, sidecar.GetProperty("width").GetInt32());
        Assert.NotEqual(JsonValueKind.Null, sidecar.GetProperty("artworkId").ValueKind);

        // The track lists its videos.
        var trackId = sidecar.GetProperty("trackId").GetString()!;
        var track = await _admin.GetFromJsonAsync<JsonElement>($"/rest/v1/tracks/{trackId}", ArcanistFactory.Json, Cancel);
        Assert.Equal(2, track.GetProperty("videos").GetArrayLength());

        // Aligned: the scene, the song from its start, the scene.
        var aligned = await AlignedAsync(sidecar.GetProperty("id").GetString()!);
        Assert.Equal("READY", aligned.GetProperty("sync").GetString());
        Assert.InRange(aligned.GetProperty("coverage").GetDouble(), 0.7, 0.9);
        var segments = aligned.GetProperty("segments").EnumerateArray().ToList();
        Assert.Equal(["VIDEO", "TRACK", "VIDEO"], segments.Select(s => s.GetProperty("source").GetString()));
        var song = segments[1];
        Assert.InRange(song.GetProperty("videoStartMs").GetInt32(), 4600, 5500);
        Assert.InRange(song.GetProperty("videoEndMs").GetInt32(), 34_400, 35_400);
        Assert.InRange(song.GetProperty("trackStartMs").GetInt32() - (song.GetProperty("videoStartMs").GetInt32() - 5000), -60, 60);

        // Filters.
        Assert.Equal(1, (await VideosAsync("?live=true")).GetProperty("totalCount").GetInt32());
        Assert.Equal(2, (await VideosAsync("?linked=false")).GetProperty("totalCount").GetInt32());
        Assert.Equal(2, (await VideosAsync($"?trackId={trackId}")).GetProperty("totalCount").GetInt32());
        Assert.Equal(1, (await VideosAsync("?search=nothing")).GetProperty("totalCount").GetInt32());
    }

    [Fact]
    public async Task Without_a_sync_extension_videos_play_with_their_own_audio()
    {
        await StartAsync(sync: false);
        var video = Named(await VideosAsync(), "Album/01 Song.mp4");
        Assert.Equal("SIDECAR", video.GetProperty("linkMethod").GetString());
        Assert.Equal("UNAVAILABLE", video.GetProperty("sync").GetString());

        using var stream = await _admin.GetAsync(video.GetProperty("streamUrl").GetString(), HttpCompletionOption.ResponseHeadersRead, Cancel);
        stream.EnsureSuccessStatusCode();
        Assert.Equal("video", stream.Headers.GetValues("X-Arcanist-Video-Audio").Single());
        var settings = await _admin.GetFromJsonAsync<JsonElement>("/rest/v1/videos/settings", ArcanistFactory.Json, Cancel);
        Assert.False(settings.GetProperty("syncAvailable").GetBoolean());
    }

    [Fact]
    public async Task A_video_being_watched_is_aligned_while_streams_run_and_the_rest_waits()
    {
        // Something streams the whole time (another listener): the backlog of videos to align waits for it.
        IDisposable? listening = null;
        await StartAsync(services => listening = services.GetRequiredService<Arcanist.Core.Media.StreamActivity>().Begin());
        try
        {
            var page = await VideosAsync();
            var watched = Named(page, "Album/01 Song.mp4").GetProperty("id").GetString()!;
            var other = Named(page, "Band - Song (Official Video).mp4").GetProperty("id").GetString()!;
            await Task.Delay(3000, Cancel);
            Assert.Equal("PENDING", (await _admin.GetFromJsonAsync<JsonElement>($"/rest/v1/videos/{watched}", ArcanistFactory.Json, Cancel)).GetProperty("sync").GetString());

            // Someone plays one with the song's audio before it is aligned: it hears the video's own audio and that
            // video goes first, aligned even though streams run.
            using (var stream = await _admin.GetAsync($"/rest/v1/videos/{watched}/stream?audio=track", HttpCompletionOption.ResponseHeadersRead, Cancel))
            {
                stream.EnsureSuccessStatusCode();
                Assert.Equal("video", stream.Headers.GetValues("X-Arcanist-Video-Audio").Single());
            }
            Assert.Equal("READY", (await AlignedAsync(watched)).GetProperty("sync").GetString());
            Assert.Equal("PENDING", (await _admin.GetFromJsonAsync<JsonElement>($"/rest/v1/videos/{other}", ArcanistFactory.Json, Cancel)).GetProperty("sync").GetString());

            // The streams end: the rest is aligned too.
            listening?.Dispose();
            listening = null;
            _factory.Services.GetRequiredService<Arcanist.Core.Videos.VideoAlignmentWorker>().Wake();
            Assert.Equal("READY", (await AlignedAsync(other)).GetProperty("sync").GetString());
        }
        finally
        {
            listening?.Dispose();
        }
    }

    [Fact]
    public async Task Lyrics_follow_the_song_through_the_video_and_its_own_audio_gets_its_own_timing()
    {
        await StartAsync();
        var page = await VideosAsync();
        var sidecar = Named(page, "Album/01 Song.mp4");
        var id = sidecar.GetProperty("id").GetString()!;
        Assert.Equal("READY", (await AlignedAsync(id)).GetProperty("sync").GetString());

        // The song's timing moved past the opening scene; nothing over the scenes, and the line the video cuts is gone.
        var lyrics = await _admin.GetFromJsonAsync<JsonElement>($"/rest/v1/videos/{id}/lyrics", ArcanistFactory.Json, Cancel);
        Assert.Equal("SONG", lyrics.GetProperty("sync").GetString());
        var lines = lyrics.GetProperty("lines").EnumerateArray()
            .Select(l => (Text: l.GetProperty("text").GetString()!, Start: l.GetProperty("startMs").GetInt32(), End: l.GetProperty("endMs").GetInt32()))
            .Where(l => l.Text.Length > 0).ToList();
        Assert.Equal(["Line one", "Line two", "Line three"], lines.Select(l => l.Text));
        Assert.InRange(lines[0].Start, 6400, 7600);
        Assert.InRange(lines[2].End, 34_400, 35_400);
        Assert.All(lines, l => Assert.True(l.Start >= 4600));

        // The live video (another performance), linked to the song by hand: its own audio never lines up with it, so
        // its lyrics wait for a timing extension, which finds it and saves timing on the video's timeline.
        var live = Named(page, "Band - Song (Live).mp4");
        var liveId = live.GetProperty("id").GetString()!;
        var trackId = sidecar.GetProperty("trackId").GetString()!;
        (await _admin.PutAsJsonAsync($"/rest/v1/videos/{liveId}/link", new { trackId }, ArcanistFactory.Json, Cancel)).EnsureSuccessStatusCode();
        Assert.Equal("NO_MATCH", (await AlignedAsync(liveId)).GetProperty("sync").GetString());
        var untimed = await _admin.GetFromJsonAsync<JsonElement>($"/rest/v1/videos/{liveId}/lyrics", ArcanistFactory.Json, Cancel);
        Assert.Equal("NONE", untimed.GetProperty("sync").GetString());
        Assert.Contains("Line two", untimed.GetProperty("plain").GetString());

        var timings = _factory.Services.GetRequiredService<Core.Application.Videos.VideoLyricsTimings>();
        Assert.Equal([Guid.Parse(liveId)], timings.TakeRequested());
        var pending = (await timings.PendingAsync(null, 50, Cancel)).Videos;
        var video = Assert.Single(pending);
        Assert.EndsWith("Band - Song (Live).mp4", video.VideoPath.Replace('\\', '/'));
        Assert.True(await timings.SaveAsync(video.VideoHash, video.PlainHash, "[00:01.50]Line one\n[00:08.00]Line two\n", Cancel));
        Assert.Empty((await timings.PendingAsync(null, 50, Cancel)).Videos);

        var timed = await _admin.GetFromJsonAsync<JsonElement>($"/rest/v1/videos/{liveId}/lyrics", ArcanistFactory.Json, Cancel);
        Assert.Equal("VIDEO", timed.GetProperty("sync").GetString());
        var own = timed.GetProperty("lines").EnumerateArray().Select(l => (Start: l.GetProperty("startMs").GetInt32(), End: l.GetProperty("endMs").GetInt32())).ToList();
        Assert.Equal(2, own.Count);
        Assert.Equal((1500, 8000), own[0]);
        Assert.Equal(8000, own[1].Start);
        Assert.InRange(own[1].End, 19_500, 20_600);
    }

    [Fact]
    public async Task Streams_with_the_songs_audio_or_its_own_and_follows_the_users_choice()
    {
        await StartAsync();
        var sidecar = Named(await VideosAsync(), "Album/01 Song.mp4");
        var video = await AlignedAsync(sidecar.GetProperty("id").GetString()!);
        Assert.Equal("TRACK", video.GetProperty("audioMode").GetString());

        // Its own audio: the MP4 as it is, with ranges.
        var own = await _admin.GetAsync(video.GetProperty("videoAudioUrl").GetString(), Cancel);
        Assert.Equal(HttpStatusCode.OK, own.StatusCode);
        Assert.Equal("video", own.Headers.GetValues("X-Arcanist-Video-Audio").Single());
        Assert.Contains("bytes", own.Headers.AcceptRanges);
        var range = new HttpRequestMessage(HttpMethod.Get, video.GetProperty("videoAudioUrl").GetString()) { Headers = { Range = new RangeHeaderValue(0, 99) } };
        Assert.Equal(HttpStatusCode.PartialContent, (await _admin.SendAsync(range, Cancel)).StatusCode);

        // The song's: mixed while it streams, then kept and served with ranges.
        var mixed = await _admin.GetAsync(video.GetProperty("streamUrl").GetString(), Cancel);
        Assert.Equal(HttpStatusCode.OK, mixed.StatusCode);
        Assert.Equal("track", mixed.Headers.GetValues("X-Arcanist-Video-Audio").Single());
        Assert.Equal("none", mixed.Headers.AcceptRanges.Single());
        var file = Path.Combine(_work, "mixed.mp4");
        await File.WriteAllBytesAsync(file, await mixed.Content.ReadAsByteArrayAsync(Cancel), Cancel);

        // What plays in the middle is the song, where the alignment put it: at second 12 of the video, its second 7.
        var songPath = Path.Combine(_music, "Band", "Album", "01 Song.wav");
        Assert.InRange(Correlation(Samples(file), 12, Samples(songPath), 7), 0.9, 1.01);
        HttpResponseMessage kept;
        for (var tries = 0; ; tries++)
        {
            kept = await _admin.GetAsync(video.GetProperty("trackAudioUrl").GetString(), Cancel);
            if (kept.Headers.AcceptRanges.Contains("bytes") || tries == 100)
                break;
            await kept.Content.ReadAsByteArrayAsync(Cancel);
            await Task.Delay(300, Cancel);
        }
        Assert.Contains("bytes", kept.Headers.AcceptRanges);

        // The user prefers the video's own audio.
        var set = await _admin.PutAsJsonAsync("/rest/v1/me/video-settings", new { audio = "VIDEO" }, ArcanistFactory.Json, Cancel);
        var mine = await set.Content.ReadFromJsonAsync<JsonElement>(ArcanistFactory.Json, Cancel);
        Assert.Equal(("VIDEO", "TRACK"), (mine.GetProperty("effective").GetString(), mine.GetProperty("serverDefault").GetString()));
        var again = await _admin.GetFromJsonAsync<JsonElement>($"/rest/v1/videos/{video.GetProperty("id").GetString()}", ArcanistFactory.Json, Cancel);
        Assert.Equal("VIDEO", again.GetProperty("audioMode").GetString());
        Assert.Contains("audio=video", again.GetProperty("streamUrl").GetString());
        Assert.Equal(HttpStatusCode.BadRequest, (await _admin.GetAsync(video.GetProperty("streamUrl").GetString() + "&audio=other", Cancel)).StatusCode);
    }

    [Fact]
    public async Task A_played_video_is_prepared_for_adaptive_streaming_with_both_audios()
    {
        await StartAsync();
        var sidecar = Named(await VideosAsync(), "Album/01 Song.mp4");
        var id = sidecar.GetProperty("id").GetString()!;
        var video = await AlignedAsync(id);
        await (await _admin.GetAsync(video.GetProperty("videoAudioUrl").GetString(), Cancel)).Content.ReadAsByteArrayAsync(Cancel);

        string? hls = null;
        for (var tries = 0; tries < 300 && hls is null; tries++)
        {
            var current = await _admin.GetFromJsonAsync<JsonElement>($"/rest/v1/videos/{id}", ArcanistFactory.Json, Cancel);
            hls = current.GetProperty("hlsUrl").GetString();
            if (hls is null)
                await Task.Delay(300, Cancel);
        }
        Assert.NotNull(hls);

        var master = await _admin.GetStringAsync(hls, Cancel);
        Assert.Contains("NAME=\"Song\",LANGUAGE=\"und\",DEFAULT=YES", master);
        Assert.Contains("NAME=\"Video\",LANGUAGE=\"und\",DEFAULT=NO", master);
        // Every URI carries the token, so players that cannot send headers (Safari) work.
        var basePath = hls[..hls.LastIndexOf('/')];
        var variant = master.Split('\n').First(l => l.StartsWith("v-", StringComparison.Ordinal));
        Assert.Contains("st=", variant);
        var playlist = await _admin.GetStringAsync($"{basePath}/{variant}", Cancel);
        var segment = playlist.Split('\n').First(l => l.StartsWith("seg", StringComparison.Ordinal));
        Assert.Contains("st=", segment);
        // The init segment the playlist maps is there too.
        var init = System.Text.RegularExpressions.Regex.Match(playlist, "EXT-X-MAP:URI=\"([^\"]+)\"").Groups[1].Value;
        Assert.StartsWith("init.mp4?st=", init);
        Assert.NotEmpty(await _admin.GetByteArrayAsync($"{basePath}/{variant[..variant.IndexOf('/')]}/{init}", Cancel));
        var bytes = await _admin.GetByteArrayAsync($"{basePath}/{variant[..variant.IndexOf('/')]}/{segment}", Cancel);
        Assert.NotEmpty(bytes);
        Assert.Equal(HttpStatusCode.NotFound, (await _admin.GetAsync($"{basePath}/../keys/x", Cancel)).StatusCode);
    }

    [Fact]
    public async Task Videos_are_uploaded_next_to_their_song_and_managed()
    {
        await StartAsync();
        var page = await VideosAsync();
        var sidecar = Named(page, "Album/01 Song.mp4");
        var trackId = sidecar.GetProperty("trackId").GetString()!;

        // Another cut of the video, uploaded for the track: it lands next to the song and is linked by the next scan.
        var upload = Path.Combine(_work, "cut.mp4");
        MakeVideo(upload, [AudioFixtures.Noise(7, 2), AudioFixtures.Melody(3, 12)]);
        await using (var body = File.OpenRead(upload))
        {
            var response = await _admin.PostAsync($"/rest/v1/tracks/{trackId}/video?fileName=cut.mp4&client=web", new StreamContent(body), Cancel);
            Assert.Equal(HttpStatusCode.Created, response.StatusCode);
            var result = await response.Content.ReadFromJsonAsync<JsonElement>(ArcanistFactory.Json, Cancel);
            Assert.Equal("Band/Album/01 Song (2).mp4", result.GetProperty("path").GetString());
        }
        Assert.Equal(HttpStatusCode.BadRequest, (await _admin.PostAsync($"/rest/v1/tracks/{trackId}/video?fileName=cut.wav", new ByteArrayContent([1]), Cancel)).StatusCode);

        // Linked by hand to nothing, then given back to the scans.
        var live = Named(page, "Band - Song (Live).mp4").GetProperty("id").GetString()!;
        var linked = await (await _admin.PutAsJsonAsync($"/rest/v1/videos/{live}/link", new { trackId }, ArcanistFactory.Json, Cancel))
            .Content.ReadFromJsonAsync<JsonElement>(ArcanistFactory.Json, Cancel);
        Assert.Equal(("MANUAL", true), (linked.GetProperty("linkMethod").GetString(), linked.GetProperty("linkLocked").GetBoolean()));
        var unlocked = await (await _admin.PostAsync($"/rest/v1/videos/{live}/unlock", null, Cancel)).Content.ReadFromJsonAsync<JsonElement>(ArcanistFactory.Json, Cancel);
        Assert.Equal(JsonValueKind.Null, unlocked.GetProperty("trackId").ValueKind);

        // A user who only listens sees the videos (without their paths) but cannot manage them.
        await _factory.CreateUserAsync("guest");
        var guest = await _factory.CreateAuthenticatedClientAsync("guest");
        var seen = await guest.GetFromJsonAsync<JsonElement>($"/rest/v1/videos/{live}", ArcanistFactory.Json, Cancel);
        Assert.Equal((JsonValueKind.Null, false), (seen.GetProperty("path").ValueKind, seen.GetProperty("canManage").GetBoolean()));
        Assert.Equal(HttpStatusCode.Forbidden, (await guest.PostAsync($"/rest/v1/videos/{live}/realign", null, Cancel)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await guest.DeleteAsync($"/rest/v1/videos/{live}", Cancel)).StatusCode);

        // Deleted: to the trash, out of the catalog.
        var deleted = await _admin.DeleteAsync($"/rest/v1/videos/{live}", Cancel);
        Assert.Equal(HttpStatusCode.NoContent, deleted.StatusCode);
        Assert.False(File.Exists(Path.Combine(_music, "Videos", "Band - Song (Live).mp4")));
        Assert.Equal(HttpStatusCode.NotFound, (await _admin.GetAsync($"/rest/v1/videos/{live}", Cancel)).StatusCode);

        JsonElement after;
        for (var tries = 0; ; tries++)
        {
            await _factory.WaitForScansAsync(_admin);
            after = await VideosAsync($"?trackId={trackId}");
            if (after.GetProperty("totalCount").GetInt32() == 3 || tries == 50)
                break;
            await Task.Delay(300, Cancel);
        }
        var uploaded = Assert.Single(after.GetProperty("items").EnumerateArray(), v => v.GetProperty("path").GetString() == "Band/Album/01 Song (2).mp4");
        Assert.Equal("SIDECAR", uploaded.GetProperty("linkMethod").GetString());
    }

    [Fact]
    public async Task The_server_settings_are_for_settings_managers()
    {
        await StartAsync();
        var settings = await _admin.GetFromJsonAsync<JsonElement>("/rest/v1/videos/settings", ArcanistFactory.Json, Cancel);
        Assert.Equal("TRACK", settings.GetProperty("defaultAudio").GetString());
        Assert.Equal(4, settings.GetProperty("videos").GetInt32());
        Assert.True(settings.GetProperty("syncAvailable").GetBoolean());

        var set = await _admin.PutAsJsonAsync("/rest/v1/videos/settings", new
        {
            defaultAudio = "VIDEO", cacheMaxBytes = 5_000_000_000L, cacheMaxAgeDays = 10, prepareLibraryIds = Array.Empty<Guid>(),
            prepareHeights = new[] { 720, 360 }, prepareWhenPlayed = false,
        }, ArcanistFactory.Json, Cancel);
        set.EnsureSuccessStatusCode();
        var mine = await _admin.GetFromJsonAsync<JsonElement>("/rest/v1/me/video-settings", ArcanistFactory.Json, Cancel);
        Assert.Equal("VIDEO", mine.GetProperty("effective").GetString());

        var invalid = await _admin.PutAsJsonAsync("/rest/v1/videos/settings", new
        {
            defaultAudio = "TRACK", cacheMaxBytes = 5_000_000_000L, cacheMaxAgeDays = 10, prepareLibraryIds = Array.Empty<Guid>(),
            prepareHeights = new[] { 900 }, prepareWhenPlayed = false,
        }, ArcanistFactory.Json, Cancel);
        Assert.Equal(HttpStatusCode.BadRequest, invalid.StatusCode);

        await _factory.CreateUserAsync("listener", permissions: Permissions.Upload);
        var listener = await _factory.CreateAuthenticatedClientAsync("listener");
        Assert.Equal(HttpStatusCode.Forbidden, (await listener.GetAsync("/rest/v1/videos/settings", Cancel)).StatusCode);
    }

    [Fact]
    public async Task Dlna_devices_and_Subsonic_apps_get_the_videos()
    {
        await StartAsync();
        var libraryId = (await _admin.GetFromJsonAsync<List<JsonElement>>("/rest/v1/libraries", ArcanistFactory.Json, Cancel))![0].GetProperty("id").GetString();
        (await _admin.PutAsJsonAsync("/rest/v1/dlna/settings", new { friendlyName = "Home", libraryIds = new[] { libraryId }, sections = new[] { "MUSIC_VIDEOS" } },
            ArcanistFactory.Json, Cancel)).EnsureSuccessStatusCode();

        var lan = _factory.CreateRemoteClient("192.168.1.20");
        async Task<XElement> BrowseAsync(string id)
        {
            var body = $"""<?xml version="1.0"?><s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body><u:Browse xmlns:u="urn:schemas-upnp-org:service:ContentDirectory:1"><ObjectID>{id}</ObjectID><BrowseFlag>BrowseDirectChildren</BrowseFlag><Filter>*</Filter><StartingIndex>0</StartingIndex><RequestedCount>0</RequestedCount><SortCriteria></SortCriteria></u:Browse></s:Body></s:Envelope>""";
            var response = await lan.PostAsync("/ext/dlna/content-directory/control", new StringContent(body, System.Text.Encoding.UTF8, "text/xml"), Cancel);
            var text = await response.Content.ReadAsStringAsync(Cancel);
            Assert.True(response.IsSuccessStatusCode, text);
            return XElement.Parse(XDocument.Parse(text).Descendants().Single(e => e.Name.LocalName == "Result").Value);
        }

        XNamespace didl = "urn:schemas-upnp-org:metadata-1-0/DIDL-Lite/";
        XNamespace upnp = "urn:schemas-upnp-org:metadata-1-0/upnp/";
        var root = await BrowseAsync("0");
        Assert.Equal("musicvideos", root.Elements().Single().Attribute("id")!.Value);
        var items = (await BrowseAsync("musicvideos")).Elements(didl + "item").ToList();
        Assert.Equal(4, items.Count);
        Assert.All(items, i => Assert.Equal("object.item.videoItem.musicVideoClip", i.Element(upnp + "class")!.Value));
        var resource = items[0].Elements(didl + "res").First();
        Assert.Equal("320x240", resource.Attribute("resolution")!.Value);
        Assert.EndsWith("/track.mp4", resource.Value);
        var video = await lan.GetAsync(new Uri(resource.Value).PathAndQuery.Replace("/track.mp4", "/video.mp4"), HttpCompletionOption.ResponseHeadersRead, Cancel);
        Assert.Equal(HttpStatusCode.OK, video.StatusCode);
        Assert.Equal("video/mp4", video.Content.Headers.ContentType?.MediaType);

        var password = await _admin.PostAsJsonAsync("/rest/v1/me/app-passwords", new { name = "Phone" }, ArcanistFactory.Json, Cancel);
        var secret = Uri.EscapeDataString((await password.Content.ReadFromJsonAsync<JsonElement>(ArcanistFactory.Json, Cancel)).GetProperty("secret").GetString()!);
        var client = _factory.CreateClient();
        var videos = await client.GetFromJsonAsync<JsonElement>($"/rest/getVideos.view?u=admin&p={secret}&v=1.16.1&c=tests&f=json", Cancel);
        var list = videos.GetProperty("subsonic-response").GetProperty("videos").GetProperty("video");
        Assert.Equal(4, list.GetArrayLength());
        Assert.True(list[0].GetProperty("isVideo").GetBoolean());
        var id = list[0].GetProperty("id").GetString();
        var info = await client.GetFromJsonAsync<JsonElement>($"/rest/getVideoInfo.view?u=admin&p={secret}&v=1.16.1&c=tests&f=json&id={id}", Cancel);
        Assert.Equal(2, info.GetProperty("subsonic-response").GetProperty("videoInfo").GetProperty("audioTrack").GetArrayLength());
        var stream = await client.GetAsync($"/rest/stream.view?u=admin&p={secret}&v=1.16.1&c=tests&id={id}&audioTrack=video", HttpCompletionOption.ResponseHeadersRead, Cancel);
        Assert.Equal("video/mp4", stream.Content.Headers.ContentType?.MediaType);
    }

    [Fact]
    public async Task A_wish_can_want_the_music_video_too()
    {
        await StartAsync();
        var added = await _admin.PostAsJsonAsync("/rest/v1/me/wishes", new { title = "Song", artist = "Band", wantsVideo = true }, ArcanistFactory.Json, Cancel);
        added.EnsureSuccessStatusCode();
        var wish = await added.Content.ReadFromJsonAsync<JsonElement>(ArcanistFactory.Json, Cancel);
        Assert.Equal("OBTAINED", wish.GetProperty("status").GetString());
        Assert.True(wish.GetProperty("wantsVideo").GetBoolean());
        Assert.NotEqual(JsonValueKind.Null, wish.GetProperty("videoObtainedAt").ValueKind);

        // Not wanting it any more clears it.
        var id = wish.GetProperty("id").GetString();
        var updated = await (await _admin.PutAsJsonAsync($"/rest/v1/me/wishes/{id}", new { title = "Song", artist = "Band", wantsVideo = false }, ArcanistFactory.Json, Cancel))
            .Content.ReadFromJsonAsync<JsonElement>(ArcanistFactory.Json, Cancel);
        Assert.Equal(JsonValueKind.Null, updated.GetProperty("videoObtainedAt").ValueKind);
    }

    [Fact]
    public async Task A_video_synced_by_hand_plays_its_song_without_any_extension()
    {
        await StartAsync(sync: false);
        var video = Named(await VideosAsync(), "Album/01 Song.mp4");
        var id = video.GetProperty("id").GetString()!;
        Assert.Equal(JsonValueKind.Null, video.GetProperty("syncMethod").ValueKind);
        var features = (await _admin.GetFromJsonAsync<JsonElement>("/rest/v1/server-info", ArcanistFactory.Json, Cancel))
            .GetProperty("features").EnumerateArray().Select(f => f.GetString()).ToList();
        Assert.Contains("MANUAL_VIDEO_SYNC", features);
        Assert.DoesNotContain("VIDEO_AUTO_SYNC", features);

        // The song starts at second 5 of the video (39 s) and runs to its end.
        var synced = await SetOffsetAsync(id, 5000);
        Assert.Equal(("READY", "MANUAL", 5000),
            (synced.GetProperty("sync").GetString(), synced.GetProperty("syncMethod").GetString(), synced.GetProperty("manualOffsetMs").GetInt32()));
        Assert.True(synced.GetProperty("linkLocked").GetBoolean());
        Assert.InRange(synced.GetProperty("coverage").GetDouble(), 0.85, 0.89);
        var segments = synced.GetProperty("segments").EnumerateArray().ToList();
        Assert.Equal(["VIDEO", "TRACK"], segments.Select(s => s.GetProperty("source").GetString()));
        Assert.Equal((5000, 0), (segments[1].GetProperty("videoStartMs").GetInt32(), segments[1].GetProperty("trackStartMs").GetInt32()));

        // What plays is the song from there, and the lines follow it.
        using (var stream = await _admin.GetAsync(synced.GetProperty("trackAudioUrl").GetString(), Cancel))
        {
            Assert.Equal("track", stream.Headers.GetValues("X-Arcanist-Video-Audio").Single());
            var file = Path.Combine(_work, "manual.mp4");
            await File.WriteAllBytesAsync(file, await stream.Content.ReadAsByteArrayAsync(Cancel), Cancel);
            Assert.InRange(Correlation(Samples(file), 12, Samples(Path.Combine(_music, "Band", "Album", "01 Song.wav")), 7), 0.9, 1.01);
        }
        var lyrics = await _admin.GetFromJsonAsync<JsonElement>($"/rest/v1/videos/{id}/lyrics", ArcanistFactory.Json, Cancel);
        Assert.Equal("SONG", lyrics.GetProperty("sync").GetString());
        Assert.Equal(7000, lyrics.GetProperty("lines").EnumerateArray().First(l => l.GetProperty("text").GetString() == "Line one").GetProperty("startMs").GetInt32());

        // Extensions are not told it was aligned: they have no way to say it was by hand.
        var videos = _factory.Services.GetRequiredService<IMusicVideos>();
        var details = await videos.DetailsAsync((await videos.VideoAsync(Guid.Parse(id), Cancel))!, Cancel);
        Assert.Equal((LibraryVideoSync.Unavailable, 0), (details.Sync, details.Segments.Count));

        // Aligning again is the extension's work; without one nothing is touched.
        var realign = await _admin.PostAsync($"/rest/v1/videos/{id}/realign", null, Cancel);
        Assert.Equal(HttpStatusCode.Conflict, realign.StatusCode);
        Assert.Equal("video_sync_unavailable", (await realign.Content.ReadFromJsonAsync<JsonElement>(ArcanistFactory.Json, Cancel)).GetProperty("code").GetString());

        // It must leave the song some of the video; a video with no song has none to place.
        Assert.Equal(HttpStatusCode.BadRequest, (await OffsetAsync(id, 38_500)).StatusCode);
        var nothing = Named(await VideosAsync(), "Nobody - Nothing.mp4").GetProperty("id").GetString()!;
        Assert.Equal(HttpStatusCode.Conflict, (await OffsetAsync(nothing, 0)).StatusCode);

        var cleared = await SetOffsetAsync(id, null);
        Assert.Equal("UNAVAILABLE", cleared.GetProperty("sync").GetString());
        Assert.Equal(JsonValueKind.Null, cleared.GetProperty("manualOffsetMs").ValueKind);
    }

    [Fact]
    public async Task A_sync_by_hand_wins_over_the_automatic_one_until_it_is_removed_or_the_song_changes()
    {
        await StartAsync();
        var id = Named(await VideosAsync(), "Album/01 Song.mp4").GetProperty("id").GetString()!;
        var aligned = await AlignedAsync(id);
        Assert.Equal("AUTOMATIC", aligned.GetProperty("syncMethod").GetString());
        var trackId = aligned.GetProperty("trackId").GetString();

        // A negative offset: the video starts 3 s into the song.
        var manual = await SetOffsetAsync(id, -3000);
        Assert.Equal("MANUAL", manual.GetProperty("syncMethod").GetString());
        Assert.Equal(3000, manual.GetProperty("segments")[0].GetProperty("trackStartMs").GetInt32());

        var automatic = await SetOffsetAsync(id, null);
        Assert.Equal(("READY", "AUTOMATIC"), (automatic.GetProperty("sync").GetString(), automatic.GetProperty("syncMethod").GetString()));

        // Unlinking the song forgets the offset.
        await SetOffsetAsync(id, 2000);
        (await _admin.PutAsJsonAsync($"/rest/v1/videos/{id}/link", new { trackId = (string?)null }, ArcanistFactory.Json, Cancel)).EnsureSuccessStatusCode();
        var relinked = await (await _admin.PutAsJsonAsync($"/rest/v1/videos/{id}/link", new { trackId }, ArcanistFactory.Json, Cancel))
            .Content.ReadFromJsonAsync<JsonElement>(ArcanistFactory.Json, Cancel);
        Assert.Equal(JsonValueKind.Null, relinked.GetProperty("manualOffsetMs").ValueKind);
    }

    [Theory]
    [InlineData(0, 30_000, 40_000, "T0-30000@0")]
    [InlineData(5000, 39_000, 40_000, "V0-5000 T5000-39000@0")]
    [InlineData(-8000, 39_000, 40_000, "T0-32000@8000 V32000-39000")]
    [InlineData(2000, 60_000, 40_000, "V0-2000 T2000-42000@0 V42000-60000")]
    // A rest too short to crossfade into stays with the song.
    [InlineData(0, 40_300, 40_000, "T0-40300@0")]
    public void A_manual_offset_says_whose_audio_plays_where(int offset, int videoMs, int songMs, string expected)
    {
        var segments = Arcanist.Core.Videos.ManualSync.Segments(offset, videoMs, songMs);
        Assert.Equal(expected, string.Join(' ', segments.Select(s =>
            s.FromTrack ? $"T{s.VideoStartMs}-{s.VideoEndMs}@{s.TrackStartMs}" : $"V{s.VideoStartMs}-{s.VideoEndMs}")));
    }

    [Fact]
    public async Task The_overview_says_how_automatic_sync_goes_and_the_list_filters_by_it()
    {
        await StartAsync();
        var linked = Ids(await VideosAsync("?linked=true"));
        Assert.Equal(2, linked.Count);
        foreach (var id in linked)
            await AlignedAsync(id);

        var overview = await OverviewAsync();
        Assert.True(overview.GetProperty("available").GetBoolean());
        Assert.False(overview.GetProperty("failing").GetBoolean());
        // The two with a song are synced; the live one and the one of nothing here have no song.
        Assert.Equal((4, 2, 0, 0, 0, 2), Counts(overview));
        Assert.Equal(1.0, overview.GetProperty("progress").GetDouble());

        Assert.Equal(linked.Order(), Ids(await VideosAsync("?sync=SYNCED")).Order());
        Assert.Equal(2, (await VideosAsync("?sync=NOT_SYNCABLE")).GetProperty("totalCount").GetInt32());
        Assert.Empty(Ids(await VideosAsync("?sync=SYNCING")));
        Assert.Empty(Ids(await VideosAsync("?sync=UNSYNCED")));
        Assert.Equal(HttpStatusCode.BadRequest, (await _admin.GetAsync("/rest/v1/videos?sync=nope", Cancel)).StatusCode);
    }

    [Fact]
    public async Task Without_an_extension_the_overview_counts_what_is_left_to_sync_by_hand()
    {
        await StartAsync(sync: false);
        var overview = await OverviewAsync();
        Assert.False(overview.GetProperty("available").GetBoolean());
        Assert.Equal((4, 0, 0, 0, 2, 2), Counts(overview));
        Assert.Equal(JsonValueKind.Null, overview.GetProperty("progress").ValueKind);

        var left = Ids(await VideosAsync("?sync=UNSYNCED"));
        Assert.Equal(2, left.Count);
        // The one next to its song: second 5 of the video is where it starts.
        var sidecar = Named(await VideosAsync(), "Album/01 Song.mp4").GetProperty("id").GetString()!;
        await SetOffsetAsync(sidecar, 5000);

        overview = await OverviewAsync();
        Assert.Equal((4, 1, 1, 0, 1, 2), Counts(overview));
        Assert.Equal([sidecar], Ids(await VideosAsync("?sync=SYNCED")));
        Assert.Equal(left.Where(id => id != sidecar), Ids(await VideosAsync("?sync=UNSYNCED")));
    }

    [Fact]
    public async Task A_video_that_breaks_the_aligner_does_not_hold_back_the_others()
    {
        await StartAsync(provider: new BreakingVideoSync());
        var other = Named(await VideosAsync(), "Band - Song (Official Video).mp4").GetProperty("id").GetString()!;
        Assert.Equal("READY", (await AlignedAsync(other)).GetProperty("sync").GetString());

        var broken = await ProblemAsync("FAILED");
        Assert.Equal("The aligner broke.", broken.GetProperty("message").GetString());
        Assert.Equal(1, broken.GetProperty("attempts").GetInt32());
        Assert.NotEqual(JsonValueKind.Null, broken.GetProperty("retryAt").ValueKind);

        var overview = await OverviewAsync();
        Assert.Equal((4, 1, 0, 0, 0, 2), Counts(overview));
        Assert.Equal(1, overview.GetProperty("problems").GetInt32());
        Assert.Equal([broken.GetProperty("videoId").GetString()!], Ids(await VideosAsync("?sync=PROBLEMS")));
        var card = await _admin.GetFromJsonAsync<JsonElement>("/rest/v1/videos/settings", ArcanistFactory.Json, Cancel);
        Assert.Equal((1, 1), (card.GetProperty("aligned").GetInt32(), card.GetProperty("pending").GetInt32()));

        // Asked again, it is tried again.
        var retried = await _admin.PostAsJsonAsync("/rest/v1/videos/sync-retry", new { videoId = (string?)null }, ArcanistFactory.Json, Cancel);
        retried.EnsureSuccessStatusCode();
        Assert.Equal(1, await retried.Content.ReadFromJsonAsync<int>(Cancel));
        await ProblemAsync("FAILED");
    }

    [Fact]
    public async Task A_video_the_aligner_never_returns_from_is_left_behind()
    {
        await StartAsync(services => services.GetRequiredService<VideoAlignmentWorker>().Limit = TimeSpan.FromSeconds(10), provider: new HangingVideoSync());
        var other = Named(await VideosAsync(), "Band - Song (Official Video).mp4").GetProperty("id").GetString()!;
        Assert.Equal("READY", (await AlignedAsync(other)).GetProperty("sync").GetString());
        await ProblemAsync("TIMED_OUT");
    }

    [Fact]
    public async Task An_installed_aligner_that_hangs_is_killed_with_its_process()
    {
        await StartAsync(services => services.GetRequiredService<VideoAlignmentWorker>().Stall = TimeSpan.FromSeconds(15), installedSync: "hang");

        var stalled = await ProblemAsync("STALLED");
        Assert.NotEqual(Environment.ProcessId, await KilledAsync());
        Assert.Equal(1, stalled.GetProperty("attempts").GetInt32());
        // The others were synced by processes of their own.
        var other = Named(await VideosAsync(), "Band - Song (Official Video).mp4").GetProperty("id").GetString()!;
        Assert.Equal("NO_MATCH", (await AlignedAsync(other)).GetProperty("sync").GetString());
    }

    [Fact]
    public async Task The_video_being_synced_is_shown_and_can_be_skipped()
    {
        await StartAsync(installedSync: "hang");
        var hanging = Named(await VideosAsync(), "Album/01 Song.mp4").GetProperty("id").GetString()!;

        var current = await WaitForAsync(async () =>
        {
            var now = (await QueueAsync()).GetProperty("current");
            return now.ValueKind == JsonValueKind.Object && now.GetProperty("videoId").GetString() == hanging
                && now.GetProperty("stage").GetString() == "COMPARING" ? now : (JsonElement?)null;
        });
        Assert.Equal(0.9, current.GetProperty("progress").GetDouble(), 3);

        var skipped = await _admin.PostAsync($"/rest/v1/videos/{hanging}/sync-skip", null, Cancel);
        skipped.EnsureSuccessStatusCode();
        Assert.True(await skipped.Content.ReadFromJsonAsync<bool>(Cancel));
        var problem = await ProblemAsync("SKIPPED");
        Assert.Equal(JsonValueKind.Null, problem.GetProperty("retryAt").ValueKind);
        await KilledAsync();
    }

    [Fact]
    public async Task An_installed_aligner_that_crashes_does_not_take_the_server_with_it()
    {
        await StartAsync(installedSync: "crash");

        await ProblemAsync("CRASHED");
        var other = Named(await VideosAsync(), "Band - Song (Official Video).mp4").GetProperty("id").GetString()!;
        Assert.Equal("NO_MATCH", (await AlignedAsync(other)).GetProperty("sync").GetString());
    }

    private async Task<JsonElement> QueueAsync() =>
        await _admin.GetFromJsonAsync<JsonElement>("/rest/v1/videos/sync-queue", ArcanistFactory.Json, Cancel);

    private static async Task<JsonElement> WaitForAsync(Func<Task<JsonElement?>> find)
    {
        var started = Stopwatch.StartNew();
        while (true)
        {
            if (await find() is { } found)
                return found;
            Assert.True(started.Elapsed < TimeSpan.FromSeconds(90), "Timed out waiting.");
            await Task.Delay(200, Cancel);
        }
    }

    /// <summary>The video that could not be synced, once it says why.</summary>
    private Task<JsonElement> ProblemAsync(string problem) => WaitForAsync(async () =>
        (await QueueAsync()).GetProperty("problems").EnumerateArray()
            .Where(p => p.GetProperty("problem").GetString() == problem).Select(p => (JsonElement?)p).FirstOrDefault());

    /// <summary>The process that hung, once it is gone.</summary>
    private async Task<int> KilledAsync()
    {
        var file = Directory.EnumerateFiles(_factory.DataPath, "sync.pid", SearchOption.AllDirectories).Single();
        var id = int.Parse(await File.ReadAllTextAsync(file, Cancel));
        await WaitForAsync(() =>
        {
            try
            {
                using var process = Process.GetProcessById(id);
                return Task.FromResult(process.HasExited ? (JsonElement?)default(JsonElement) : null);
            }
            catch (ArgumentException)
            {
                return Task.FromResult<JsonElement?>(default(JsonElement));
            }
        });
        return id;
    }

    private async Task<JsonElement> OverviewAsync() =>
        await _admin.GetFromJsonAsync<JsonElement>("/rest/v1/videos/sync-overview", ArcanistFactory.Json, Cancel);

    private static (int Total, int Synced, int Manual, int Syncing, int Unsynced, int NotSyncable) Counts(JsonElement overview)
    {
        int Of(string name) => overview.GetProperty(name).GetInt32();
        return (Of("total"), Of("synced"), Of("manual"), Of("syncing"), Of("unsynced"), Of("notSyncable"));
    }

    private static List<string> Ids(JsonElement page) =>
        page.GetProperty("items").EnumerateArray().Select(v => v.GetProperty("id").GetString()!).ToList();

    private Task<HttpResponseMessage> OffsetAsync(string id, int? offsetMs) =>
        _admin.PutAsJsonAsync($"/rest/v1/videos/{id}/sync-offset", new { offsetMs }, ArcanistFactory.Json, Cancel);

    private async Task<JsonElement> SetOffsetAsync(string id, int? offsetMs)
    {
        var response = await OffsetAsync(id, offsetMs);
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<JsonElement>(ArcanistFactory.Json, Cancel);
    }

    public async ValueTask DisposeAsync()
    {
        if (_factory is not null)
            await _factory.DisposeAsync();
        foreach (var folder in new[] { _music, _work })
        {
            if (Environment.GetEnvironmentVariable("ARCANIST_KEEP_VIDEOS") is not null)
                continue;
            try
            {
                Directory.Delete(folder, recursive: true);
            }
            catch (IOException)
            {
            }
        }
    }
}
