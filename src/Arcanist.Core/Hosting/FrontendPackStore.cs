using System.Collections.Concurrent;
using System.Security.Cryptography;
using System.Text.Json;
using System.Text.Json.Nodes;
using Arcanist.Core.Application;
using Arcanist.Core.Application.Frontends;
using Arcanist.Core.Packages;

namespace Arcanist.Core.Hosting;

/// <summary>
/// A set of files a web player can use but does not carry in its package (too large, say), declared in its manifest.
/// An administrator may keep a copy on the server, which then serves it to the player at <c>_packs/&lt;id&gt;/</c>.
/// Part of the frontend packaging contract.
/// </summary>
/// <param name="Id">Lowercase letters, digits and dashes.</param>
/// <param name="Url">
/// The pack's index, a JSON document with a <c>files</c> (or <c>models</c>) array of <c>{ file, size, sha256, license }</c>;
/// each <c>file</c> is relative to it.
/// </param>
/// <param name="Licenses">
/// When present, only the files whose <c>license</c> starts with one of these identifiers (its first word) are kept.
/// </param>
public sealed record FrontendPack(string Id, string Name, string Url, string? Description = null, IReadOnlyList<string>? Licenses = null);

/// <summary>
/// The packs the server keeps, in <c>&lt;data&gt;/frontend-packs/&lt;player&gt;/&lt;pack&gt;</c>: they survive updates of the player.
/// A pack is kept once all its files are there and verified, which is when its index is written; until then (and while
/// an update downloads, with the previous copy still served) nothing new is offered. A download interrupted by a restart
/// is started again by the administrator and keeps the files it already verified.
/// </summary>
public sealed class FrontendPackStore(
    ArcanistPaths paths,
    IHttpClientFactory clients,
    IHostApplicationLifetime lifetime,
    ILogger<FrontendPackStore> logger)
{
    /// <summary>The folder of a player's URL space where its packs are served.</summary>
    public const string ServedPrefix = "_packs/";

    private const int MaxIndexBytes = 8 * 1024 * 1024;
    private const int MaxFiles = 5_000;
    private const long MaxPackBytes = 2L * 1024 * 1024 * 1024;

    private sealed class Download
    {
        public required CancellationTokenSource Cancel { get; init; }
        public Task Task = Task.CompletedTask;
        public int Files, TotalFiles;
        public long Bytes, TotalBytes;
    }

    private sealed record Entry(string File, long Size, string Sha256);

    private readonly ConcurrentDictionary<(string Frontend, string Pack), Download> _running = new();
    private readonly ConcurrentDictionary<(string Frontend, string Pack), string> _failures = new();
    private readonly Lock _gate = new();

    private string Folder(string frontendId, string packId) => Path.Combine(paths.FrontendPacks, frontendId, packId);

    /// <summary>The index keeps the name it has at its source, so a player reads both copies the same way.</summary>
    private static string IndexName(FrontendPack pack)
    {
        var name = Uri.TryCreate(pack.Url, UriKind.Absolute, out var uri) ? Path.GetFileName(uri.AbsolutePath) : "";
        return name.EndsWith(".json", StringComparison.OrdinalIgnoreCase) && IsSafeSegment(name) ? name : "index.json";
    }

    private static bool IsSafeSegment(string segment) =>
        segment.Length is > 0 and <= 200 && segment[0] != '.'
        && segment.All(c => char.IsAsciiLetterOrDigit(c) || c is '-' or '_' or '.');

    private static bool IsSafeFile(string file) => file.Length <= 400 && file.Split('/').All(IsSafeSegment);

    public FrontendPackStatus Status(string frontendId, FrontendPack pack)
    {
        var key = (frontendId, pack.Id);
        var stored = ReadStored(frontendId, pack);
        var failure = _failures.GetValueOrDefault(key);
        if (_running.TryGetValue(key, out var run))
        {
            return Model(pack, FrontendPackState.Downloading, Volatile.Read(ref run.Files), run.TotalFiles, Interlocked.Read(ref run.Bytes), run.TotalBytes, null);
        }

        if (stored is { } files)
        {
            var bytes = files.Sum(f => f.Size);
            return Model(pack, FrontendPackState.Stored, files.Count, files.Count, bytes, bytes, failure);
        }

        return Model(pack, failure is null ? FrontendPackState.NotStored : FrontendPackState.Failed, 0, 0, 0, 0, failure);
    }

    private static FrontendPackStatus Model(FrontendPack pack, FrontendPackState state, int files, int totalFiles, long bytes, long totalBytes, string? error) =>
        new(pack.Id, pack.Name, pack.Description, pack.Url, state, files, totalFiles, bytes, totalBytes, error);

    private List<Entry>? ReadStored(string frontendId, FrontendPack pack)
    {
        var index = Path.Combine(Folder(frontendId, pack.Id), IndexName(pack));
        try
        {
            return File.Exists(index) && JsonNode.Parse(File.ReadAllText(index)) is JsonObject root
                ? Entries(root, pack.Licenses).Select(e => e.Entry).ToList()
                : null;
        }
        catch (Exception e) when (e is JsonException or IOException or UnauthorizedAccessException)
        {
            return null;
        }
    }

    /// <summary>The file of a kept pack to send for <paramref name="relative"/> (under its folder), or null.</summary>
    public string? Find(string frontendId, FrontendPack pack, string relative)
    {
        var folder = Folder(frontendId, pack.Id);
        if (!IsSafeFile(relative) || !File.Exists(Path.Combine(folder, IndexName(pack))))
            return null;
        var file = Path.Combine(folder, relative);
        return File.Exists(file) ? file : null;
    }

    /// <summary>Starts downloading the pack (or what changed of it). Does nothing if it is downloading already.</summary>
    public void Start(string frontendId, FrontendPack pack)
    {
        var key = (frontendId, pack.Id);
        lock (_gate)
        {
            if (_running.ContainsKey(key))
                return;
            var run = new Download { Cancel = CancellationTokenSource.CreateLinkedTokenSource(lifetime.ApplicationStopping) };
            _failures.TryRemove(key, out _);
            _running[key] = run;
            run.Task = Task.Run(() => RunAsync(key, pack, run));
        }
    }

    /// <summary>Stops its download and deletes what is kept.</summary>
    public async Task RemoveAsync(string frontendId, string packId)
    {
        await StopAsync((frontendId, packId));
        _failures.TryRemove((frontendId, packId), out _);
        var folder = Folder(frontendId, packId);
        if (Directory.Exists(folder))
            Directory.Delete(folder, recursive: true);
    }

    /// <summary>Everything kept for a player that is being uninstalled.</summary>
    public async Task RemoveAllAsync(string frontendId)
    {
        foreach (var key in _running.Keys.Where(k => k.Frontend == frontendId).ToList())
            await StopAsync(key);
        var folder = Path.Combine(paths.FrontendPacks, frontendId);
        if (Directory.Exists(folder))
            Directory.Delete(folder, recursive: true);
    }

    private async Task StopAsync((string, string) key)
    {
        Download? run;
        lock (_gate)
        {
            if (!_running.TryGetValue(key, out run))
                return;
        }

        await run.Cancel.CancelAsync();
        await run.Task;
    }

    private async Task RunAsync((string Frontend, string Pack) key, FrontendPack pack, Download run)
    {
        var token = run.Cancel.Token;
        try
        {
            await DownloadAsync(key.Frontend, pack, run, token);
        }
        catch (OperationCanceledException) when (token.IsCancellationRequested)
        {
            // Removed, uninstalled or the server is stopping.
        }
        catch (ArcanistException e)
        {
            _failures[key] = e.Code;
        }
        catch (Exception e)
        {
            logger.LogWarning(e, "Could not download the pack {Pack} of the web player {Player}", key.Pack, key.Frontend);
            _failures[key] = ErrorCodes.DownloadFailed;
        }
        finally
        {
            _running.TryRemove(key, out _);
        }
    }

    private async Task DownloadAsync(string frontendId, FrontendPack pack, Download run, CancellationToken token)
    {
        var source = new Uri(pack.Url);
        var http = clients.CreateClient(FrontendService.HttpClientName);

        var root = await ReadIndexAsync(http, source, token);
        var entries = Entries(root, pack.Licenses);
        if (entries.Count is 0 or > MaxFiles)
            throw new ArcanistException.Conflict(ErrorCodes.ManifestInvalid);
        var total = entries.Sum(e => e.Entry.Size);
        if (total > MaxPackBytes)
            throw new ArcanistException.Conflict(ErrorCodes.PackageTooLarge);
        run.TotalFiles = entries.Count;
        run.TotalBytes = total;

        var folder = Folder(frontendId, pack.Id);
        Directory.CreateDirectory(folder);
        foreach (var (entry, _) in entries)
        {
            token.ThrowIfCancellationRequested();
            var target = Path.Combine(folder, entry.File);
            if (!await MatchesAsync(target, entry, token))
                await FetchAsync(http, new Uri(source, entry.File), target, entry, token);
            Interlocked.Add(ref run.Bytes, entry.Size);
            Interlocked.Increment(ref run.Files);
        }

        // The index lists only what is here: the source's, without the files its licenses left out.
        var array = root["files"] is JsonArray ? "files" : "models";
        var kept = new JsonArray([.. entries.Select(e => e.Node.DeepClone())]);
        root[array] = kept;
        var index = Path.Combine(folder, IndexName(pack));
        var temporary = Path.Combine(folder, ".index.part");
        await File.WriteAllTextAsync(temporary, root.ToJsonString(), token);
        File.Move(temporary, index, overwrite: true);

        var wanted = entries.Select(e => Path.GetFullPath(Path.Combine(folder, e.Entry.File))).ToHashSet(StringComparer.Ordinal);
        wanted.Add(Path.GetFullPath(index));
        foreach (var file in Directory.EnumerateFiles(folder, "*", SearchOption.AllDirectories))
        {
            if (!wanted.Contains(Path.GetFullPath(file)))
                File.Delete(file);
        }
    }

    private static async Task<JsonObject> ReadIndexAsync(HttpClient http, Uri source, CancellationToken token)
    {
        using var response = await http.GetAsync(source, HttpCompletionOption.ResponseHeadersRead, token);
        response.EnsureSuccessStatusCode();
        var buffer = new MemoryStream();
        await CopyBoundedAsync(await response.Content.ReadAsStreamAsync(token), buffer, MaxIndexBytes, token);
        try
        {
            return JsonNode.Parse(buffer.ToArray()) as JsonObject ?? throw new ArcanistException.Conflict(ErrorCodes.ManifestInvalid);
        }
        catch (JsonException)
        {
            throw new ArcanistException.Conflict(ErrorCodes.ManifestInvalid);
        }
    }

    /// <summary>The well formed entries of an index that its licenses allow, once per file.</summary>
    private static List<(Entry Entry, JsonNode Node)> Entries(JsonObject root, IReadOnlyList<string>? licenses)
    {
        var list = (root["files"] ?? root["models"]) as JsonArray;
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var entries = new List<(Entry, JsonNode)>();
        foreach (var node in list ?? [])
        {
            if (node is not JsonObject item
                || Text(item, "file") is not { } file || !IsSafeFile(file)
                || Text(item, "sha256") is not { Length: 64 } sha256
                || item["size"] is not JsonValue sizeValue || !sizeValue.TryGetValue<long>(out var size) || size <= 0
                || !Allowed(Text(item, "license"), licenses)
                || !seen.Add(file))
                continue;
            entries.Add((new Entry(file, size, sha256), item));
        }

        return entries;
    }

    private static string? Text(JsonObject item, string name) =>
        item[name] is JsonValue value && value.TryGetValue<string>(out var text) ? text : null;

    private static bool Allowed(string? license, IReadOnlyList<string>? licenses) =>
        licenses is null
        || license?.Split(' ', StringSplitOptions.RemoveEmptyEntries) is [var id, ..] && licenses.Contains(id, StringComparer.OrdinalIgnoreCase);

    private static async Task<bool> MatchesAsync(string path, Entry entry, CancellationToken token)
    {
        if (!File.Exists(path) || new FileInfo(path).Length != entry.Size)
            return false;
        await using var stream = File.OpenRead(path);
        return Convert.ToHexString(await SHA256.HashDataAsync(stream, token)).Equals(entry.Sha256, StringComparison.OrdinalIgnoreCase);
    }

    private static async Task FetchAsync(HttpClient http, Uri from, string target, Entry entry, CancellationToken token)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(target)!);
        // Hidden until verified: dot files are never served.
        var temporary = Path.Combine(Path.GetDirectoryName(target)!, "." + Path.GetFileName(target) + ".part");
        try
        {
            using (var response = await http.GetAsync(from, HttpCompletionOption.ResponseHeadersRead, token))
            {
                response.EnsureSuccessStatusCode();
                await using var body = await response.Content.ReadAsStreamAsync(token);
                await using var output = File.Create(temporary);
                await CopyBoundedAsync(body, output, entry.Size, token);
            }

            if (!await MatchesAsync(temporary, entry, token))
                throw new InvalidDataException($"{from} is not the file the index describes");
            File.Move(temporary, target, overwrite: true);
        }
        finally
        {
            if (File.Exists(temporary))
                File.Delete(temporary);
        }
    }

    private static async Task CopyBoundedAsync(Stream from, Stream to, long limit, CancellationToken token)
    {
        var chunk = new byte[81920];
        long copied = 0;
        int read;
        while ((read = await from.ReadAsync(chunk, token)) > 0)
        {
            if ((copied += read) > limit)
                throw new ArcanistException.Conflict(ErrorCodes.PackageTooLarge);
            await to.WriteAsync(chunk.AsMemory(0, read), token);
        }
    }

    /// <summary>The packs a manifest declares correctly (its validation reports the others).</summary>
    public static bool IsValid(FrontendPack? pack) =>
        pack is not null && PackageArchive.IsValidId(pack.Id)
        && !string.IsNullOrWhiteSpace(pack.Name) && pack.Name.Length <= 128
        && Uri.TryCreate(pack.Url, UriKind.Absolute, out var uri) && uri.Scheme is "https" or "http";
}
