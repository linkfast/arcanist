using System.Globalization;
using System.Linq.Expressions;
using System.Reflection;
using System.Text.Json;
using System.Text.Json.Serialization;
using Arcanist.Core.Application.Catalog;
using Arcanist.Core.Auth;
using Arcanist.Core.Data;
using Arcanist.Core.Data.Entities;
using Arcanist.Core.Scanning;
using Microsoft.EntityFrameworkCore;
using PlaylistEntity = Arcanist.Core.Data.Entities.Playlist;
using TrackEntity = Arcanist.Core.Data.Entities.Track;

namespace Arcanist.Core.Application.Playlists;

/// <summary>
/// The rules of smart playlists: checked when they are saved, stored as JSON on the playlist (<see cref="PlaylistEntity.SmartRules"/>)
/// and read back. The rules follow ULTIMATE's smart playlists (Ultimate Desktop's editor), so a playlist made there means
/// the same here.
/// </summary>
internal static class SmartPlaylists
{
    public const int MaxRules = 50;
    public const int MaxValueLength = 500;

    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web)
    {
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
        Converters = { new JsonStringEnumConverter(JsonNamingPolicy.SnakeCaseUpper) },
    };

    /// <summary>The rules of an input, checked (field errors under <c>smart</c>).</summary>
    public static SmartPlaylistRules FromInput(SmartPlaylistRulesInput input, ValidationErrors errors)
    {
        var rules = input.Rules ?? [];
        if (rules.Count > MaxRules)
            errors.Add("smart.rules", ErrorCodes.InvalidFormat);
        for (var i = 0; i < rules.Count; i++)
        {
            if (rules[i] is null)
                errors.Add($"smart.rules[{i}]", ErrorCodes.Required);
            else if (rules[i].Value is { Length: > MaxValueLength } || rules[i].Value2 is { Length: > MaxValueLength })
                errors.Add($"smart.rules[{i}].value", ErrorCodes.InvalidFormat);
        }
        if (input.Limit is <= 0)
            errors.Add("smart.limit", ErrorCodes.InvalidFormat);

        return new SmartPlaylistRules(
            input.Match ?? SmartPlaylistMatch.All,
            rules.Where(r => r is not null).Select(r => new SmartPlaylistRule(r.Field, r.Operator, Clean(r.Value), Clean(r.Value2))).ToList(),
            input.Limit,
            input.Order ?? SmartPlaylistOrder.Artist);
    }

    public static string Serialize(SmartPlaylistRules rules) => JsonSerializer.Serialize(rules, Json);

    /// <summary>The stored rules; none (every track) when they cannot be read.</summary>
    public static SmartPlaylistRules Parse(string? json)
    {
        if (!string.IsNullOrEmpty(json))
        {
            try
            {
                if (JsonSerializer.Deserialize<SmartPlaylistRules>(json, Json) is { } rules)
                    return rules with { Rules = rules.Rules ?? [] };
            }
            catch (JsonException)
            {
            }
        }
        return new SmartPlaylistRules(SmartPlaylistMatch.All, [], null, SmartPlaylistOrder.Artist);
    }

    /// <summary>The input that would save these rules again (to copy a smart playlist).</summary>
    public static SmartPlaylistRulesInput ToInput(SmartPlaylistRules rules) =>
        new(rules.Rules.Select(r => new SmartPlaylistRuleInput(r.Field, r.Operator, r.Value, r.Value2)).ToList(), rules.Match, rules.Limit, rules.Order);

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    // ── Reading rules ────────────────────────────────────────────────────────

    internal enum Kind { Text, Number, Date, Flag, Quality }

    internal static Kind KindOf(SmartPlaylistField field) => field switch
    {
        SmartPlaylistField.Year or SmartPlaylistField.Plays or SmartPlaylistField.Duration or SmartPlaylistField.Bpm => Kind.Number,
        SmartPlaylistField.DateAdded or SmartPlaylistField.LastPlayed => Kind.Date,
        SmartPlaylistField.Starred => Kind.Flag,
        SmartPlaylistField.Quality => Kind.Quality,
        _ => Kind.Text,
    };

    /// <summary>The operators a field takes.</summary>
    internal static bool Takes(SmartPlaylistField field, SmartPlaylistOperator op) => KindOf(field) switch
    {
        Kind.Text => op is SmartPlaylistOperator.Contains or SmartPlaylistOperator.NotContains or SmartPlaylistOperator.Is
            or SmartPlaylistOperator.IsNot or SmartPlaylistOperator.StartsWith,
        Kind.Number => op is SmartPlaylistOperator.Is or SmartPlaylistOperator.IsNot or SmartPlaylistOperator.GreaterThan
            or SmartPlaylistOperator.LessThan or SmartPlaylistOperator.Between,
        Kind.Date => op is SmartPlaylistOperator.InLast or SmartPlaylistOperator.NotInLast,
        Kind.Flag => op is SmartPlaylistOperator.IsTrue or SmartPlaylistOperator.IsFalse,
        _ => op is SmartPlaylistOperator.AtLeast or SmartPlaylistOperator.Is or SmartPlaylistOperator.IsNot,
    };

    /// <summary>A number as typed, with a dot or a comma; null when it is not one.</summary>
    internal static double? Number(string? text) =>
        double.TryParse(text?.Trim().Replace(',', '.'), NumberStyles.Float, CultureInfo.InvariantCulture, out var value) && double.IsFinite(value)
            ? value
            : null;

    /// <summary>0 standard, 1 lossless, 2 hi-res; null when it is none of them.</summary>
    internal static int? Tier(string? text) =>
        text?.Trim().Replace("_", "").Replace("-", "").Replace(" ", "").ToUpperInvariant() switch
        {
            "STANDARD" => 0,
            "LOSSLESS" => 1,
            "HIRES" => 2,
            _ => null,
        };
}

