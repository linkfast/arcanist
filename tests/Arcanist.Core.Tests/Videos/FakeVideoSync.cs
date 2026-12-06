using System.Text.Json;
using System.Text.Json.Serialization;
using Arcanist.Extensibility;

namespace Arcanist.Core.Tests.Videos;

/// <summary>
/// A stand-in for the extension that syncs videos with their songs, through the SDK only. It does not listen: it knows
/// the videos <see cref="VideoTests"/> makes by their length. Aligning itself is tested with the extension's library.
/// </summary>
public sealed class FakeVideoSync : IVideoSyncProvider
{
    public int Version => 1;

    public IVideoSyncAligner Create() => new FakeVideoSyncAligner();
}

/// <summary>The same, but it breaks on the longest video.</summary>
public sealed class BreakingVideoSync : IVideoSyncProvider
{
    public int Version => 1;

    public IVideoSyncAligner Create() => new FakeVideoSyncAligner(breaksOnLong: true);
}

/// <summary>The same, but it never comes back from the longest video (for as long as the test lasts).</summary>
public sealed class HangingVideoSync : IVideoSyncProvider
{
    public int Version => 1;

    public IVideoSyncAligner Create() => new FakeVideoSyncAligner(hangsOnLong: true);
}

/// <summary>Reads nothing itself, so the server decodes both sides with ffmpeg and pushes their samples, kept here.</summary>
public sealed class FakeVideoSyncAligner(bool breaksOnLong = false, bool hangsOnLong = false) : IVideoSyncAligner
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web) { DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull };

    private readonly List<float>[] _samples = [[], []];
    private readonly (int Rate, int Channels)[] _formats = new (int, int)[2];

    private sealed record Segment(int VideoStartMs, int VideoEndMs, string Source, int? TrackStartMs = null, double? Rate = null, double? Similarity = null);

    public VideoSyncStatus Decode(VideoSyncSide side, Stream stream, string? extension, int? startMs, int? endMs) => VideoSyncStatus.Unsupported;

    public bool Begin(VideoSyncSide side, int sampleRate, int channels)
    {
        _formats[(int)side] = (sampleRate, channels);
        return true;
    }

    public bool Push(VideoSyncSide side, ReadOnlySpan<float> samples)
    {
        _samples[(int)side].AddRange(samples);
        return true;
    }

    /// <summary>A side as one channel, with its sample rate.</summary>
    public (float[] Samples, int Rate) Mono(VideoSyncSide side)
    {
        var (rate, channels) = _formats[(int)side];
        var all = _samples[(int)side];
        var mono = new float[all.Count / channels];
        for (var i = 0; i < mono.Length; i++)
            mono[i] = all[i * channels];
        return (mono, rate);
    }

    public VideoSyncResult Finish()
    {
        var (samples, rate) = Mono(VideoSyncSide.Video);
        var length = (int)(samples.LongLength * 1000 / rate);
        if (hangsOnLong && length > 38_000)
            Thread.Sleep(TimeSpan.FromMinutes(2));
        if (breaksOnLong && length > 38_000)
            throw new InvalidOperationException("The aligner broke.");
        // 5 s of a scene, 30 s of the song, 4 s of a scene; and 3 s of a scene, then 20 s of the song. Others are not it.
        var (scene, song) = length switch
        {
            > 38_000 and < 40_500 => (5000, 30_000),
            > 22_000 and < 24_500 => (3000, 20_000),
            _ => (0, 0),
        };
        Segment[] segments = song == 0
            ? [new(0, length, "video")]
            : [new(0, scene, "video"), new(scene, scene + song, "track", 0, 1, 0.9), .. scene + song < length ? [new Segment(scene + song, length, "video")] : Array.Empty<Segment>()];
        return new VideoSyncResult(
            JsonSerializer.Serialize(new { matched = song > 0, coverage = (double)song / length, videoGainDb = 0.0, segments }, Json), null);
    }

    public void Dispose()
    {
    }
}
