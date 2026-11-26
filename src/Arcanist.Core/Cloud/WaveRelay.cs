namespace Arcanist.Core.Cloud;

/// <summary>
/// Where Ultimate Wave is: its GraphQL endpoint (<paramref name="Api"/>, null while Ultimate Cloud's own API hosts it)
/// and where its subscriptions are made (WebSocket).
/// </summary>
internal sealed record WaveRelay(Uri? Api, Uri Events)
{
    /// <summary>
    /// The relay at the address <c>waveRelay</c> gives, whose GraphQL endpoint is <c>/graphql</c> for both. It gets the
    /// account's token, so it must be https, unless Ultimate Cloud's API is not either or the relay is on this machine
    /// (development). Null when the address cannot be used.
    /// </summary>
    public static WaveRelay? From(string url, string? apiUrl)
    {
        if (!Uri.TryCreate(url.Trim(), UriKind.Absolute, out var address)
            || (address.Scheme != Uri.UriSchemeHttps && address.Scheme != Uri.UriSchemeHttp)
            || address.UserInfo.Length > 0 || address.Query.Length > 0 || address.Fragment.Length > 0)
            return null;
        if (address.Scheme == Uri.UriSchemeHttp && !address.IsLoopback
            && apiUrl?.StartsWith("http://", StringComparison.OrdinalIgnoreCase) != true)
            return null;

        var api = new UriBuilder(address) { Path = address.AbsolutePath.TrimEnd('/') + "/graphql" }.Uri;
        // A default port stays the default one under the other scheme.
        var events = new UriBuilder(api)
        {
            Scheme = api.Scheme == Uri.UriSchemeHttps ? Uri.UriSchemeWss : Uri.UriSchemeWs,
            Port = api.IsDefaultPort ? -1 : api.Port,
        };
        return new WaveRelay(api, events.Uri);
    }
}