/// <summary>A track a smart playlist found, with what its totals and covers need.</summary>
internal sealed record SmartTrack(Guid Id, int DurationMs, Guid? ArtworkId);

/// <summary>
/// Finds the tracks of a smart playlist as a viewer sees it: those of the libraries they can access that meet its rules,
/// with the owner's StarTracks and plays, ordered and cut to its limit (and to <see cref="PlaylistService.MaxEntries"/>).
/// Everything is one query in the database (both providers), except shuffling.
/// </summary>
internal sealed class SmartPlaylistEvaluator(ArcanistDbContext db, CatalogService catalog, TimeProvider time)
{
    private static readonly MethodInfo StringContains = typeof(string).GetMethod(nameof(string.Contains), [typeof(string)])!;
    private static readonly MethodInfo StringStartsWith = typeof(string).GetMethod(nameof(string.StartsWith), [typeof(string)])!;
    private static readonly MethodInfo StringEndsWith = typeof(string).GetMethod(nameof(string.EndsWith), [typeof(string)])!;
    private static readonly MethodInfo StringToLower = typeof(string).GetMethod(nameof(string.ToLower), Type.EmptyTypes)!;

    /// <summary>Days are capped so a huge number reads as "ever" instead of failing.</summary>
    private const double MaxDays = 365.25 * 1000;

    public async Task<IReadOnlyList<SmartTrack>> EvaluateAsync(UserAccess viewer, PlaylistEntity playlist, CancellationToken cancellationToken)
    {
        var rules = SmartPlaylists.Parse(playlist.SmartRules);
        var owner = playlist.OwnerId;
        var now = time.GetUtcNow().UtcDateTime;
        var files = catalog.VisibleFiles(viewer);

        var tracks = catalog.Visible(viewer);
        var predicates = rules.Rules.Select(r => Predicate(r, owner, files, now)).OfType<Expression<Func<TrackEntity, bool>>>().ToList();
        if (predicates.Count > 0)
            tracks = tracks.Where(rules.Match == SmartPlaylistMatch.Any ? predicates.Aggregate(Or) : predicates.Aggregate(And));

        var cap = Math.Min(rules.Limit is > 0 and var limit ? limit : PlaylistService.MaxEntries, PlaylistService.MaxEntries);
        if (rules.Order == SmartPlaylistOrder.Random)
            return await ShuffledAsync(tracks, playlist, now, cap, cancellationToken);

        return await Ordered(tracks, rules.Order, owner).Take(cap)
            .Select(t => new SmartTrack(t.Id, t.DurationMs, t.ArtworkId ?? t.Album.ArtworkId))
            .ToListAsync(cancellationToken);
    }

