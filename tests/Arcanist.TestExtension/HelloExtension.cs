using System.Runtime.Loader;
using Arcanist.Core.Application.Libraries;
using Arcanist.Core.Application.Server;
using Arcanist.Core.Auth;
using Arcanist.Extensibility;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Arcanist.TestExtension;

public sealed record Greeting(string Text);

/// <summary>Greets, reports where it was loaded and, when asked to misbehave, maps a route it may not use.</summary>
public sealed class HelloExtension : IArcanistExtension
{
    public void ConfigureServices(IServiceCollection services, ExtensionContext context)
    {
        services.AddSingleton(new Greeting($"hello from {context.Id}"));
        services.AddKeyedSingleton<IExtensionAdminPage, HelloAdminPage>(context.Id);
        // Syncs music videos when asked to, badly if asked to: see HelloVideoSync.
        if (context.Configuration["VideoSync"] is { Length: > 0 } sync)
            services.AddSingleton<IVideoSyncProvider>(new HelloVideoSync(sync, context.DataDirectory));
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints, ExtensionContext context)
    {
        endpoints.MapGet(context.BasePath + "/hello", (Greeting greeting) => greeting.Text);
        endpoints.MapGet(context.BasePath + "/where", () => AssemblyLoadContext.GetLoadContext(typeof(HelloExtension).Assembly)?.Name ?? "");
        // The server's own services are available, as for built-in extensions.
        endpoints.MapGet(context.BasePath + "/server", (ServerInfoService info) => info.Get().Name);
        endpoints.MapGet(context.BasePath + "/data", () => Directory.Exists(context.DataDirectory) ? "ok" : "missing");
        endpoints.MapGet(context.BasePath + "/package", () =>
            context.PackageDirectory is { } package && File.Exists(Path.Combine(package, "arcanist-extension.json")) ? "ok" : "missing");

        // Puts the body into a library for a user, from background work (no request user), as an extension that
        // fetches files would.
        endpoints.MapPost(context.BasePath + "/import", async (Guid user, Guid library, string name, HttpRequest request,
            UserAccessCache users, IServiceScopeFactory scopes) =>
        {
            var body = new MemoryStream();
            await request.Body.CopyToAsync(body);
            body.Position = 0;
            return await Task.Run(async () =>
            {
                var access = await users.GetUserAsync(user, CancellationToken.None);
                if (access is null)
                    return Results.NotFound();
                await using var scope = scopes.CreateAsyncScope();
                var result = await scope.ServiceProvider.GetRequiredService<UploadService>()
                    .UploadAsync(access, library, name, body, context.Id, CancellationToken.None);
                return Results.Ok(result);
            });
        });

        if (context.Configuration.GetValue<bool>("Misbehave"))
            endpoints.MapGet("/rest/v1/hijacked", () => "hijacked");
    }
}

/// <summary>A settings page: a greeting to edit, a switch, and an action that fails on purpose when asked to.</summary>
public sealed class HelloAdminPage : IExtensionAdminPage
{
    private string _greeting = "hi";
    private bool _loud;

    public Task<AdminPage> GetAsync(AdminPageContext context, CancellationToken cancellationToken) =>
        Task.FromResult(new AdminPage([
            new AdminSection("main", context.Language == "es" ? "Saludo" : "Greeting", Blocks:
            [
                AdminBlock.Field("greeting", "Text", AdminFieldType.Text, _greeting),
                AdminBlock.Field("loud", "Loud", AdminFieldType.Switch, _loud),
                AdminBlock.Status("State", _loud ? "LOUD" : "quiet", _loud ? AdminTone.Warning : AdminTone.Good),
            ], Actions: [new AdminAction("shout", "Shout", AdminActionStyle.Primary), new AdminAction("break", "Break")]),
        ]));

    public Task<AdminPageResult> SaveAsync(AdminPageContext context, IReadOnlyDictionary<string, System.Text.Json.JsonElement> values,
        CancellationToken cancellationToken)
    {
        if (values.TryGetValue("greeting", out var greeting))
        {
            if (string.IsNullOrWhiteSpace(greeting.GetString()))
                return Task.FromResult(AdminPageResult.Failed("Say something", new Dictionary<string, string> { ["greeting"] = "required" }));
            _greeting = greeting.GetString()!;
        }

        if (values.TryGetValue("loud", out var loud))
            _loud = loud.GetBoolean();
        return Task.FromResult(AdminPageResult.Done("Saved"));
    }

    public Task<AdminPageResult> RunAsync(AdminPageContext context, string action, IReadOnlyDictionary<string, System.Text.Json.JsonElement> values,
        CancellationToken cancellationToken) =>
        action == "break" ? throw new InvalidOperationException("broken on purpose") : Task.FromResult(AdminPageResult.Done(_greeting.ToUpperInvariant()));
}

/// <summary>
/// A video sync for the tests, loaded as an installed extension: with <c>hang</c> it never comes back from a video longer
/// than 38 s, with <c>crash</c> it takes its process down with it. It leaves the id of that process in its data folder.
/// </summary>
public sealed class HelloVideoSync(string behavior, string dataDirectory) : IVideoSyncProvider
{
    public int Version => 1;

    public IVideoSyncAligner Create() => new Aligner(behavior, dataDirectory);

    private sealed class Aligner(string behavior, string dataDirectory) : IVideoSyncAligner
    {
        private long _video;
        private int _perSecond = 1;

        public VideoSyncStatus Decode(VideoSyncSide side, Stream stream, string? extension, int? startMs, int? endMs) => VideoSyncStatus.Unsupported;

        public bool Begin(VideoSyncSide side, int sampleRate, int channels)
        {
            _perSecond = sampleRate * channels;
            return true;
        }

        public bool Push(VideoSyncSide side, ReadOnlySpan<float> samples)
        {
            if (side == VideoSyncSide.Video)
                _video += samples.Length;
            return true;
        }

        public VideoSyncResult Finish()
        {
            var length = (int)(_video * 1000 / _perSecond);
            if (length > 38_000)
            {
                File.WriteAllText(Path.Combine(dataDirectory, "sync.pid"), Environment.ProcessId.ToString());
                if (behavior == "crash")
                    Environment.Exit(3);
                Thread.Sleep(Timeout.Infinite);
            }

            return new VideoSyncResult($$"""{"matched":false,"coverage":0,"videoGainDb":0,"segments":[{"videoStartMs":0,"videoEndMs":{{length}},"source":"video"}]}""", null);
        }

        public void Dispose()
        {
        }
    }
}
