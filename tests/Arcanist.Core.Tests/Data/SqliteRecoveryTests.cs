using System.Net.Http.Json;
using System.Text.Json;
using Arcanist.Core.Data;
using Arcanist.Core.Data.Entities;
using Arcanist.Core.Data.Recovery;
using Arcanist.Core.Hosting;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Arcanist.Core.Tests.Data;

public sealed class SqliteRecoveryTests : IDisposable
{
    private readonly string _folder = Path.Combine(Path.GetTempPath(), "arcanist-recovery-" + Guid.NewGuid().ToString("N"));
    private string DatabaseFile => Path.Combine(_folder, "arcanist.db");
    private string Recovery => Path.Combine(_folder, "recovery");

    public SqliteRecoveryTests() => Directory.CreateDirectory(_folder);

    public void Dispose()
    {
        SqliteConnection.ClearAllPools();
        try
        {
            Directory.Delete(_folder, recursive: true);
        }
        catch (IOException)
        {
        }
    }

    private static SqliteArcanistDbContext Context(string file) => new(new DbContextOptionsBuilder<SqliteArcanistDbContext>()
        .UseSqlite(new SqliteConnectionStringBuilder { DataSource = file, Pooling = false }.ToString()).Options);

    /// <summary>A database as the server makes it, with <paramref name="settings"/> rows of settings.</summary>
    private void MakeDatabase(int settings)
    {
        using var db = Context(DatabaseFile);
        db.Database.Migrate();
        db.Database.ExecuteSqlRaw("PRAGMA journal_mode = WAL;");
        for (var i = 0; i < settings; i++)
            db.Settings.Add(new Setting { Key = $"test.{i:D5}", Value = new string((char)('a' + i % 26), 120) });
        db.SaveChanges();
        db.Database.ExecuteSqlRaw("PRAGMA wal_checkpoint(TRUNCATE);");
    }

    private static void Run(string file, string sql)
    {
        using var connection = new SqliteConnection(new SqliteConnectionStringBuilder { DataSource = file, Pooling = false }.ToString());
        connection.Open();
        using var command = connection.CreateCommand();
        command.CommandText = sql;
        command.ExecuteNonQuery();
    }

    private int Settings()
    {
        using var db = Context(DatabaseFile);
        return db.Settings.Count();
    }

    [Fact]
    public void A_healthy_database_is_left_alone()
    {
        MakeDatabase(50);
        var before = File.ReadAllBytes(DatabaseFile);

        var report = SqliteRecovery.Repair(DatabaseFile, Recovery, "command_line");

        Assert.True(report.Succeeded);
        Assert.Equal("none", report.Method);
        Assert.Null(report.BackupDirectory);
        Assert.Equal(before, File.ReadAllBytes(DatabaseFile));
    }

    [Fact]
    public void A_date_that_is_empty_text_is_fixed_in_place()
    {
        MakeDatabase(20);
        Run(DatabaseFile, "UPDATE Settings SET UpdatedAt = '' WHERE Key < 'test.00005'");

        var health = SqliteRecovery.Inspect(DatabaseFile, quick: true);
        Assert.Contains(health.Invalid, i => i is { Table: "Settings", Column: "UpdatedAt", Kind: "date", Rows: 5 });
        // What stopped the server in the field: the model cannot read it.
        using (var db = Context(DatabaseFile))
            Assert.ThrowsAny<Exception>(() => db.Settings.ToList());

        var report = SqliteRecovery.Repair(DatabaseFile, Recovery, "command_line");

        Assert.True(report.Succeeded, report.Error);
        Assert.Equal("values", report.Method);
        Assert.Equal(5, report.FixedValues);
        Assert.Equal(20, Settings());
        Assert.True(SqliteRecovery.Inspect(DatabaseFile, quick: false).Ok);
        Assert.True(File.Exists(Path.Combine(report.BackupDirectory!, "arcanist.db")));
    }