    private IQueryable<TrackEntity> Ordered(IQueryable<TrackEntity> tracks, SmartPlaylistOrder order, Guid owner)
    {
        // Who a track is by, for sorting: its first performer, or its album's artist.
        var byArtist = tracks.Select(t => new
        {
            Track = t,
            Artist = t.Artists.Where(a => a.Role == ArtistRole.Primary).OrderBy(a => a.Position).Select(a => a.Artist.NormalizedName).FirstOrDefault()
                     ?? t.Album.AlbumArtist.NormalizedName,
            Plays = db.TrackPlayStats.Where(p => p.UserId == owner && p.TrackId == t.Id).Select(p => (int?)p.PlayCount).FirstOrDefault() ?? 0,
            Last = db.TrackPlayStats.Where(p => p.UserId == owner && p.TrackId == t.Id).Select(p => p.LastPlayedAt).FirstOrDefault(),
        });

        var ordered = order switch
        {
            SmartPlaylistOrder.Title => byArtist.OrderBy(x => x.Track.NormalizedTitle).ThenBy(x => x.Artist),
            SmartPlaylistOrder.MostPlayed => byArtist.OrderByDescending(x => x.Plays).ThenBy(x => x.Artist).ThenBy(x => x.Track.Album.NormalizedTitle),
            SmartPlaylistOrder.LeastPlayed => byArtist.OrderBy(x => x.Plays).ThenBy(x => x.Artist).ThenBy(x => x.Track.Album.NormalizedTitle),
            SmartPlaylistOrder.RecentlyAdded => byArtist.OrderByDescending(x => x.Track.AddedAt),
            SmartPlaylistOrder.OldestAdded => byArtist.OrderBy(x => x.Track.AddedAt),
            // Never played goes last (the providers put nulls at different ends).
            SmartPlaylistOrder.RecentlyPlayed => byArtist.OrderBy(x => x.Last == null).ThenByDescending(x => x.Last),
            SmartPlaylistOrder.Newest => byArtist.OrderBy(x => x.Track.Album.Year == null).ThenByDescending(x => x.Track.Album.Year)
                .ThenBy(x => x.Artist).ThenBy(x => x.Track.Album.NormalizedTitle),
            _ => byArtist.OrderBy(x => x.Artist).ThenBy(x => x.Track.Album.NormalizedTitle),
        };

        return ordered.ThenBy(x => x.Track.DiscNumber ?? 1).ThenBy(x => x.Track.TrackNumber ?? 0).ThenBy(x => x.Track.NormalizedTitle)
            .ThenBy(x => x.Track.Id).Select(x => x.Track);
    }

    /// <summary>
    /// A shuffle that stays the same for a day (UTC) and until the rules change, so every page of the playlist (and every
    /// client) sees the same order.
    /// </summary>
    private async Task<IReadOnlyList<SmartTrack>> ShuffledAsync(
        IQueryable<TrackEntity> tracks, PlaylistEntity playlist, DateTime now, int cap, CancellationToken cancellationToken)
    {
        var ids = await tracks.Select(t => t.Id).OrderBy(id => id).ToListAsync(cancellationToken);
        var bytes = playlist.Id.ToByteArray();
        var seed = BitConverter.ToInt64(bytes, 0) ^ BitConverter.ToInt64(bytes, 8) ^ playlist.UpdatedAt.Ticks ^ now.Date.Ticks;
        var random = new Random(unchecked((int)(seed ^ (seed >> 32))));
        for (var i = ids.Count - 1; i > 0; i--)
        {
            var j = random.Next(i + 1);
            (ids[i], ids[j]) = (ids[j], ids[i]);
        }

        var chosen = ids.Take(cap).ToList();
        var found = new Dictionary<Guid, SmartTrack>();
        foreach (var chunk in chosen.Chunk(1000))
        {
            foreach (var track in await db.Tracks.AsNoTracking().Where(t => chunk.Contains(t.Id))
                         .Select(t => new SmartTrack(t.Id, t.DurationMs, t.ArtworkId ?? t.Album.ArtworkId)).ToListAsync(cancellationToken))
                found[track.Id] = track;
        }
        return chosen.Where(found.ContainsKey).Select(id => found[id]).ToList();
    }

