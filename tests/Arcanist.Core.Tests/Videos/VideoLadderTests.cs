using Arcanist.Core.Application.Videos;
using Arcanist.Core.Videos;

namespace Arcanist.Core.Tests.Videos;

public sealed class VideoLadderTests
{
    private static readonly IReadOnlySet<string> Encoders = new HashSet<string> { "libx264", "libx265", "aac" };
    private static readonly IReadOnlySet<string> Apple = new HashSet<string> { "h264", "hevc" };

    [Theory]
    [InlineData("av1")]
    [InlineData("vp9")]
    public void A_codec_not_every_player_shows_also_has_its_own_size_encoded(string codec)
    {
        var ladder = VideoLadder.For(1920, 1080, codec, Encoders);

        Assert.Equal(["native", "1080p", "720p", "480p", "360p"], ladder.Select(r => r.Name));
        Assert.Equal("h264", ladder[1].Codec);
        // Not saying what it decodes, a player still gets the file's own picture.
        Assert.Equal("native", VideoLadder.Pick(ladder, null, null)!.Name);
        // Saying it, it gets the best it can show, not a smaller one.
        Assert.Equal("1080p", VideoLadder.Pick(VideoLadder.Playable(ladder, Apple), null, null)!.Name);
    }

    [Fact]
    public void Above_full_hd_the_encoded_version_is_hevc_and_h264_only_players_get_a_lower_one()
    {
        var ladder = VideoLadder.For(3840, 1620, "av1", Encoders);

        Assert.Equal("hevc", VideoLadder.Pick(VideoLadder.Playable(ladder, Apple), null, null)!.Codec);
        var h264 = VideoLadder.Pick(VideoLadder.Playable(ladder, new HashSet<string> { "h264" }), null, null)!;
        Assert.Equal(("1080p", "h264"), (h264.Name, h264.Codec));
    }

    [Fact]
    public void H264_videos_keep_the_versions_they_had() =>
        Assert.Equal(["native", "720p", "480p", "360p"], VideoLadder.For(1920, 1080, "h264", Encoders).Select(r => r.Name));

    [Fact]
    public void Without_an_encoder_there_is_only_the_video_as_it_is() =>
        Assert.Equal(["native"], VideoLadder.For(1920, 1080, "vp9", new HashSet<string>()).Select(r => r.Name));

    [Fact]
    public void Adaptive_streaming_waits_for_a_version_every_player_shows()
    {
        static VideoVersion Version(string name, string codec, bool prepared) => new(name, 1080, 1920, 1, codec, prepared);

        Assert.False(VideoClips.HasPreparedPicture([Version("native", "av1", true), Version("1080p", "h264", false)]));
        Assert.True(VideoClips.HasPreparedPicture([Version("native", "av1", true), Version("1080p", "h264", true)]));
        // Nothing to convert with: what there is.
        Assert.True(VideoClips.HasPreparedPicture([Version("native", "vp9", true)]));
    }

    [Theory]
    [InlineData(null, true, 0)]
    [InlineData("h264,hevc", true, 2)]
    [InlineData("H264", true, 1)]
    [InlineData("h264,theora", false, 0)]
    [InlineData(",", false, 0)]
    public void The_codecs_a_player_names_are_read(string? value, bool valid, int count)
    {
        Assert.Equal(valid, VideoLadder.TryParseCodecs(value, out var codecs));
        Assert.Equal(count, codecs?.Count ?? 0);
    }
}
