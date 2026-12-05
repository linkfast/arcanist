using Arcanist.Core.Hosting;
using Arcanist.Core.Packages;

namespace Arcanist.Core.Application.Frontends;

/// <summary>An installed web player. Part of the API contract.</summary>
/// <param name="BuiltIn">Bundled with the server; it cannot be uninstalled.</param>
/// <param name="IsDefault">Served at <c>/</c>.</param>
/// <param name="Path">Where it is always available: <c>/players/&lt;id&gt;/</c>.</param>
public sealed record Frontend(
    string Id,
    string Name,
    string Version,
    string? Description,
    string? Author,
    string? License,
    string? Homepage,
    int MinApiVersion,
    bool BuiltIn,
    bool IsDefault,
    string Path,
    DateTime InstalledAt,
    bool OpenSource = true,
    bool Blocked = false,
    IReadOnlyList<FrontendPackStatus>? Packs = null);

/// <summary>Part of the API contract.</summary>
public enum FrontendPackState
{
    NotStored,
    Downloading,
    Stored,
    Failed,
}

/// <summary>A pack a web player declares and what the server keeps of it. Part of the API contract.</summary>
/// <param name="Url">Where it is downloaded from.</param>
/// <param name="Files">Files kept (or downloaded so far); <paramref name="TotalFiles"/> of them in all.</param>
/// <param name="Error">Why the last download failed; a previous copy may still be kept.</param>
public sealed record FrontendPackStatus(
    string Id,
    string Name,
    string? Description,
    string Url,
    FrontendPackState State,
    int Files,
    int TotalFiles,
    long Bytes,
    long TotalBytes,
    string? Error);

/// <summary>A web player a user can open. Part of the API contract.</summary>
/// <param name="Url">Where it opens (relative to the server).</param>
/// <param name="IsDefault">Served at <c>/</c>.</param>
/// <param name="Features">What it declares it does (<c>shared-links</c>, <c>jukebox-jam-host</c>…).</param>
public sealed record AvailablePlayer(string Id, string Name, string Version, string? Description, string Url, bool IsDefault, IReadOnlyList<string> Features);

/// <summary>
/// Installing and choosing web players. Administrators only, and changes need a recent authentication: a frontend
/// runs on the same origin as the admin panel, with the signed-in user's session.
/// </summary>
public sealed class FrontendService(AccessGuard guard, FrontendCatalog catalog, IHttpClientFactory clients, FrontendPackStore packs)
{
    public const string HttpClientName = "packages";

    public async Task<IReadOnlyList<Frontend>> ListAsync(CancellationToken cancellationToken)
    {
        guard.Admin();
        var current = await catalog.DefaultAsync(cancellationToken);
        return catalog.List().Select(f => ToModel(f, current) with
        {
            OpenSource = Hosting.OpenSource.IsOpenLicense(f.Manifest.License), Blocked = !catalog.IsUsable(f),
        }).ToList();
    }

    /// <summary>The players any user can open (to switch from one to another), the default one first.</summary>
    public async Task<IReadOnlyList<AvailablePlayer>> AvailableAsync(CancellationToken cancellationToken)
    {
        guard.Authenticated();
        var current = await catalog.DefaultAsync(cancellationToken);
        return catalog.List().Where(catalog.IsUsable)
            .OrderByDescending(f => f.Manifest.Id == current?.Manifest.Id).ThenBy(f => f.Manifest.Name, StringComparer.CurrentCultureIgnoreCase)
            .Select(f => new AvailablePlayer(f.Manifest.Id, f.Manifest.Name, f.Manifest.Version, f.Manifest.Description, $"/players/{f.Manifest.Id}/",
                f.Manifest.Id == current?.Manifest.Id, f.Manifest.Features ?? []))
            .ToList();
    }

    public async Task<Frontend> InstallAsync(Stream archive, CancellationToken cancellationToken)
    {
        RequireSensitive();
        var frontend = await catalog.InstallAsync(archive, cancellationToken);
        return ToModel(frontend, await catalog.DefaultAsync(cancellationToken));
    }

    /// <summary>Downloads a frontend's .zip (e.g. from a GitHub release) and installs it.</summary>
    public async Task<Frontend> InstallFromUrlAsync(string url, CancellationToken cancellationToken)
    {
        RequireSensitive();
        await using var archive = await PackageArchive.DownloadAsync(clients.CreateClient(HttpClientName), url, cancellationToken);
        return await InstallAsync(archive, cancellationToken);
    }

    public async Task<Frontend> SetDefaultAsync(string id, CancellationToken cancellationToken)
    {
        RequireSensitive();
        await catalog.SetDefaultAsync(id, cancellationToken);
        return ToModel(catalog.Find(id)!, await catalog.DefaultAsync(cancellationToken));
    }

    public async Task UninstallAsync(string id, CancellationToken cancellationToken)
    {
        RequireSensitive();
        await catalog.UninstallAsync(id, cancellationToken);
    }

    /// <summary>Starts keeping a copy of a pack the player declares (or brings it up to date).</summary>
    public async Task<Frontend> StorePackAsync(string id, string packId, CancellationToken cancellationToken)
    {
        RequireSensitive();
        var (frontend, pack) = FindPack(id, packId);
        packs.Start(frontend.Manifest.Id, pack);
        return ToModel(frontend, await catalog.DefaultAsync(cancellationToken));
    }

    public async Task<Frontend> RemovePackAsync(string id, string packId, CancellationToken cancellationToken)
    {
        RequireSensitive();
        var (frontend, pack) = FindPack(id, packId);
        await packs.RemoveAsync(frontend.Manifest.Id, pack.Id);
        return ToModel(frontend, await catalog.DefaultAsync(cancellationToken));
    }

    private (InstalledFrontend, FrontendPack) FindPack(string id, string packId) =>
        catalog.Find(id) is { } frontend && frontend.Manifest.Packs?.FirstOrDefault(p => FrontendPackStore.IsValid(p) && p.Id == packId) is { } pack
            ? (frontend, pack)
            : throw new ArcanistException.NotFound();

    private void RequireSensitive()
    {
        guard.Admin();
        guard.RecentAuthentication();
    }

    private Frontend ToModel(InstalledFrontend frontend, InstalledFrontend? current)
    {
        var manifest = frontend.Manifest;
        return new Frontend(
            manifest.Id, manifest.Name, manifest.Version, manifest.Description, manifest.Author, manifest.License, manifest.Homepage,
            manifest.MinApiVersion, frontend.BuiltIn, current?.Manifest.Id == manifest.Id, $"{FrontendHost.PlayersPath}/{manifest.Id}/",
            frontend.InstalledAt,
            Packs: (manifest.Packs ?? []).Where(FrontendPackStore.IsValid).Select(p => packs.Status(manifest.Id, p)).ToList());
    }
}
