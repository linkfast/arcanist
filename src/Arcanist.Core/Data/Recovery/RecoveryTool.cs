using System.Text.Json;
using Arcanist.Core.Hosting;

namespace Arcanist.Core.Data.Recovery;

/// <summary>
/// <c>arcanist --recover-database [--check] [--data-dir &lt;folder&gt;]</c>: looks at the SQLite database and, unless
/// <c>--check</c> is given, repairs it. For when the server will not start, or after a power cut on a machine that
/// cannot show the panel. The server must be stopped. The original is copied to <c>recovery/</c> first.
/// </summary>
internal static class RecoveryTool
{
    public const string Argument = "--recover-database";

    /// <returns>0 when the database is fine or was repaired, 1 when it could not be, 2 when the server is running.</returns>
    public static int Run(string[] allArguments)
    {
        // The flags have no value, and the command line reader would take the next argument for it.
        var args = allArguments.Where(a => a is not (Argument or "--check")).ToArray();
        var checkOnly = allArguments.Contains("--check");
        var builder = WebApplication.CreateBuilder(new WebApplicationOptions { Args = args, ContentRootPath = ContentRoot.Resolve() });
        builder.Configuration.AddCommandLine(args, new Dictionary<string, string> { [DataDirectory.CommandLineSwitch] = DataDirectory.ConfigurationKey });
        var paths = new ArcanistPaths(DataDirectory.Resolve(builder.Configuration, builder.Environment));
        builder.Configuration.AddArcanistSettingsFile(paths);

        Console.WriteLine($"Data directory: {paths.Root}");
        if (ServerIsRunning(paths))
        {
            Console.WriteLine("Arcanist is running. Stop it first (its package, service or container), then run this again.");
            return 2;
        }

        var file = DatabaseStartupCheck.SqliteFile(builder.Configuration, paths);
        if (file is null)
        {
            Console.WriteLine("The server does not use a SQLite database (it is PostgreSQL, or the setup has not been done): nothing to repair here.");
            return 0;
        }

        Console.WriteLine($"Database: {file}");
        var health = SqliteRecovery.Inspect(file, quick: false);
        if (health.Ok)
        {
            Console.WriteLine("The database is fine.");
            return 0;
        }

        if (!health.Readable)
            Console.WriteLine("It cannot be read.");
        foreach (var error in health.IntegrityErrors.Take(10))
            Console.WriteLine($"  {error}");
        foreach (var invalid in health.Invalid)
            Console.WriteLine($"  {invalid.Rows} unreadable {invalid.Kind} value(s) in {invalid.Table}.{invalid.Column}");

        if (checkOnly)
        {
            Console.WriteLine("It has problems. Run it again without --check to repair it.");
            return 1;
        }

        var report = SqliteRecovery.Repair(file, DatabaseStartupCheck.RecoveryDirectory(paths), "command_line", Console.WriteLine);
        if (report.Succeeded)
        {
            Console.WriteLine($"Repaired ({report.Method}): {report.FixedValues} value(s) fixed, {report.LostRows} row(s) lost, {report.RemovedOrphans} orphan row(s) removed.");
            Console.WriteLine($"The original is in {report.BackupDirectory}. Check the ownership of the files, then start Arcanist.");
            return 0;
        }

        Console.WriteLine($"Could not repair it: {report.Error}");
        if (report.BackupDirectory is not null)
            Console.WriteLine($"The original is in {report.BackupDirectory}.");
        return 1;
    }

    private static bool ServerIsRunning(ArcanistPaths paths)
    {
        if (!File.Exists(paths.RuntimeFile))
            return false;
        try
        {
            var info = JsonSerializer.Deserialize<RuntimeInfo>(File.ReadAllText(paths.RuntimeFile), JsonSerializerOptions.Web);
            return info is not null && UncleanShutdown.IsRunning(info);
        }
        catch (Exception e) when (e is IOException or JsonException)
        {
            return false;
        }
    }
}