    /// <summary>What a rule asks of a track, or null when the rule cannot be read (it is then ignored).</summary>
    private Expression<Func<TrackEntity, bool>>? Predicate(SmartPlaylistRule rule, Guid owner, IQueryable<MediaFile> files, DateTime now)
    {
        if (rule is null || !SmartPlaylists.Takes(rule.Field, rule.Operator))
            return null;

        switch (SmartPlaylists.KindOf(rule.Field))
        {
            case SmartPlaylists.Kind.Flag:
            {
                Expression<Func<TrackEntity, bool>> starred = t => db.TrackRatings.Any(r => r.UserId == owner && r.TrackId == t.Id && r.Rating >= 5);
                return rule.Operator == SmartPlaylistOperator.IsTrue ? starred : Not(starred);
            }

            case SmartPlaylists.Kind.Date:
            {
                if (SmartPlaylists.Number(rule.Value) is not { } days)
                    return null;
                var since = now.AddDays(-Math.Clamp(days, 0, MaxDays));
                Expression<Func<TrackEntity, bool>> inLast = rule.Field == SmartPlaylistField.LastPlayed
                    ? t => db.TrackPlayStats.Any(p => p.UserId == owner && p.TrackId == t.Id && p.LastPlayedAt >= since)
                    : t => t.AddedAt >= since;
                return rule.Operator == SmartPlaylistOperator.InLast ? inLast : Not(inLast);
            }

            case SmartPlaylists.Kind.Quality:
            {
                if (SmartPlaylists.Tier(rule.Value) is not { } tier)
                    return null;
                var lossless = WithExtension(AudioFormats.LosslessExtensions);
                var losslessTracks = files.Where(lossless).Select(f => f.TrackId);
                var hiResTracks = files.Where(lossless).Where(f => f.BitDepth > 16 || f.SampleRate > 48000).Select(f => f.TrackId);
                Expression<Func<TrackEntity, bool>> isLossless = t => losslessTracks.Contains(t.Id);
                Expression<Func<TrackEntity, bool>> isHiRes = t => hiResTracks.Contains(t.Id);
                Expression<Func<TrackEntity, bool>> exactly = tier switch
                {
                    0 => Not(isLossless),
                    1 => And(isLossless, Not(isHiRes)),
                    _ => isHiRes,
                };
                return rule.Operator switch
                {
                    SmartPlaylistOperator.AtLeast => tier switch { 0 => t => true, 1 => isLossless, _ => isHiRes },
                    SmartPlaylistOperator.IsNot => Not(exactly),
                    _ => exactly,
                };
            }

            case SmartPlaylists.Kind.Number:
            {
                if (SmartPlaylists.Number(rule.Value) is not { } first)
                    return null;
                double? second = null;
                if (rule.Operator == SmartPlaylistOperator.Between && (second = SmartPlaylists.Number(rule.Value2)) is null)
                    return null;
                return NumberMatch(NumberOf(rule.Field, owner, files), rule.Operator, first, second ?? first);
            }

            default:
            {
                if (string.IsNullOrWhiteSpace(rule.Value))
                    return null;
                var value = TextNormalizer.Normalize(rule.Value.Trim());
                var positive = TextOf(rule.Field, rule.Operator, value, files);
                return rule.Operator is SmartPlaylistOperator.NotContains or SmartPlaylistOperator.IsNot ? Not(positive) : positive;
            }
        }
    }

    /// <summary>The track matches the text (CONTAINS, IS or STARTS_WITH; the negative operators negate it).</summary>
    private Expression<Func<TrackEntity, bool>> TextOf(SmartPlaylistField field, SmartPlaylistOperator op, string value, IQueryable<MediaFile> files)
    {
        switch (field)
        {
            case SmartPlaylistField.Title:
                return Text<TrackEntity>(t => t.NormalizedTitle, op, value);
            case SmartPlaylistField.Album:
                return Text<TrackEntity>(t => t.Album.NormalizedTitle, op, value);
            case SmartPlaylistField.Genre:
            {
                var genreTracks = db.TrackGenres.Where(Text<TrackGenre>(g => g.Genre.NormalizedName, op, value)).Select(g => g.TrackId);
                return t => genreTracks.Contains(t.Id);
            }
            case SmartPlaylistField.Format:
            {
                // The format is the copy's extension: which of those the scanner reads match is decided here.
                var wanted = value.TrimStart('.');
                var extensions = AudioFormats.Extensions.Concat(AudioFormats.LosslessExtensions).Select(e => e.ToLowerInvariant()).Distinct()
                    .Where(e => op switch
                    {
                        SmartPlaylistOperator.Contains or SmartPlaylistOperator.NotContains => e[1..].Contains(wanted, StringComparison.Ordinal),
                        SmartPlaylistOperator.StartsWith => e[1..].StartsWith(wanted, StringComparison.Ordinal),
                        _ => e[1..] == wanted,
                    })
                    .ToList();
                var formatTracks = files.Where(WithExtension(extensions)).Select(f => f.TrackId);
                return t => formatTracks.Contains(t.Id);
            }
            default:
            {
                // Any performer (not composers and other credits), or the album's artist.
                var artistTracks = db.TrackArtists.Where(a => a.Role == ArtistRole.Primary || a.Role == ArtistRole.Featured)
                    .Where(Text<TrackArtist>(a => a.Artist.NormalizedName, op, value)).Select(a => a.TrackId);
                Expression<Func<TrackEntity, bool>> performer = t => artistTracks.Contains(t.Id);
                return Or(performer, Text<TrackEntity>(t => t.Album.AlbumArtist.NormalizedName, op, value));
            }
        }
    }

