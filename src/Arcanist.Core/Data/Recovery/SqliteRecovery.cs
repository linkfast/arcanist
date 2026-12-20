using System.Text.Json;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;

namespace Arcanist.Core.Data.Recovery;

/// <summary>Cells the model cannot read: a date that is not one (an empty text) or an id that is not a Guid.</summary>
/// <param name="Kind"><c>date</c> or <c>guid</c>.</param>
public sealed record InvalidValues(string Table, string Column, string Kind, long Rows);

/// <summary>What looking at a SQLite database found.</summary>
/// <param name="Readable">False when SQLite could not even read the file (it is not a database, or it is too damaged).</param>
/// <param name="IntegrityErrors">What SQLite's own check reports (its first hundred lines).</param>
public sealed record DatabaseHealth(bool Readable, IReadOnlyList<string> IntegrityErrors, IReadOnlyList<InvalidValues> Invalid)
{
    public bool Ok => Readable && IntegrityErrors.Count == 0 && Invalid.Count == 0;
}

/// <summary>What a repair did. Kept in <c>recovery/last.json</c> and next to the copy of the original.</summary>
/// <param name="Trigger"><c>unclean_shutdown</c>, <c>requested</c>, <c>startup_error</c> or <c>command_line</c>.</param>
/// <param name="Method"><c>none</c>, <c>values</c> (only cells fixed), <c>reindex</c> or <c>salvage</c> (a new database
/// made with whatever could be read).</param>
/// <param name="BackupDirectory">Where the database was before touching it. Nothing deletes it.</param>
public sealed record DatabaseRecoveryReport(
    DateTime At,
    string Trigger,
    bool Succeeded,
    string Method,
    string? BackupDirectory,
    IReadOnlyList<string> IntegrityErrors,
    long FixedValues,
    long LostRows,
    long RemovedOrphans,
    string? Error);

