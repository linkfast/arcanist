using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Arcanist.Core.Application.Libraries;
using Arcanist.Core.Data;
using Arcanist.Core.Data.Entities;
using Arcanist.Core.Setup;
using Arcanist.Core.Tests.Scanning;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace Arcanist.Core.Tests.Listening;

/// <summary>Smart playlists: tracks found by rules each time they are read, per viewer, with the owner's stars and plays.</summary>
public sealed class SmartPlaylistTests : IAsyncLifetime
{
    private static CancellationToken Cancel => TestContext.Current.CancellationToken;

    private readonly string _root = Directory.CreateTempSubdirectory("arcanist-smart-").FullName;
    private readonly ArcanistFactory _factory = new();
    private HttpClient _owner = null!;
    private HttpClient _friend = null!;
    private readonly Dictionary<string, Guid> _tracks = [];

    public async ValueTask InitializeAsync()
    {
        var shared = Path.Combine(_root, "Shared");
        AudioFixtures.WriteWav(Path.Combine(shared, "alpha.wav"), 1, new FixtureTags("Alpha", "Beyoncé", "Dawn", "Beyoncé", TrackNumber: 1, Year: 2001, Genre: "Pop"));
        AudioFixtures.WriteWav(Path.Combine(shared, "bravo.wav"), 2, new FixtureTags("Bravo", "Band", "Night", "Band", TrackNumber: 1, Year: 1995, Genre: "Rock"));
        AudioFixtures.WriteWav(Path.Combine(shared, "charlie.wav"), 3, new FixtureTags("Charlie", "Band", "Night", "Band", TrackNumber: 2, Year: 1995, Genre: "Rock"));
        // 96 kHz: hi-res.
        var delta = Path.Combine(shared, "delta.wav");
        File.WriteAllBytes(delta, AudioFixtures.Wav(AudioFixtures.Noise(4, 0.25, 96000), 96000));
        AudioFixtures.Tag(delta, new FixtureTags("Delta", "Other", "Late", "Other", TrackNumber: 1, Year: 2020, Genre: "Jazz"));
        AudioFixtures.WriteWav(Path.Combine(_root, "Private", "secret.wav"), 9, new FixtureTags("Secret", "Band", "Hidden", "Band", TrackNumber: 1, Year: 1995, Genre: "Rock"));

        await _factory.CompleteSetupAsync(
            new SetupLibrary("Shared", [shared]),
            new SetupLibrary("Private", [Path.Combine(_root, "Private")], VisibleToAll: false));
        _owner = await _factory.CreateAuthenticatedClientAsync();
        await _factory.WaitForScansAsync(_owner);
        await _factory.CreateUserAsync("friend");
        _friend = await _factory.CreateAuthenticatedClientAsync("friend");

        var page = await _owner.GetFromJsonAsync<JsonElement>("/rest/v1/tracks", ArcanistFactory.Json, Cancel);
        foreach (var track in page.GetProperty("items").EnumerateArray())
            _tracks[track.GetProperty("title").GetString()!] = track.GetProperty("id").GetGuid();
    }

    private static object Rule(string field, string op, string? value = null, string? value2 = null) => new { field, @operator = op, value, value2 };

    private async Task<JsonElement> CreateAsync(HttpClient client, object smart, bool isPublic = false, string name = "Smart")
    {
        var response = await client.PostAsJsonAsync("/rest/v1/playlists", new { name, isPublic, smart }, ArcanistFactory.Json, Cancel);
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<JsonElement>(ArcanistFactory.Json, Cancel);
    }

    private async Task<List<string>> TitlesAsync(HttpClient client, JsonElement playlist) =>
        (await client.GetFromJsonAsync<JsonElement>($"/rest/v1/playlists/{playlist.GetProperty("id").GetString()}/entries", ArcanistFactory.Json, Cancel))
        .GetProperty("items").EnumerateArray().Select(e => e.GetProperty("track").GetProperty("title").GetString()!).ToList();

    private async Task<List<string>> FindAsync(params object[] rules) =>
        await TitlesAsync(_owner, await CreateAsync(_owner, new { rules, order = "TITLE" }));