    [Fact]
    public void Damaged_pages_are_salvaged_into_a_new_database_and_the_original_is_kept()
    {
        MakeDatabase(6000);
        // A power cut that left garbage where some pages of the data were (the structure and the empty tables are at the start of the file, the data after them).
        var bytes = File.ReadAllBytes(DatabaseFile);
        const int pageSize = 4096;
        Assert.True(bytes.Length > 560 * pageSize);
        for (var page = 300; page < 540; page += 11)
            Array.Fill(bytes, (byte)0xFF, page * pageSize, pageSize);
        File.WriteAllBytes(DatabaseFile, bytes);

        Assert.False(SqliteRecovery.Inspect(DatabaseFile, quick: false).Ok);

        var report = SqliteRecovery.Repair(DatabaseFile, Recovery, "unclean_shutdown");

        Assert.True(report.Succeeded, report.Error);
        Assert.Equal("salvage", report.Method);
        Assert.True(report.LostRows > 0, "the rows of the damaged pages are counted");
        var rows = Settings();
        Assert.InRange(rows, 1, 5999);
        Assert.True(SqliteRecovery.Inspect(DatabaseFile, quick: false).Ok);

        // The damaged file is there as it was, and the report says where.
        Assert.Equal(bytes, File.ReadAllBytes(Path.Combine(report.BackupDirectory!, "arcanist.db")));
        Assert.Equal(report.Method, SqliteRecovery.Last(Recovery)!.Method);
        Assert.False(File.Exists(DatabaseFile + ".recovering"));
    }

    [Fact]
    public void A_file_that_is_not_a_database_is_not_replaced_by_an_empty_one()
    {
        MakeDatabase(3000);
        var garbage = new byte[File.ReadAllBytes(DatabaseFile).Length];
        new Random(7).NextBytes(garbage);
        File.WriteAllBytes(DatabaseFile, garbage);

        var report = SqliteRecovery.Repair(DatabaseFile, Recovery, "command_line");

        Assert.False(report.Succeeded);
        Assert.Equal(garbage, File.ReadAllBytes(DatabaseFile));
        Assert.Equal(garbage, File.ReadAllBytes(Path.Combine(report.BackupDirectory!, "arcanist.db")));
    }

