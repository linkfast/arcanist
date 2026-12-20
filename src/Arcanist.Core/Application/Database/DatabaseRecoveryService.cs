using Arcanist.Core.Application.Server;
using Arcanist.Core.Data;
using Arcanist.Core.Data.Recovery;
using Arcanist.Core.Hosting;

namespace Arcanist.Core.Application.Database;

// Types in this file are part of the public API contracts (GraphQL schema and OpenAPI document).

/// <summary>What the server found about its database when it started, and what it did.</summary>
/// <param name="Supported">False with PostgreSQL: its own tools check and repair it.</param>
/// <param name="UncleanShutdown">The server did not stop normally the last time (a power cut, a crash or a forced stop).</param>
/// <param name="UncleanShutdownStartedAt">When that run had started, if its record could be read.</param>
/// <param name="LastRepair">The last time the database was repaired (or could not be), whenever that was.</param>
/// <param name="LastRepairAcknowledged">An administrator already saw <see cref="LastRepair"/> and dismissed it.</param>
/// <param name="AutoRepair">Whether a start after a stop that was not clean repairs the database by itself (the original is always kept).</param>
public sealed record DatabaseRecoveryStatus(
    bool Supported,
    bool UncleanShutdown,
    DateTime? UncleanShutdownStartedAt,
    DatabaseRecoveryReport? LastRepair,
    bool LastRepairAcknowledged,
    bool AutoRepair);

/// <summary>What looking at the database found.</summary>
/// <param name="Readable">False when SQLite could not read the file at all.</param>
/// <param name="IntegrityErrors">What SQLite's check reports (the first hundred lines).</param>
public sealed record DatabaseCheck(bool Ok, bool Readable, IReadOnlyList<string> IntegrityErrors, IReadOnlyList<InvalidValues> InvalidValues);

/// <summary>
/// Checking the database and, when it needs it, repairing it (see <see cref="SqliteRecovery"/>). The check is read-only
/// and works while the server runs; the repair needs the server stopped, so asking for it restarts the server and the
/// start does it. Administrators only.
/// </summary>
public sealed class DatabaseRecoveryService(
    AccessGuard guard,
    StartupRecovery startup,
    ArcanistPaths paths,
    IConfiguration configuration,
    SettingsStore settings,
    ServerAdminService admin,
    ILogger<DatabaseRecoveryService> logger)
{
    private const string AcknowledgedKey = "recovery.acknowledged";

    public async Task<DatabaseRecoveryStatus> StatusAsync(CancellationToken cancellationToken)
    {
        guard.Admin();
        var last = SqliteRecovery.Last(DatabaseStartupCheck.RecoveryDirectory(paths));
        var acknowledged = last is not null && await settings.GetAsync<DateTime?>(AcknowledgedKey, null, cancellationToken) >= last.At;
        return new DatabaseRecoveryStatus(
            DatabaseStartupCheck.SqliteFile(configuration, paths) is not null,
            startup.UncleanShutdown is not null,
            startup.UncleanShutdown?.StartedAt,
            last,
            acknowledged,
            configuration.GetValue("Arcanist:Recovery:AutoRepair", true));
    }

    /// <summary>Reads the whole database looking for damage. It can take a while with a big one.</summary>
    public async Task<DatabaseCheck> CheckAsync(CancellationToken cancellationToken)
    {
        guard.Admin();
        var file = DatabaseStartupCheck.SqliteFile(configuration, paths) ?? throw new ArcanistException.Conflict(ErrorCodes.RecoveryUnsupported);
        var health = await Task.Run(() => SqliteRecovery.Inspect(file, quick: false), cancellationToken);
        return new DatabaseCheck(health.Ok, health.Readable, health.IntegrityErrors, health.Invalid);
    }

    /// <summary>Leaves the request for the next start and restarts the server, which repairs the database before opening it.</summary>
    public ResetResult RequestRepair()
    {
        guard.Admin();
        guard.RecentAuthentication();
        if (DatabaseStartupCheck.SqliteFile(configuration, paths) is null)
            throw new ArcanistException.Conflict(ErrorCodes.RecoveryUnsupported);

        File.WriteAllText(DatabaseStartupCheck.RequestFile(paths), DateTime.UtcNow.ToString("O"));
        logger.LogWarning("{User} asked for the database to be checked and repaired at the next start", guard.Authenticated().UserName);
        return admin.Restart();
    }

    /// <summary>Dismisses the notice about the last repair.</summary>
    public async Task<DatabaseRecoveryStatus> AcknowledgeAsync(CancellationToken cancellationToken)
    {
        guard.Admin();
        if (SqliteRecovery.Last(DatabaseStartupCheck.RecoveryDirectory(paths)) is { } last)
            await settings.SetAsync<DateTime?>(AcknowledgedKey, last.At, cancellationToken);
        return await StatusAsync(cancellationToken);
    }
}