    [Fact]
    public async Task Rules_find_the_tracks_ignoring_case_accents_and_rules_that_cannot_be_read()
    {
        Assert.Equal(["Alpha"], await FindAsync(Rule("ARTIST", "CONTAINS", "beyonce")));
        Assert.Equal(["Bravo", "Charlie", "Secret"], await FindAsync(Rule("ALBUM", "IS_NOT", "dawn"), Rule("ARTIST", "IS", "BAND")));
        Assert.Equal(["Charlie"], await FindAsync(Rule("TITLE", "STARTS_WITH", "ch"), Rule("YEAR", "GREATER_THAN", "not a number"), Rule("STARRED", "CONTAINS", "x")));
        Assert.Equal(["Alpha", "Delta"], await FindAsync(Rule("GENRE", "NOT_CONTAINS", "rock")));
        Assert.Equal(["Bravo", "Charlie", "Secret"], await FindAsync(Rule("YEAR", "BETWEEN", "2000", "1990")));
        Assert.Equal(["Alpha"], await FindAsync(Rule("YEAR", "IS", "2001")));
        Assert.Equal(["Delta"], await FindAsync(Rule("QUALITY", "AT_LEAST", "HI_RES")));
        Assert.Equal(["Alpha", "Bravo", "Charlie", "Secret"], await FindAsync(Rule("QUALITY", "IS", "lossless")));
        Assert.Empty(await FindAsync(Rule("QUALITY", "IS", "STANDARD")));
        Assert.Equal(5, (await FindAsync(Rule("FORMAT", "IS", "WAV"))).Count);
        Assert.Empty(await FindAsync(Rule("FORMAT", "IS", "flac")));
        // Minutes, with a comma: the fixtures last a quarter of a second.
        Assert.Equal(5, (await FindAsync(Rule("DURATION", "LESS_THAN", "0,1"))).Count);
        Assert.Empty(await FindAsync(Rule("DURATION", "GREATER_THAN", "0.1")));
        Assert.Equal(5, (await FindAsync(Rule("DATE_ADDED", "IN_LAST", "1"))).Count);
        // No rules: everything the viewer can play.
        Assert.Equal(5, (await FindAsync()).Count);

        // Any of the rules, ordered and cut to the limit.
        var any = await CreateAsync(_owner, new { match = "ANY", rules = new[] { Rule("GENRE", "IS", "jazz"), Rule("YEAR", "LESS_THAN", "2000") }, order = "NEWEST", limit = 2 });
        // 2020 first; then 1995 by artist and album ("Hidden" before "Night").
        Assert.Equal(["Delta", "Secret"], await TitlesAsync(_owner, any));
        Assert.Equal(("SMART", 2), (any.GetProperty("type").GetString(), any.GetProperty("trackCount").GetInt32()));

        var invalid = await _owner.PostAsJsonAsync("/rest/v1/playlists", new { name = "Bad", isPublic = false, smart = new { rules = Array.Empty<object>(), limit = 0 } },
            ArcanistFactory.Json, Cancel);
        Assert.Equal(HttpStatusCode.BadRequest, invalid.StatusCode);
    }

    [Fact]
    public async Task Stars_and_plays_are_the_owners_and_the_libraries_the_viewers()
    {
        await _owner.PutAsJsonAsync($"/rest/v1/tracks/{_tracks["Alpha"]}/star", new { starred = true }, ArcanistFactory.Json, Cancel);
        await _owner.PutAsJsonAsync($"/rest/v1/tracks/{_tracks["Secret"]}/star", new { starred = true }, ArcanistFactory.Json, Cancel);
        await _friend.PutAsJsonAsync($"/rest/v1/tracks/{_tracks["Bravo"]}/star", new { starred = true }, ArcanistFactory.Json, Cancel);

        var starred = await CreateAsync(_owner, new { rules = new[] { Rule("STARRED", "IS_TRUE") }, order = "TITLE" }, isPublic: true);
        Assert.Equal(["Alpha", "Secret"], await TitlesAsync(_owner, starred));
        // The friend sees the owner's stars, of the libraries the friend can play.
        Assert.Equal(["Alpha"], await TitlesAsync(_friend, starred));
        var seen = await _friend.GetFromJsonAsync<JsonElement>($"/rest/v1/playlists/{starred.GetProperty("id").GetString()}", ArcanistFactory.Json, Cancel);
        Assert.Equal(("VIEWER", 1), (seen.GetProperty("role").GetString(), seen.GetProperty("trackCount").GetInt32()));

        // The owner's plays: Bravo five times two days ago, Charlie once forty days ago.
        await using (var db = _factory.Services.GetRequiredService<IArcanistDbContextFactory>().CreateDbContext())
        {
            var owner = await db.Users.Where(u => u.UserName == ArcanistFactory.AdminUserName).Select(u => u.Id).SingleAsync(Cancel);
            db.TrackPlayStats.AddRange(
                new TrackPlayStats { UserId = owner, TrackId = _tracks["Bravo"], PlayCount = 5, LastPlayedAt = DateTime.UtcNow.AddDays(-2) },
                new TrackPlayStats { UserId = owner, TrackId = _tracks["Charlie"], PlayCount = 1, LastPlayedAt = DateTime.UtcNow.AddDays(-40) });
            await db.SaveChangesAsync(Cancel);
        }

        Assert.Equal(["Bravo"], await FindAsync(Rule("PLAYS", "GREATER_THAN", "2")));
        Assert.Equal(["Alpha", "Delta", "Secret"], await FindAsync(Rule("PLAYS", "IS", "0")));
        Assert.Equal(["Bravo"], await FindAsync(Rule("LAST_PLAYED", "IN_LAST", "7")));
        // Never played is never in the last days.
        Assert.Equal(["Alpha", "Charlie", "Delta", "Secret"], await FindAsync(Rule("LAST_PLAYED", "NOT_IN_LAST", "7")));
        var mostPlayed = await CreateAsync(_owner, new { rules = Array.Empty<object>(), order = "MOST_PLAYED", limit = 2 });
        Assert.Equal(["Bravo", "Charlie"], await TitlesAsync(_owner, mostPlayed));
        var recent = await CreateAsync(_owner, new { rules = Array.Empty<object>(), order = "RECENTLY_PLAYED", limit = 2 });
        Assert.Equal(["Bravo", "Charlie"], await TitlesAsync(_owner, recent));

        // A random order is the same from one read to the next.
        var random = await CreateAsync(_owner, new { rules = Array.Empty<object>(), order = "RANDOM" });
        Assert.Equal(await TitlesAsync(_owner, random), await TitlesAsync(_owner, random));
        Assert.Equal(5, (await TitlesAsync(_owner, random)).Count);
    }