/// <summary>
/// Finds and repairs a SQLite database damaged by a power cut or a failing disk. It works on the file, without the
/// server: the command line, the start of the server and the panel all use it. <b>The original is always copied first</b>
/// (to <c>recovery/&lt;date&gt;/</c>) and nothing deletes that copy.
/// <para>
/// Repairs go from the least to the most invasive: cells the model cannot read are fixed in place; a damaged index is
/// rebuilt; and when the data itself is damaged, a new database is made with the current schema and every row that can
/// still be read is copied into it (the unreadable ones are counted, not guessed). Search indexes are rebuilt after.
/// </para>
/// </summary>
public static class SqliteRecovery
{
    private const int ChunkRows = 1000;
    private const int MaxFailuresPerTable = 20_000;

    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web) { WriteIndented = true };

    private sealed record ModelColumn(string Table, string Column, string Kind, bool Nullable);

    private static readonly Lazy<IReadOnlyList<ModelColumn>> ModelColumns = new(() =>
    {
        using var context = new SqliteArcanistDbContext(
            new DbContextOptionsBuilder<SqliteArcanistDbContext>().UseSqlite("Data Source=:memory:").Options);
        var columns = new List<ModelColumn>();
        foreach (var type in context.Model.GetEntityTypes())
        {
            if (type.GetTableName() is not { } table || type.GetViewName() is not null)
                continue;
            foreach (var property in type.GetProperties())
            {
                var clr = Nullable.GetUnderlyingType(property.ClrType) ?? property.ClrType;
                var kind = clr == typeof(DateTime) ? "date" : clr == typeof(Guid) ? "guid" : null;
                if (kind is not null && property.GetColumnName(StoreObjectIdentifier.Table(table, type.GetSchema())) is { } column)
                    columns.Add(new ModelColumn(table, column, kind, property.IsNullable));
            }
        }

        return columns;
    });

    private static IReadOnlyList<string> ModelTables()
    {
        using var context = new SqliteArcanistDbContext(
            new DbContextOptionsBuilder<SqliteArcanistDbContext>().UseSqlite("Data Source=:memory:").Options);
        return context.Model.GetEntityTypes()
            .Where(t => t.GetTableName() is not null && t.GetViewName() is null)
            .Select(t => t.GetTableName()!)
            .Distinct()
            .ToList();
    }

    // ── Looking ────────────────────────────────────────────────────────────────────────────────────────────────

    /// <param name="quick">SQLite's quick check (what a start after a power cut does) instead of the full one.</param>
    public static DatabaseHealth Inspect(string file, bool quick)
    {
        if (!File.Exists(file))
            return new DatabaseHealth(false, ["missing_file"], []);

        try
        {
            using var connection = Open(file);
            var errors = Scalars(connection, quick ? "PRAGMA quick_check(100)" : "PRAGMA integrity_check(100)");
            if (errors is [var only] && only == "ok")
                errors = [];

            var invalid = new List<InvalidValues>();
            try
            {
                foreach (var column in ModelColumns.Value)
                {
                    try
                    {
                        var rows = Count(connection, column);
                        if (rows > 0)
                            invalid.Add(new InvalidValues(column.Table, column.Column, column.Kind, rows));
                    }
                    catch (SqliteException e) when (e.SqliteErrorCode == 1)
                    {
                        // The table or column does not exist (an older schema): nothing to read badly.
                    }
                }
            }
            catch (SqliteException e)
            {
                errors = [.. errors, $"Reading the values failed: {e.Message}"];
            }

            return new DatabaseHealth(true, errors, invalid);
        }
        catch (SqliteException e)
        {
            return new DatabaseHealth(false, [e.Message], []);
        }
    }

    private static string Invalid(ModelColumn column) => column.Kind == "date"
        ? $"\"{column.Column}\" IS NOT NULL AND datetime(\"{column.Column}\") IS NULL"
        : $"\"{column.Column}\" IS NOT NULL AND (typeof(\"{column.Column}\") <> 'text' OR length(\"{column.Column}\") <> 36)";

    private static long Count(SqliteConnection connection, ModelColumn column) =>
        Convert.ToInt64(Scalar(connection, $"SELECT count(*) FROM \"{column.Table}\" WHERE {Invalid(column)}"));

    // ── Repairing ──────────────────────────────────────────────────────────────────────────────────────────────

    /// <summary>
    /// Repairs <paramref name="file"/> in the least invasive way that works, after copying it to a new folder of
    /// <paramref name="recoveryRoot"/>. The server must not be running. Nothing is changed if the file is healthy.
    /// </summary>
    public static DatabaseRecoveryReport Repair(string file, string recoveryRoot, string trigger, Action<string>? log = null)
    {
        var started = DateTime.UtcNow;
        var health = Inspect(file, quick: false);
        if (health.Ok)
            return Finish(new DatabaseRecoveryReport(started, trigger, true, "none", null, [], 0, 0, 0, null), recoveryRoot);

        log?.Invoke($"The database has problems: {Describe(health)}");

        string backup;
        try
        {
            SqliteConnection.ClearAllPools();
            backup = Backup(file, recoveryRoot, started);
            log?.Invoke($"The database was copied to {backup} before changing anything.");
        }
        catch (IOException e)
        {
            return Finish(Failed(started, trigger, null, health, 0, 0, 0, $"The database could not be copied first: {e.Message}"), recoveryRoot);
        }

        try
        {
            // Only cells the model cannot read: fix them where they are.
            if (health.Readable && health.IntegrityErrors.Count == 0)
            {
                using var connection = Open(file);
                var fixedValues = FixInvalid(connection, health.Invalid);
                log?.Invoke($"{fixedValues} unreadable value(s) were fixed.");
                return Verified(file, started, trigger, "values", backup, health, fixedValues, 0, 0, recoveryRoot);
            }

            // A damaged index (and the search indexes) are rebuilt from the tables.
            if (health.Readable)
            {
                try
                {
                    using var connection = Open(file);
                    Exec(connection, "REINDEX");
                    RebuildSearch(connection);
                }
                catch (SqliteException e)
                {
                    log?.Invoke($"Rebuilding the indexes failed: {e.Message}");
                }

                var again = Inspect(file, quick: false);
                if (again.Readable && again.IntegrityErrors.Count == 0)
                {
                    using var connection = Open(file);
                    var fixedValues = FixInvalid(connection, again.Invalid);
                    log?.Invoke("The indexes were rebuilt.");
                    return Verified(file, started, trigger, "reindex", backup, health, fixedValues, 0, 0, recoveryRoot);
                }
            }

            log?.Invoke("The data is damaged: a new database is made with what can be read.");
            var salvage = Salvage(file, Path.Combine(backup, Path.GetFileName(file)), log);
            return Verified(file, started, trigger, "salvage", backup, health, salvage.Fixed, salvage.Lost, salvage.Orphans, recoveryRoot);
        }
        catch (Exception e) when (e is SqliteException or IOException or InvalidOperationException)
        {
            return Finish(Failed(started, trigger, backup, health, 0, 0, 0, e.Message), recoveryRoot);
        }
    }

    private static DatabaseRecoveryReport Verified(
        string file, DateTime started, string trigger, string method, string backup, DatabaseHealth before,
        long fixedValues, long lost, long orphans, string recoveryRoot)
    {
        var after = Inspect(file, quick: false);
        return Finish(after.Ok
            ? new DatabaseRecoveryReport(started, trigger, true, method, backup, before.IntegrityErrors, fixedValues, lost, orphans, null)
            : Failed(started, trigger, backup, before, fixedValues, lost, orphans, $"It still has problems after repairing it: {Describe(after)}"), recoveryRoot);
    }

    private static DatabaseRecoveryReport Failed(
        DateTime started, string trigger, string? backup, DatabaseHealth before, long fixedValues, long lost, long orphans, string error) =>
        new(started, trigger, false, "none", backup, before.IntegrityErrors, fixedValues, lost, orphans, error);

    private static string Describe(DatabaseHealth health) =>
        health.IntegrityErrors.Count > 0
            ? string.Join("; ", health.IntegrityErrors.Take(3)) + (health.IntegrityErrors.Count > 3 ? $" (and {health.IntegrityErrors.Count - 3} more)" : "")
            : string.Join(", ", health.Invalid.Select(i => $"{i.Rows} unreadable value(s) in {i.Table}.{i.Column}"));

    private static string Backup(string file, string recoveryRoot, DateTime at)
    {
        var directory = Path.Combine(recoveryRoot, at.ToString("yyyyMMdd-HHmmss"));
        Directory.CreateDirectory(directory);
        foreach (var path in new[] { file, file + "-wal", file + "-shm" })
        {
            if (File.Exists(path))
                File.Copy(path, Path.Combine(directory, Path.GetFileName(path)), overwrite: true);
        }

        return directory;
    }

    /// <summary>Sets the fixed cells of <paramref name="invalid"/>: NULL where allowed, the current time for a date, and no row for an id.</summary>
    private static long FixInvalid(SqliteConnection connection, IEnumerable<InvalidValues> invalid)
    {
        long total = 0;
        foreach (var found in invalid)
        {
            var column = ModelColumns.Value.First(c => c.Table == found.Table && c.Column == found.Column);
            var change = column switch
            {
                { Nullable: true } => $"UPDATE \"{column.Table}\" SET \"{column.Column}\" = NULL WHERE {Invalid(column)}",
                { Kind: "date" } => $"UPDATE \"{column.Table}\" SET \"{column.Column}\" = strftime('%Y-%m-%d %H:%M:%f', 'now') WHERE {Invalid(column)}",
                _ => $"DELETE FROM \"{column.Table}\" WHERE {Invalid(column)}",
            };
            total += Exec(connection, change);
        }

        return total;
    }

    private static void RebuildSearch(SqliteConnection connection)
    {
        var indexes = Scalars(connection,
            "SELECT name FROM sqlite_master WHERE type = 'table' AND sql LIKE 'CREATE VIRTUAL TABLE%' AND sql LIKE '%fts5%'");
        foreach (var index in indexes)
        {
            try
            {
                Exec(connection, $"INSERT INTO \"{index}\"(\"{index}\") VALUES ('rebuild')");
            }
            catch (SqliteException)
            {
                // Its table is the damaged one: salvaging makes the index again.
            }
        }
    }

    // ── Salvaging ──────────────────────────────────────────────────────────────────────────────────────────────

    private sealed record Salvaged(long Fixed, long Lost, long Orphans);

    /// <summary>
    /// Makes a new database with the current schema and copies into it every row of <paramref name="source"/> that can be
    /// read, then puts it where <paramref name="file"/> is. <paramref name="source"/> is the copy of the original, so
    /// the original is untouched until the new one has passed its checks.
    /// </summary>
    private static Salvaged Salvage(string file, string source, Action<string>? log)
    {
        var target = file + ".recovering";
        DeleteWithJournals(target);

        var options = new DbContextOptionsBuilder<SqliteArcanistDbContext>()
            .UseSqlite(new SqliteConnectionStringBuilder { DataSource = target, Pooling = false }.ToString())
            .Options;
        using (var context = new SqliteArcanistDbContext(options))
            context.Database.Migrate();

        long lost = 0;
        long copiedRows = 0;
        long fixedValues = 0;
        long orphans = 0;
        using (var connection = Open(target))
        {
            Exec(connection, "PRAGMA foreign_keys = OFF");
            // A new file that is checked before it replaces anything: the waits for the disk are not needed.
            Exec(connection, "PRAGMA synchronous = OFF");
            Exec(connection, $"ATTACH DATABASE '{source.Replace("'", "''")}' AS old");

            foreach (var table in ModelTables())
            {
                var (copied, notRead) = CopyTable(connection, table, new FileInfo(source).Length, log);
                copiedRows += copied;
                lost += notRead;
            }

            Exec(connection, "DETACH DATABASE old");
            orphans = RemoveOrphans(connection);
            fixedValues = FixInvalid(connection, Inspect(target, quick: true).Invalid);
        }

        using (var context = new SqliteArcanistDbContext(options))
        {
            context.Database.ExecuteSqlRaw("PRAGMA journal_mode = WAL;");
            Search.FullTextSearch.EnsureAsync(context, CancellationToken.None).GetAwaiter().GetResult();
        }

        SqliteConnection.ClearAllPools();

        // A file nothing could be read from is not "recovered" by an empty database: that would hide the loss.
        if (copiedRows == 0 && new FileInfo(source).Length > 100 * 1024)
        {
            DeleteWithJournals(target);
            throw new InvalidOperationException("Nothing could be read from the damaged database, so it was left as it is.");
        }

        var check = Inspect(target, quick: false);
        if (!check.Ok)
        {
            DeleteWithJournals(target);
            throw new InvalidOperationException($"The new database did not pass its checks: {Describe(check)}");
        }

        DeleteWithJournals(file);
        File.Move(target, file);
        return new Salvaged(fixedValues, lost, orphans);
    }

    /// <summary>Copies what can be read of one table: the rows copied and the ones that could not be read.</summary>
    private static (long Copied, long Lost) CopyTable(SqliteConnection connection, string table, long sourceLength, Action<string>? log)
    {
        var columns = Scalars(connection, $"SELECT name FROM pragma_table_info('{table}', 'main')")
            .Intersect(Scalars(connection, $"SELECT name FROM pragma_table_info('{table}', 'old')"))
            .ToList();
        if (columns.Count == 0)
        {
            log?.Invoke($"{table}: not in the damaged database; left empty.");
            return (0, 0);
        }

        var list = string.Join(", ", columns.Select(c => $"\"{c}\""));
        var insert = $"INSERT OR IGNORE INTO main.\"{table}\" ({list}) SELECT {list} FROM old.\"{table}\"";

        // One statement is atomic: if it fails, nothing of it stays. (No transaction around the ranges: a damaged page of
        // the source leaves the transaction unable to commit.)
        try
        {
            var rows = Exec(connection, insert);
            log?.Invoke($"{table}: {rows} row(s).");
            return (rows, 0);
        }
        catch (SqliteException)
        {
            // Part of the table is unreadable: copy it in ranges, halving the ones that fail.
        }

        // The ends of the table are the first pages a range needs, so they may be the damaged ones: without them, the
        // table is read from the first id up to the most the file could hold (empty ranges cost almost nothing).
        (bool Read, long? Value) Bound(string function)
        {
            try
            {
                using var command = connection.CreateCommand();
                command.CommandText = $"SELECT {function}(rowid) FROM old.\"{table}\"";
                return (true, command.ExecuteScalar() is long value ? value : null);
            }
            catch (SqliteException)
            {
                return (false, null);
            }
        }

        var low = Bound("min");
        var high = Bound("max");
        if ((low.Read && low.Value is null) || (high.Read && high.Value is null))
            return (0, 0); // Empty.
        var min = low.Value ?? 1;
        var max = high.Value ?? Math.Max(sourceLength, 1_000_000);

        long copied = 0, lost = 0, failures = 0;
        for (var from = min; from <= max; from += ChunkRows)
            Range(from, Math.Min(from + ChunkRows - 1, max));
        log?.Invoke($"{table}: {copied} row(s) copied, {lost} unreadable.");
        return (copied, lost);

        void Range(long from, long to)
        {
            if (failures > MaxFailuresPerTable)
                return;
            try
            {
                copied += Exec(connection, $"{insert} WHERE rowid BETWEEN {from} AND {to}");
            }
            catch (SqliteException)
            {
                failures++;
                if (from == to)
                {
                    lost++;
                    return;
                }

                var middle = from + (to - from) / 2;
                Range(from, middle);
                Range(middle + 1, to);
            }
        }
    }

    /// <summary>
    /// Rows that point to one that could not be copied are deleted, again and again until none is left: they would
    /// break the first delete or join that reaches them.
    /// </summary>
    private static long RemoveOrphans(SqliteConnection connection)
    {
        long removed = 0;
        for (var pass = 0; pass < 10; pass++)
        {
            var orphans = new List<(string Table, long RowId)>();
            using (var command = connection.CreateCommand())
            {
                command.CommandText = "PRAGMA main.foreign_key_check";
                using var reader = command.ExecuteReader();
                while (reader.Read())
                {
                    if (!reader.IsDBNull(1))
                        orphans.Add((reader.GetString(0), reader.GetInt64(1)));
                }
            }

            if (orphans.Count == 0)
                break;

            foreach (var group in orphans.GroupBy(o => o.Table))
            {
                foreach (var chunk in group.Select(o => o.RowId).Chunk(500))
                    removed += Exec(connection, $"DELETE FROM \"{group.Key}\" WHERE rowid IN ({string.Join(",", chunk)})");
            }
        }

        return removed;
    }

    // ── Reports ────────────────────────────────────────────────────────────────────────────────────────────────

    private static DatabaseRecoveryReport Finish(DatabaseRecoveryReport report, string recoveryRoot)
    {
        // A check that found nothing to do is not news.
        if (report is { Succeeded: true, Method: "none" })
            return report;

        try
        {
            Directory.CreateDirectory(recoveryRoot);
            var text = JsonSerializer.Serialize(report, Json);
            File.WriteAllText(Path.Combine(recoveryRoot, LastReportFile), text);
            if (report.BackupDirectory is { } backup && Directory.Exists(backup))
                File.WriteAllText(Path.Combine(backup, "report.json"), text);
        }
        catch (IOException)
        {
            // The report is for the administrator; failing to keep it must not undo the repair.
        }

        return report;
    }

    public const string LastReportFile = "last.json";

    /// <summary>The last repair that changed something (or failed), or null.</summary>
    public static DatabaseRecoveryReport? Last(string recoveryRoot)
    {
        var path = Path.Combine(recoveryRoot, LastReportFile);
        try
        {
            return File.Exists(path) ? JsonSerializer.Deserialize<DatabaseRecoveryReport>(File.ReadAllText(path), Json) : null;
        }
        catch (Exception e) when (e is IOException or JsonException)
        {
            return null;
        }
    }

    // ── SQLite ─────────────────────────────────────────────────────────────────────────────────────────────────

    private static SqliteConnection Open(string file)
    {
        var connection = new SqliteConnection(new SqliteConnectionStringBuilder
        {
            DataSource = file,
            Mode = SqliteOpenMode.ReadWrite,
            Pooling = false,
        }.ToString());
        connection.Open();
        return connection;
    }

    private static int Exec(SqliteConnection connection, string sql)
    {
        using var command = connection.CreateCommand();
        command.CommandText = sql;
        return command.ExecuteNonQuery();
    }

    private static object? Scalar(SqliteConnection connection, string sql)
    {
        using var command = connection.CreateCommand();
        command.CommandText = sql;
        return command.ExecuteScalar();
    }

    private static List<string> Scalars(SqliteConnection connection, string sql)
    {
        using var command = connection.CreateCommand();
        command.CommandText = sql;
        using var reader = command.ExecuteReader();
        var values = new List<string>();
        while (reader.Read())
            values.Add(reader.IsDBNull(0) ? "" : reader.GetString(0));
        return values;
    }

    private static void DeleteWithJournals(string file)
    {
        SqliteConnection.ClearAllPools();
        foreach (var path in new[] { file, file + "-wal", file + "-shm", file + "-journal" })
        {
            if (File.Exists(path))
                File.Delete(path);
        }
    }
}
