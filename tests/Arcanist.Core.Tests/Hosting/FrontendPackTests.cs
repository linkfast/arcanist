using System.IO.Compression;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Arcanist.Core.Application.Frontends;
using Microsoft.Extensions.DependencyInjection;

namespace Arcanist.Core.Tests.Hosting;

/// <summary>Keeping on the server the packs web players declare.</summary>
public sealed class FrontendPackTests : IAsyncLifetime
{
    private static CancellationToken Cancel => TestContext.Current.CancellationToken;

    private const string Source = "https://packs.example/v1/";

    /// <summary>The place the pack is downloaded from.</summary>
    private sealed class PackServer : HttpMessageHandler
    {
        public Dictionary<string, string> Files { get; } = [];
        public List<string> Asked { get; } = [];

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            var url = request.RequestUri!.ToString();
            lock (Asked)
                Asked.Add(url);
            return Task.FromResult(url.StartsWith(Source) && Files.TryGetValue(url[Source.Length..], out var body)
                ? new HttpResponseMessage(HttpStatusCode.OK) { Content = new ByteArrayContent(Encoding.UTF8.GetBytes(body)) }
                : new HttpResponseMessage(HttpStatusCode.NotFound));
        }
    }

    private readonly PackServer _source = new();
    private ArcanistFactory _factory = null!;
    private HttpClient _admin = null!;

    public async ValueTask InitializeAsync()
    {
        _factory = new ArcanistFactory(
            services: services => services.AddHttpClient(FrontendService.HttpClientName).ConfigurePrimaryHttpMessageHandler(() => _source));
        await _factory.CompleteSetupAsync();
        _admin = await _factory.CreateAuthenticatedClientAsync();
    }

    private static object Entry(string file, string content, string license = "CC-BY-4.0 (http://example)") => new
    {
        file,
        size = Encoding.UTF8.GetByteCount(content),
        sha256 = Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(content))),
        license,
    };

    private static byte[] Package(string url = Source + "models.json", string packId = "hd")
    {
        using var buffer = new MemoryStream();
        using (var zip = new ZipArchive(buffer, ZipArchiveMode.Create, leaveOpen: true))
        {
            void Add(string path, string content)
            {
                using var writer = new StreamWriter(zip.CreateEntry(path).Open());
                writer.Write(content);
            }

            Add("arcanist-frontend.json", JsonSerializer.Serialize(new
            {
                id = "my-player", name = "My Player", version = "1.0.0", license = "MIT",
                packs = new[] { new { id = packId, name = "HD", url, licenses = new[] { "CC-BY-4.0" } } },
            }));
            Add("index.html", "<!doctype html><html><head></head><body>player</body></html>");
        }

        return buffer.ToArray();
    }

    private async Task<HttpResponseMessage> UploadAsync(byte[] archive)
    {
        var form = new MultipartFormDataContent { { new ByteArrayContent(archive), "file", "player.zip" } };
        return await _admin.PostAsync("/rest/v1/frontends", form, Cancel);
    }

    private async Task<JsonElement> PackAsync()
    {
        var list = await _admin.GraphQLAsync("{ frontends { id packs { id state files totalFiles bytes error } } }");
        return list.GetProperty("data").GetProperty("frontends").EnumerateArray()
            .Single(f => f.GetProperty("id").GetString() == "my-player").GetProperty("packs")[0].Clone();
    }

    private async Task<JsonElement> WaitForAsync(params string[] states)
    {
        for (var i = 0; i < 200; i++)
        {
            var pack = await PackAsync();
            if (states.Contains(pack.GetProperty("state").GetString()))
                return pack;
            await Task.Delay(50, Cancel);
        }

        throw new TimeoutException("The pack never got there.");
    }

    private Task<HttpResponseMessage> StoreAsync() => _admin.PutAsync("/rest/v1/frontends/my-player/packs/hd", null, Cancel);

    [Fact]
    public async Task A_kept_pack_is_served_to_the_player_without_what_its_licenses_leave_out()
    {
        _source.Files["models.json"] = JsonSerializer.Serialize(new
        {
            version = 1,
            models = new[] { Entry("u4/ship.glb", "SHIP"), Entry("u4/cat.glb", "CAT", "CC-BY-ND-4.0"), Entry("../out.glb", "OUT") },
        });
        _source.Files["u4/ship.glb"] = "SHIP";
        Assert.Equal(HttpStatusCode.OK, (await UploadAsync(Package())).StatusCode);

        var anonymous = _factory.CreateClient();
        Assert.Equal("NOT_STORED", (await PackAsync()).GetProperty("state").GetString());
        Assert.Equal(HttpStatusCode.NotFound, (await anonymous.GetAsync("/players/my-player/_packs/hd/models.json", Cancel)).StatusCode);

        Assert.Equal(HttpStatusCode.OK, (await StoreAsync()).StatusCode);
        var stored = await WaitForAsync("STORED", "FAILED");
        Assert.Equal(("STORED", 1, 4L), (stored.GetProperty("state").GetString(), stored.GetProperty("files").GetInt32(), stored.GetProperty("bytes").GetInt64()));
        Assert.DoesNotContain(_source.Asked, url => url.Contains("cat") || url.Contains("out"));

        var index = await anonymous.GetStringAsync("/players/my-player/_packs/hd/models.json", Cancel);
        Assert.Contains("ship", index);
        Assert.DoesNotContain("cat", index);
        Assert.Equal("SHIP", await anonymous.GetStringAsync("/players/my-player/_packs/hd/u4/ship.glb", Cancel));
        Assert.Equal(HttpStatusCode.NotFound, (await anonymous.GetAsync("/players/my-player/_packs/hd/u4/cat.glb", Cancel)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await anonymous.GetAsync("/players/my-player/_packs/other/models.json", Cancel)).StatusCode);

        // At the root too, when it is the default player.
        Assert.Equal(HttpStatusCode.OK, (await _admin.PutAsync("/rest/v1/frontends/default/my-player", null, Cancel)).StatusCode);
        Assert.Equal("SHIP", await anonymous.GetStringAsync("/_packs/hd/u4/ship.glb", Cancel));

        // An update of the player keeps it.
        Assert.Equal(HttpStatusCode.OK, (await UploadAsync(Package())).StatusCode);
        Assert.Equal("STORED", (await PackAsync()).GetProperty("state").GetString());

        Assert.Equal(HttpStatusCode.OK, (await _admin.DeleteAsync("/rest/v1/frontends/my-player/packs/hd", Cancel)).StatusCode);
        Assert.Equal("NOT_STORED", (await PackAsync()).GetProperty("state").GetString());
        Assert.Equal(HttpStatusCode.NotFound, (await anonymous.GetAsync("/players/my-player/_packs/hd/models.json", Cancel)).StatusCode);
    }

    [Fact]
    public async Task A_file_that_is_not_the_one_described_fails_the_download_and_nothing_is_offered()
    {
        _source.Files["models.json"] = JsonSerializer.Serialize(new { files = new[] { Entry("a.bin", "AAAA") } });
        _source.Files["a.bin"] = "XXXX";
        await UploadAsync(Package());
        await StoreAsync();

        var failed = await WaitForAsync("FAILED", "STORED");
        Assert.Equal(("FAILED", "download_failed"), (failed.GetProperty("state").GetString(), failed.GetProperty("error").GetString()));
        Assert.Equal(HttpStatusCode.NotFound, (await _admin.GetAsync("/players/my-player/_packs/hd/models.json", Cancel)).StatusCode);

        // Asked again once the source is right.
        _source.Files["a.bin"] = "AAAA";
        await StoreAsync();
        Assert.Equal("STORED", (await WaitForAsync("STORED", "FAILED")).GetProperty("state").GetString());
    }

    [Fact]
    public async Task Only_administrators_keep_packs_and_the_manifest_must_declare_them_well()
    {
        Assert.Equal(HttpStatusCode.BadRequest, (await UploadAsync(Package(url: "file:///etc/passwd"))).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await UploadAsync(Package(packId: "../up"))).StatusCode);
        await UploadAsync(Package());
        Assert.Equal(HttpStatusCode.Unauthorized, (await _factory.CreateClient().PutAsync("/rest/v1/frontends/my-player/packs/hd", null, Cancel)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await _admin.PutAsync("/rest/v1/frontends/my-player/packs/nope", null, Cancel)).StatusCode);
    }

    public async ValueTask DisposeAsync() => await _factory.DisposeAsync();
}
