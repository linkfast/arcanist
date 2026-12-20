using System.ComponentModel;
using Arcanist.Core.Application.Database;
using Arcanist.Core.Application.Server;
using Arcanist.Core.Setup;
using GraphQL;

namespace Arcanist.Core.Api.GraphQL;

public sealed partial class Query
{
    [Name("database")]
    [Description("The server's database, the last migration and the SQLite file it left. Administrators only.")]
    public static Task<DatabaseStatus> Database([FromServices] DatabaseService database, CancellationToken cancellationToken) =>
        database.StatusAsync(cancellationToken);

    [Name("databaseRecovery")]
    [Description("What the server found about its database when it started (a stop that was not clean, a repair) and whether it repairs by itself. Administrators only.")]
    public static Task<DatabaseRecoveryStatus> DatabaseRecovery([FromServices] DatabaseRecoveryService recovery, CancellationToken cancellationToken) =>
        recovery.StatusAsync(cancellationToken);
}

public sealed partial class Mutation
{
    [Name("checkDatabase")]
    [Description("Reads the whole SQLite database looking for damage (a power cut, a failing disk). It changes nothing and can take a while with a big one. Administrators only; 409 recovery_unsupported with PostgreSQL.")]
    public static Task<DatabaseCheck> CheckDatabase([FromServices] DatabaseRecoveryService recovery, CancellationToken cancellationToken) =>
        recovery.CheckAsync(cancellationToken);

    [Name("requestDatabaseRepair")]
    [Description("Restarts the server so that the next start checks the SQLite database and repairs it before opening it. The damaged file is copied to the recovery folder first. Wait for /health. Administrators only, with a recent authentication.")]
    public static ResetResult RequestDatabaseRepair([FromServices] DatabaseRecoveryService recovery) => recovery.RequestRepair();

    [Name("acknowledgeDatabaseRecovery")]
    [Description("Dismisses the notice about the last repair of the database. Administrators only.")]
    public static Task<DatabaseRecoveryStatus> AcknowledgeDatabaseRecovery([FromServices] DatabaseRecoveryService recovery, CancellationToken cancellationToken) =>
        recovery.AcknowledgeAsync(cancellationToken);

    [Name("testPostgresConnection")]
    [Description("Checks that PostgreSQL answers with a connection string. Administrators only.")]
    public static Task<DatabaseTestResult> TestPostgresConnection(string connectionString, [FromServices] DatabaseService database, CancellationToken cancellationToken) =>
        database.TestPostgresAsync(connectionString, cancellationToken);

    [Name("migrateToPostgres")]
    [Description("Copies everything to an empty PostgreSQL database with the server in maintenance, then switches to it. Administrators only, with a recent authentication.")]
    public static Task<DatabaseStatus> MigrateToPostgres(string connectionString, [FromServices] DatabaseService database, CancellationToken cancellationToken) =>
        database.MigrateToPostgresAsync(connectionString, cancellationToken);

    [Name("resolvePreviousSqlite")]
    [Description("Keeps, moves or deletes the SQLite file a migration left. Administrators only, with a recent authentication.")]
    public static Task<DatabaseStatus> ResolvePreviousSqlite(ResolvePreviousSqliteInput input, [FromServices] DatabaseService database, CancellationToken cancellationToken) =>
        database.ResolvePreviousSqliteAsync(input, cancellationToken);
}