    private IConfiguration Configuration() => new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
    {
        ["Arcanist:Database:Provider"] = "Sqlite",
        ["Arcanist:Database:ConnectionString"] = $"Data Source={DatabaseFile}",
    }).Build();

    private static void LeaveRuntimeFile(ArcanistPaths paths) =>
        File.WriteAllText(paths.RuntimeFile, JsonSerializer.Serialize(
            new RuntimeInfo(int.MaxValue - 7, "0.0.1", ["http://localhost:8484"], DateTime.UtcNow.AddHours(-1)), JsonSerializerOptions.Web));

    [Fact]
    public void After_a_stop_that_was_not_clean_the_database_is_checked_and_repaired()
    {
        MakeDatabase(10);
        Run(DatabaseFile, "UPDATE Settings SET UpdatedAt = ''");
        var paths = new ArcanistPaths(_folder);
        LeaveRuntimeFile(paths);

        var result = DatabaseStartupCheck.Run(paths, Configuration(), _ => { });

        Assert.NotNull(result.UncleanShutdown);
        Assert.True(result.Repair!.Succeeded);
        Assert.Equal("unclean_shutdown", result.Repair.Trigger);
        Assert.Equal(10, Settings());
    }

    [Fact]
    public void A_clean_start_does_not_look_at_the_database()
    {
        MakeDatabase(10);
        Run(DatabaseFile, "UPDATE Settings SET UpdatedAt = ''");

        var result = DatabaseStartupCheck.Run(new ArcanistPaths(_folder), Configuration(), _ => { });

        Assert.Null(result.UncleanShutdown);
        Assert.Null(result.Repair);
        Assert.False(SqliteRecovery.Inspect(DatabaseFile, quick: true).Ok, "nothing was touched");
    }

    [Fact]
    public void With_auto_repair_off_the_start_only_reports()
    {
        MakeDatabase(10);
        Run(DatabaseFile, "UPDATE Settings SET UpdatedAt = ''");
        var paths = new ArcanistPaths(_folder);
        LeaveRuntimeFile(paths);
        var configuration = new ConfigurationBuilder().AddConfiguration(Configuration())
            .AddInMemoryCollection(new Dictionary<string, string?> { ["Arcanist:Recovery:AutoRepair"] = "false" }).Build();

        var result = DatabaseStartupCheck.Run(paths, configuration, _ => { });

        Assert.NotNull(result.UncleanShutdown);
        Assert.Null(result.Repair);
        Assert.False(SqliteRecovery.Inspect(DatabaseFile, quick: true).Ok);
    }

    [Fact]
    public async Task A_server_that_was_cut_off_with_a_damaged_database_starts_repaired()
    {
        var path = Path.Combine(_folder, "server");
        var first = new ArcanistFactory { DataPath = path, KeepData = true };
        await first.CompleteSetupAsync();
        await first.DisposeAsync();
        SqliteConnection.ClearAllPools();

        // The power goes: the database has a cell the model cannot read, and the server never removed its runtime file.
        Run(Path.Combine(path, "arcanist.db"), "UPDATE Settings SET UpdatedAt = ''");
        LeaveRuntimeFile(new ArcanistPaths(path));

        await using var second = new ArcanistFactory { DataPath = path };
        second.StartServer();
        var recovery = second.Services.GetRequiredService<StartupRecovery>();

        Assert.NotNull(recovery.UncleanShutdown);
        Assert.True(recovery.Repair!.Succeeded, recovery.Repair.Error);
        Assert.Equal("values", recovery.Repair.Method);
        var admin = await second.CreateAuthenticatedClientAsync();
        Assert.True((await admin.GetAsync("/rest/v1/libraries")).IsSuccessStatusCode);

        // The administrator is told once, can look again and can ask for a check or a repair.
        var status = await admin.GetFromJsonAsync<JsonElement>("/rest/v1/database/recovery", ArcanistFactory.Json);
        Assert.True(status.GetProperty("uncleanShutdown").GetBoolean());
        Assert.Equal("values", status.GetProperty("lastRepair").GetProperty("method").GetString());
        Assert.False(status.GetProperty("lastRepairAcknowledged").GetBoolean());

        var acknowledged = await (await admin.PostAsync("/rest/v1/database/recovery/acknowledge", null)).Content.ReadFromJsonAsync<JsonElement>(ArcanistFactory.Json);
        Assert.True(acknowledged.GetProperty("lastRepairAcknowledged").GetBoolean());

        var check = await (await admin.PostAsync("/rest/v1/database/recovery/check", null)).Content.ReadFromJsonAsync<JsonElement>(ArcanistFactory.Json);
        Assert.True(check.GetProperty("ok").GetBoolean());

        Assert.True((await admin.PostAsync("/rest/v1/database/recovery/repair", null)).IsSuccessStatusCode);
        Assert.True(File.Exists(Path.Combine(path, DatabaseStartupCheck.RequestFileName)));
    }

    [Fact]
    public void The_command_line_tool_checks_and_repairs()
    {
        MakeDatabase(10);
        Run(DatabaseFile, "UPDATE Settings SET UpdatedAt = ''");
        var arguments = new[] { "--recover-database", "--data-dir", _folder, "--Arcanist:Database:Provider=Sqlite" };

        Assert.Equal(1, RecoveryTool.Run([.. arguments, "--check"]));
        Assert.False(SqliteRecovery.Inspect(DatabaseFile, quick: true).Ok);

        Assert.Equal(0, RecoveryTool.Run(arguments));
        Assert.True(SqliteRecovery.Inspect(DatabaseFile, quick: false).Ok);
        Assert.Equal(10, Settings());
    }
}
