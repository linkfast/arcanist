using Arcanist.Core.Cloud;

namespace Arcanist.Core.Tests.ServerAudio;

public sealed class WaveRelayTests
{
    private const string Api = "https://cloud.test/graphql/";

    [Theory]
    [InlineData("https://wave.test", "https://wave.test/graphql", "wss://wave.test/graphql")]
    [InlineData("https://wave.test/", "https://wave.test/graphql", "wss://wave.test/graphql")]
    [InlineData("https://wave.test:8443/relay", "https://wave.test:8443/relay/graphql", "wss://wave.test:8443/relay/graphql")]
    [InlineData("http://127.0.0.1:5000", "http://127.0.0.1:5000/graphql", "ws://127.0.0.1:5000/graphql")]
    public void Its_graphql_endpoint_takes_both(string url, string api, string events)
    {
        var relay = WaveRelay.From(url, Api);
        Assert.NotNull(relay);
        Assert.Equal(api, relay.Api!.AbsoluteUri);
        Assert.Equal(events, relay.Events.AbsoluteUri);
    }

    [Theory]
    [InlineData("http://wave.test")]
    [InlineData("ftp://wave.test")]
    [InlineData("wave.test")]
    [InlineData("https://user:secret@wave.test")]
    [InlineData("https://wave.test/?token=1")]
    public void The_account_s_token_does_not_go_just_anywhere(string url) => Assert.Null(WaveRelay.From(url, Api));

    [Fact]
    public void An_API_without_https_may_name_a_relay_without_it() =>
        Assert.Equal("ws://192.168.1.20:5001/graphql",
            WaveRelay.From("http://192.168.1.20:5001", "http://192.168.1.20:5000/graphql")!.Events.AbsoluteUri);
}
