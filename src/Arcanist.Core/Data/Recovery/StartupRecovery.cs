using System.Diagnostics;
using System.Text.Json;
using Arcanist.Core.Hosting;
using Microsoft.Data.Sqlite;

namespace Arcanist.Core.Data.Recovery;

/// <summary>The previous run of the server did not stop by itself: its <c>runtime.json</c> was still there.</summary>
public sealed record UncleanShutdownInfo(DateTime? StartedAt, string? Version);

/// <summary>What the start found and did, for the panel to tell the administrators.</summary>
public sealed class StartupRecovery(UncleanShutdownInfo? uncleanShutdown, DatabaseRecoveryReport? repair)
{
    public UncleanShutdownInfo? UncleanShutdown => uncleanShutdown;

    /// <summary>What the check at start repaired; null if it found nothing wrong (or did not look).</summary>
    public DatabaseRecoveryReport? Repair => repair;
}

/// <summary>
/// A server that stops removes <c>runtime.json</c> (see <see cref="RuntimeInfoWriter"/>): finding it at start means the
/// last run ended without that: a power cut, a kill, a crash. A running copy of the server is not that.
/// </summary>
public static class UncleanShutdown
{
    public static UncleanShutdownInfo? Detect(ArcanistPaths paths)
    {
        if (!File.Exists(paths.RuntimeFile))
            return null;

        RuntimeInfo? previous = null;
        try
        {
            previous = JsonSerializer.Deserialize<RuntimeInfo>(File.ReadAllText(paths.RuntimeFile), JsonSerializerOptions.Web);
        }
        catch (Exception e) when (e is IOException or JsonException)
        {
        }

        return previous is not null && IsRunning(previous)
            ? null
            : new UncleanShutdownInfo(previous?.StartedAt, previous?.Version);
    }

    /// <summary>Whether the server that wrote <paramref name="previous"/> is still there (and not another program that took its process id).</summary>
    public static bool IsRunning(RuntimeInfo previous)
    {
        if (previous.ProcessId == Environment.ProcessId)
            return false;
        try
        {
            using var process = Process.GetProcessById(previous.ProcessId);
            if (process.HasExited)
                return false;
            var name = process.ProcessName;
            return name.Contains("arcanist", StringComparison.OrdinalIgnoreCase)
                   || name.Equals("dotnet", StringComparison.OrdinalIgnoreCase);
        }
        catch (Exception e) when (e is ArgumentException or InvalidOperationException or System.ComponentModel.Win32Exception)
        {
            return false;
        }
    }
}

/// <summary>The database check Arcanist does before it starts, and the pieces the server and the command line share.</summary>
public static class DatabaseStartupCheck
{
    /// <summary>Left by the panel to ask for a repair at the next start.</summary>
    public const string RequestFileName = "recovery-requested";

    public static string RecoveryDirectory(ArcanistPaths paths) => Path.Combine(paths.Root, "recovery");

    public static string RequestFile(ArcanistPaths paths) => Path.Combine(paths.Root, RequestFileName);

    /// <summary>The SQLite file of the configured database, or null with PostgreSQL or no database yet.</summary>
    public static string? SqliteFile(IConfiguration configuration, ArcanistPaths paths)
    {
        var options = configuration.GetSection(DatabaseOptions.Section).Get<DatabaseOptions>();
        if (options?.Provider != DatabaseProvider.Sqlite)
            return null;

        var connection = ArcanistDbContextFactory.DefaultSqliteConnectionString(paths);
        if (!string.IsNullOrWhiteSpace(options.ConnectionString))
            connection = options.ConnectionString;
        var file = new SqliteConnectionStringBuilder(connection).DataSource;
        return string.IsNullOrWhiteSpace(file) || file == ":memory:" ? null : Path.GetFullPath(file);
    }

    /// <summary>
    /// After a stop that was not clean (or when the panel asked), looks at the database and repairs it if it needs it.
    /// Runs before anything opens the database. With <c>Arcanist:Recovery:AutoRepair=false</c> it only reports, unless
    /// the panel asked.
    /// </summary>
    public static StartupRecovery Run(ArcanistPaths paths, IConfiguration configuration, Action<string> log)
    {
        var unclean = UncleanShutdown.Detect(paths);
        var requested = File.Exists(RequestFile(paths));
        if (unclean is not null)
            log("The server did not stop normally the last time (a power cut, a crash or a forced stop).");

        if (unclean is null && !requested)
            return new StartupRecovery(null, null);

        DatabaseRecoveryReport? report = null;
        if (SqliteFile(configuration, paths) is { } file && File.Exists(file))
        {
            var auto = configuration.GetValue("Arcanist:Recovery:AutoRepair", true);
            var health = SqliteRecovery.Inspect(file, quick: !requested);
            if (health.Ok)
            {
                log("The database was checked and it is fine.");
            }
            else if (requested || auto)
            {
                report = SqliteRecovery.Repair(file, RecoveryDirectory(paths), requested ? "requested" : "unclean_shutdown", log);
                log(report.Succeeded
                    ? $"The database was repaired ({report.Method}). The original is in {report.BackupDirectory}."
                    : $"The database could not be repaired: {report.Error}");
            }
            else
            {
                log("The database has problems and Arcanist:Recovery:AutoRepair is off: run `arcanist --recover-database` to repair it.");
            }
        }

        if (requested)
            File.Delete(RequestFile(paths));
        return new StartupRecovery(unclean, report);
    }
}