    private Expression<Func<TrackEntity, double?>> NumberOf(SmartPlaylistField field, Guid owner, IQueryable<MediaFile> files) => field switch
    {
        SmartPlaylistField.Year => t => (double?)t.Album.Year,
        SmartPlaylistField.Duration => t => (double?)t.DurationMs / 60000.0,
        SmartPlaylistField.Plays => t => (double?)(db.TrackPlayStats.Where(p => p.UserId == owner && p.TrackId == t.Id).Select(p => (int?)p.PlayCount).FirstOrDefault() ?? 0),
        // The tagged tempo, else the one measured from a copy (with a steady enough beat, as tracks report it).
        _ => t => t.TaggedBpm ?? db.AudioAnalyses
            .Where(a => a.State == AnalysisState.Analyzed && a.Bpm != null && a.BpmConfidence >= 0.1f
                        && files.Any(f => f.TrackId == t.Id && f.ContentHash == a.ContentHash))
            .Max(a => (double?)a.Bpm),
    };

    /// <summary>IS and IS_NOT allow half a unit either way (a year, a play, 3.5 minutes typed as 3 or 4…), as in ULTIMATE.</summary>
    private static Expression<Func<TrackEntity, bool>> NumberMatch(
        Expression<Func<TrackEntity, double?>> number, SmartPlaylistOperator op, double first, double second)
    {
        var (low, high) = (Math.Min(first, second), Math.Max(first, second));
        var (from, to) = (first - 0.5, first + 0.5);
        Expression<Func<double?, bool>> test = op switch
        {
            SmartPlaylistOperator.IsNot => v => v != null && (v < from || v > to),
            SmartPlaylistOperator.GreaterThan => v => v > first,
            SmartPlaylistOperator.LessThan => v => v < first,
            SmartPlaylistOperator.Between => v => v >= low && v <= high,
            _ => v => v >= from && v <= to,
        };
        return Expression.Lambda<Func<TrackEntity, bool>>(new Replace(test.Parameters[0], number.Body).Visit(test.Body), number.Parameters);
    }

    /// <summary>A normalized text column compared with a normalized value (CONTAINS, STARTS_WITH, else IS).</summary>
    private static Expression<Func<T, bool>> Text<T>(Expression<Func<T, string>> column, SmartPlaylistOperator op, string value)
    {
        // Through a closure, so the value is a parameter of the query and not part of its text.
        Expression<Func<string>> captured = () => value;
        Expression body = op switch
        {
            SmartPlaylistOperator.Contains or SmartPlaylistOperator.NotContains => Expression.Call(column.Body, StringContains, captured.Body),
            SmartPlaylistOperator.StartsWith => Expression.Call(column.Body, StringStartsWith, captured.Body),
            _ => Expression.Equal(column.Body, captured.Body),
        };
        return Expression.Lambda<Func<T, bool>>(body, column.Parameters);
    }

    /// <summary>Copies whose file has one of these extensions (lowercase, with their dot).</summary>
    private static Expression<Func<MediaFile, bool>> WithExtension(IEnumerable<string> extensions)
    {
        var file = Expression.Parameter(typeof(MediaFile), "f");
        var path = Expression.Call(Expression.Property(file, nameof(MediaFile.RelativePath)), StringToLower);
        Expression body = Expression.Constant(false);
        foreach (var extension in extensions)
            body = Expression.OrElse(body, Expression.Call(path, StringEndsWith, Expression.Constant(extension)));
        return Expression.Lambda<Func<MediaFile, bool>>(body, file);
    }

    private static Expression<Func<T, bool>> And<T>(Expression<Func<T, bool>> a, Expression<Func<T, bool>> b) => Combine(a, b, Expression.AndAlso);

    private static Expression<Func<T, bool>> Or<T>(Expression<Func<T, bool>> a, Expression<Func<T, bool>> b) => Combine(a, b, Expression.OrElse);

    private static Expression<Func<T, bool>> Not<T>(Expression<Func<T, bool>> a) => Expression.Lambda<Func<T, bool>>(Expression.Not(a.Body), a.Parameters);

    private static Expression<Func<T, bool>> Combine<T>(Expression<Func<T, bool>> a, Expression<Func<T, bool>> b, Func<Expression, Expression, BinaryExpression> join) =>
        Expression.Lambda<Func<T, bool>>(join(a.Body, new Replace(b.Parameters[0], a.Parameters[0]).Visit(b.Body)), a.Parameters);

    private sealed class Replace(ParameterExpression from, Expression to) : ExpressionVisitor
    {
        protected override Expression VisitParameter(ParameterExpression node) => node == from ? to : base.VisitParameter(node);
    }
}
