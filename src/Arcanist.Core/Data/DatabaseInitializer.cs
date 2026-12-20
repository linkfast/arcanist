using Arcanist.Core.Hosting;
using Arcanist.Core.Setup;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Storage;
using Microsoft.Extensions.Options;
using Npgsql;

namespace Arcanist.Core.Data;

public sealed class DatabaseInitializer(ArcanistPaths paths, ILoggerFactory loggerFactory, ILogger<DatabaseInitializer> logger)
{
    /// <summary>Checks that the database can be reached, returning the failure message otherwise.</summary>
    public async Task<string?> TestConnectionAsync(DatabaseOptions options, CancellationToken cancellationToken)
    {
        try
        {
            await using var db = ArcanistDbContextFactory.Create(options, paths);

            // PostgreSQL databases are created by the migration, so only the server has to be reachable here.
            if (options.Provider == DatabaseProvider.Postgres)
            {
                if (!await db.GetService<IRelationalDatabaseCreator>().ExistsAsync(cancellationToken))
                {
                    await using var connection = new NpgsqlConnection(
                        new NpgsqlConnectionStringBuilder(options.ConnectionString) { Database = "postgres" }.ConnectionString);
                    await connection.OpenAsync(cancellationToken);
                }

                return null;
            }

            await db.Database.OpenConnectionAsync(cancellationToken);
            return null;
        }
        catch (Exception e) when (e is not OperationCanceledException)
        {
            logger.LogWarning(e, "Database connection test failed for {Provider}", options.Provider);
            return e.Message;
        }
    }

    /// <summary>Creates the database if needed and applies pending migrations.</summary>
    public async Task MigrateAsync(DatabaseOptions options, CancellationToken cancellationToken)
    {
        await using var db = ArcanistDbContextFactory.Create(options, paths, loggerFactory);

        var pending = (await db.Database.GetPendingMigrationsAsync(cancellationToken)).ToList();
        if (pending.Count > 0)
            logger.LogInformation("Applying {Count} database migration(s): {Migrations}", pending.Count, pending);

        await db.Database.MigrateAsync(cancellationToken);

        if (options.Provider == DatabaseProvider.Sqlite)
        {
            // Persistent per database file: readers no longer block the scanner's writes.
            await db.Database.ExecuteSqlRawAsync("PRAGMA journal_mode=WAL;", cancellationToken);
        }

        await Search.FullTextSearch.EnsureAsync(db, cancellationToken);
    }
}

/// <summary>Brings an already configured database up to date before the server starts accepting requests.</summary>
internal sealed class DatabaseMigrationService(
    IOptions<DatabaseOptions> database,
    IOptions<SetupOptions> setup,
    DatabaseInitializer initializer,
    ArcanistPaths paths,
    IConfiguration configuration,
    ILogger<DatabaseMigrationService> logger) : IHostedService
{
    public async Task StartAsync(CancellationToken cancellationToken)
    {
        if (!setup.Value.Completed || database.Value.Provider is null)
            return;

        try
        {
            await initializer.MigrateAsync(database.Value, cancellationToken);
        }
        catch (SqliteException e) when (e.SqliteErrorCode is 11 or 26 && Recovery.DatabaseStartupCheck.SqliteFile(configuration, paths) is { } file
                                        && configuration.GetValue("Arcanist:Recovery:AutoRepair", true))
        {
            // 11 is a damaged database and 26 a file that is not one: whatever could be read is worth more than a server that will not start.
            logger.LogError(e, "The database is damaged; repairing it");
            var report = Recovery.SqliteRecovery.Repair(file, Recovery.DatabaseStartupCheck.RecoveryDirectory(paths), "startup_error",
                message => logger.LogWarning("{Message}", message));
            if (!report.Succeeded)
                throw;
            logger.LogWarning("The database was repaired ({Method}); the original is in {Backup}", report.Method, report.BackupDirectory);
            await initializer.MigrateAsync(database.Value, cancellationToken);
        }
    }

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;
}