    [Fact]
    public async Task Smart_playlists_round_trip_over_graphql_and_refuse_entries_by_hand()
    {
        const string fields = "id type trackCount smart { match rules { field operator value value2 } limit order }";
        var created = await _owner.GraphQLAsync($"mutation($input: CreatePlaylistInput!) {{ createPlaylist(input: $input) {{ {fields} }} }}",
            new { input = new { name = "Band", isPublic = false, smart = new { rules = new[] { Rule("ARTIST", "IS", "band") }, order = "TITLE" } } });
        var playlist = created.GetProperty("data").GetProperty("createPlaylist");
        var id = playlist.GetProperty("id").GetString()!;
        Assert.Equal(("SMART", 3), (playlist.GetProperty("type").GetString(), playlist.GetProperty("trackCount").GetInt32()));
        var smart = playlist.GetProperty("smart");
        Assert.Equal(("ALL", "TITLE", JsonValueKind.Null), (smart.GetProperty("match").GetString(), smart.GetProperty("order").GetString(), smart.GetProperty("limit").ValueKind));
        var rule = smart.GetProperty("rules")[0];
        Assert.Equal(("ARTIST", "IS", "band"), (rule.GetProperty("field").GetString(), rule.GetProperty("operator").GetString(), rule.GetProperty("value").GetString()));

        // Pages follow the positions, as in other playlists.
        var first = await _owner.GraphQLAsync("query($id: ID!) { playlistEntries(playlistId: $id, first: 2) { items { id position track { title } } nextCursor totalCount } }", new { id });
        var page = first.GetProperty("data").GetProperty("playlistEntries");
        Assert.Equal(3, page.GetProperty("totalCount").GetInt32());
        Assert.Equal(["Bravo", "Charlie"], page.GetProperty("items").EnumerateArray().Select(e => e.GetProperty("track").GetProperty("title").GetString()));
        var rest = await _owner.GraphQLAsync("query($id: ID!, $after: String) { playlistEntries(playlistId: $id, first: 2, after: $after) { items { position track { title } } nextCursor } }",
            new { id, after = page.GetProperty("nextCursor").GetString() });
        var last = rest.GetProperty("data").GetProperty("playlistEntries");
        Assert.Equal((2, "Secret"), (last.GetProperty("items")[0].GetProperty("position").GetInt32(), last.GetProperty("items")[0].GetProperty("track").GetProperty("title").GetString()));
        Assert.Equal(JsonValueKind.Null, last.GetProperty("nextCursor").ValueKind);

        // Entries come from the rules only.
        var add = await _owner.GraphQLAsync("mutation($id: ID!, $input: AddPlaylistTracksInput!) { addPlaylistTracks(playlistId: $id, input: $input) { id } }",
            new { id, input = new { trackIds = new[] { _tracks["Alpha"] } } });
        Assert.Equal("validation_failed", add.ErrorCode());
        Assert.Contains("playlist_is_smart", add.GetRawText());
        var entryId = page.GetProperty("items")[0].GetProperty("id").GetString();
        foreach (var (path, body) in new (string, object)[]
                 {
                     ("entries", new { trackIds = new[] { _tracks["Alpha"] } }),
                     ("entries/remove", new { entryIds = new[] { entryId } }),
                     ("entries/move", new { entryIds = new[] { entryId }, position = 1 }),
                 })
        {
            var response = await _owner.PostAsJsonAsync($"/rest/v1/playlists/{id}/{path}", body, ArcanistFactory.Json, Cancel);
            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
            Assert.Contains("playlist_is_smart", await response.Content.ReadAsStringAsync(Cancel));
        }
        Assert.Equal(HttpStatusCode.Conflict, (await _owner.PostAsync($"/rest/v1/playlists/{id}/link", null, Cancel)).StatusCode);
        var withTracks = await _owner.PostAsJsonAsync("/rest/v1/playlists",
            new { name = "Both", isPublic = false, trackIds = new[] { _tracks["Alpha"] }, smart = new { rules = Array.Empty<object>() } }, ArcanistFactory.Json, Cancel);
        Assert.Equal(HttpStatusCode.BadRequest, withTracks.StatusCode);

        // New rules through updatePlaylist (REST here); a normal playlist takes none.
        var updated = await (await _owner.PutAsJsonAsync($"/rest/v1/playlists/{id}",
                new { name = "Rock", isPublic = false, smart = new { rules = new[] { Rule("GENRE", "IS", "Rock") }, limit = 1, order = "TITLE" } }, ArcanistFactory.Json, Cancel))
            .Content.ReadFromJsonAsync<JsonElement>(ArcanistFactory.Json, Cancel);
        Assert.Equal(("Rock", 1, 1), (updated.GetProperty("name").GetString(), updated.GetProperty("trackCount").GetInt32(), updated.GetProperty("smart").GetProperty("limit").GetInt32()));
        Assert.Equal(["Bravo"], await TitlesAsync(_owner, updated));
        var renamed = await (await _owner.PutAsJsonAsync($"/rest/v1/playlists/{id}", new { name = "Rock songs", isPublic = true }, ArcanistFactory.Json, Cancel))
            .Content.ReadFromJsonAsync<JsonElement>(ArcanistFactory.Json, Cancel);
        Assert.Equal("GENRE", renamed.GetProperty("smart").GetProperty("rules")[0].GetProperty("field").GetString());

        var normal = await (await _owner.PostAsJsonAsync("/rest/v1/playlists", new { name = "Plain", isPublic = false }, ArcanistFactory.Json, Cancel))
            .Content.ReadFromJsonAsync<JsonElement>(ArcanistFactory.Json, Cancel);
        Assert.Equal(JsonValueKind.Null, normal.GetProperty("smart").ValueKind);
        Assert.Equal(HttpStatusCode.BadRequest, (await _owner.PutAsJsonAsync($"/rest/v1/playlists/{normal.GetProperty("id").GetString()}",
            new { name = "Plain", isPublic = false, smart = new { rules = Array.Empty<object>() } }, ArcanistFactory.Json, Cancel)).StatusCode);

        // A copy keeps the rules: the friend's copy finds the friend's tracks.
        var copy = await (await _friend.PostAsJsonAsync($"/rest/v1/playlists/{id}/copy", new { name = "Mine" }, ArcanistFactory.Json, Cancel))
            .Content.ReadFromJsonAsync<JsonElement>(ArcanistFactory.Json, Cancel);
        Assert.Equal(("SMART", "OWNER"), (copy.GetProperty("type").GetString(), copy.GetProperty("role").GetString()));
        Assert.Equal(["Bravo"], await TitlesAsync(_friend, copy));

        // Exports (and backups and migrations, in the same format) carry the rules, not entries.
        var export = await _owner.GetFromJsonAsync<JsonElement>("/rest/v1/me/export/data", ArcanistFactory.Json, Cancel);
        var exported = export.GetProperty("userData").GetProperty("users").EnumerateArray().SelectMany(u => u.GetProperty("playlists").EnumerateArray())
            .Single(p => p.GetProperty("name").GetString() == "Rock songs");
        Assert.Empty(exported.GetProperty("entries").EnumerateArray());
        Assert.Equal(("GENRE", "TITLE"), (exported.GetProperty("smart").GetProperty("rules")[0].GetProperty("field").GetString(),
            exported.GetProperty("smart").GetProperty("order").GetString()));

        var info = await _owner.GetFromJsonAsync<JsonElement>("/rest/v1/server-info", ArcanistFactory.Json, Cancel);
        Assert.Contains("SMART_PLAYLISTS", info.GetProperty("features").EnumerateArray().Select(f => f.GetString()));
    }

    public async ValueTask DisposeAsync()
    {
        await _factory.DisposeAsync();
        Directory.Delete(_root, recursive: true);
    }
}
