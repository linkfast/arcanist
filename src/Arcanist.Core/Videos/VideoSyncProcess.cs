using System.Diagnostics;
using System.Text.Json;
using Arcanist.Core.Application.Videos;
using Arcanist.Core.Extensions;
using Arcanist.Extensibility;

namespace Arcanist.Core.Videos;

/// <summary>What a sync process is started with: the extension that aligns and the pair.</summary>
internal sealed record VideoSyncProcessJob(string ExtensionRoot, string DataDirectory, Dictionary<string, string?> Configuration, VideoSyncPair Pair)
{
    /// <summary>The server that started it, which it does not outlive.</summary>
    public int ServerProcessId { get; init; }
}

/// <summary>One line a sync process says.</summary>
internal sealed record VideoSyncMessage(string Type, VideoSyncStage? Stage = null, double? Progress = null, VideoSyncOutcome? Outcome = null, string? Error = null);

/// <summary>Why a sync did not end by itself.</summary>
internal sealed class VideoSyncStopped(Application.Videos.VideoSyncProblem problem, string message) : Exception(message)
{
    public Application.Videos.VideoSyncProblem Problem { get; } = problem;
}

/// <summary>The sync process could not be started here (the caller aligns in its own process then).</summary>
internal sealed class VideoSyncProcessUnavailable(string message) : Exception(message);

/// <summary>
/// Aligning runs a closed native engine and decoders over files nobody checked: when one of them hangs or crashes, only
/// a process of its own can be stopped for sure. The server starts itself with <see cref="Argument"/>, sends the job on
/// its standard input and reads progress from its output; one that says nothing for too long is killed with its ffmpeg.
/// </summary>
internal static class VideoSyncProcess
{
    public const string Argument = "--video-sync";

    /// <summary>Starts every protocol line, apart from whatever else the extension prints.</summary>
    private const string Prefix = "@sync ";

    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    /// <summary>The process itself, not the server.</summary>
    public static int Run()
    {
        var output = Console.Out;
        // Nothing else may write where the protocol goes.
        Console.SetOut(Console.Error);
        var gate = new Lock();

        void Say(VideoSyncMessage message)
        {
            lock (gate)
            {
                output.WriteLine(Prefix + JsonSerializer.Serialize(message, Json));
                output.Flush();
            }
        }

        try
        {
            var job = JsonSerializer.Deserialize<VideoSyncProcessJob>(Console.In.ReadLine() ?? "", Json)!;
            // Not by reading the input until it closes: on Windows a pending read there would hang a child that inherits it.
            new Thread(() => ExitWith(job.ServerProcessId)) { IsBackground = true }.Start();

            try
            {
                using var self = Process.GetCurrentProcess();
                self.PriorityClass = ProcessPriorityClass.BelowNormal;
            }
            catch (Exception e) when (e is System.ComponentModel.Win32Exception or InvalidOperationException or PlatformNotSupportedException)
            {
            }

            var provider = ExtensionHost.LoadAlone<IVideoSyncProvider>(job.ExtensionRoot, job.DataDirectory, job.Configuration)
                           ?? throw new InvalidOperationException("The extension has nothing that syncs videos.");
            Say(new VideoSyncMessage("ready"));

            var last = Stopwatch.StartNew();
            VideoSyncStage? stage = null;
            var outcome = VideoSyncRun.Run(provider, job.Pair, (at, done) =>
            {
                if (at == stage && last.ElapsedMilliseconds < 500)
                    return;
                stage = at;
                last.Restart();
                Say(new VideoSyncMessage("progress", at, done));
            }, CancellationToken.None);
            Say(new VideoSyncMessage("done", Outcome: outcome, Error: outcome is null ? "The extension gave no aligner." : null));
            return 0;
        }
        catch (Exception e)
        {
            Say(new VideoSyncMessage("failed", Error: e.Message));
            return 1;
        }
    }

    /// <summary>Ends this process when the server that started it is gone.</summary>
    private static void ExitWith(int serverProcessId)
    {
        try
        {
            using var server = Process.GetProcessById(serverProcessId);
            server.WaitForExit();
        }
        catch (ArgumentException)
        {
            // Gone already.
        }
        catch (Exception e) when (e is InvalidOperationException or System.ComponentModel.Win32Exception)
        {
            return;
        }

        Environment.Exit(2);
    }

    /// <summary>
    /// Runs a job in a process of its own. Null when the provider gave no aligner.
    /// </summary>
    /// <exception cref="VideoSyncStopped">It said nothing for <paramref name="stall"/>, took longer than <paramref name="limit"/>, crashed or failed.</exception>
    /// <exception cref="VideoSyncProcessUnavailable">The process did not even get ready.</exception>
    public static async Task<VideoSyncOutcome?> RunAsync(VideoSyncProcessJob job, TimeSpan stall, TimeSpan limit,
        Action<VideoSyncStage, double> progress, CancellationToken cancellationToken)
    {
        var (program, arguments) = Command();
        var start = new ProcessStartInfo(program)
        {
            RedirectStandardInput = true,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true,
        };
        foreach (var argument in arguments)
            start.ArgumentList.Add(argument);

        Process process;
        try
        {
            process = Process.Start(start)!;
        }
        catch (System.ComponentModel.Win32Exception e)
        {
            throw new VideoSyncProcessUnavailable(e.Message);
        }

        using (process)
        {
            var errors = new Queue<string>();
            process.ErrorDataReceived += (_, e) =>
            {
                if (string.IsNullOrWhiteSpace(e.Data))
                    return;
                lock (errors)
                {
                    errors.Enqueue(e.Data);
                    if (errors.Count > 5)
                        errors.Dequeue();
                }
            };
            process.BeginErrorReadLine();

            var ready = false;
            var total = Stopwatch.StartNew();
            try
            {
                try
                {
                    await process.StandardInput.WriteLineAsync(JsonSerializer.Serialize(job with { ServerProcessId = Environment.ProcessId }, Json).AsMemory(), cancellationToken);
                    await process.StandardInput.FlushAsync(cancellationToken);
                }
                catch (IOException)
                {
                    // It ended already; reading says how.
                }

                while (true)
                {
                    var left = limit - total.Elapsed;
                    var wait = left < stall ? left : stall;
                    string? line;
                    try
                    {
                        line = await process.StandardOutput.ReadLineAsync(cancellationToken).AsTask()
                            .WaitAsync(wait > TimeSpan.Zero ? wait : TimeSpan.Zero, cancellationToken);
                    }
                    catch (TimeoutException)
                    {
                        throw total.Elapsed >= limit
                            ? new VideoSyncStopped(Application.Videos.VideoSyncProblem.TimedOut, $"It took longer than {limit.TotalMinutes:0.#} minutes.")
                            : new VideoSyncStopped(Application.Videos.VideoSyncProblem.Stalled, $"It did not advance for {stall.TotalSeconds:0} seconds.");
                    }

                    if (line is null)
                    {
                        string said;
                        lock (errors)
                            said = string.Join(" ", errors);
                        process.WaitForExit(5000);
                        var how = process.HasExited ? $"The process ended with code {process.ExitCode}. {said}" : said;
                        if (!ready)
                            throw new VideoSyncProcessUnavailable(how);
                        throw new VideoSyncStopped(Application.Videos.VideoSyncProblem.Crashed, how);
                    }

                    if (!line.StartsWith(Prefix, StringComparison.Ordinal)
                        || JsonSerializer.Deserialize<VideoSyncMessage>(line[Prefix.Length..], Json) is not { } message)
                        continue;
                    switch (message.Type)
                    {
                        case "ready":
                            ready = true;
                            break;
                        case "progress" when message is { Stage: { } stage, Progress: { } done }:
                            progress(stage, done);
                            break;
                        case "done":
                            return message.Outcome;
                        case "failed":
                            if (!ready)
                                throw new VideoSyncProcessUnavailable(message.Error ?? "");
                            throw new VideoSyncStopped(Application.Videos.VideoSyncProblem.Failed, message.Error ?? "");
                    }
                }
            }
            finally
            {
                // Whatever happened, nothing of it stays running: neither it nor its ffmpeg.
                try
                {
                    if (!process.WaitForExit(2000))
                        process.Kill(entireProcessTree: true);
                }
                catch (Exception e) when (e is InvalidOperationException or System.ComponentModel.Win32Exception)
                {
                }
            }
        }
    }

    /// <summary>How to start this server again: through <c>dotnet</c>, its own executable, or the one next to its assembly.</summary>
    private static (string Program, string[] Arguments) Command()
    {
        var assembly = typeof(VideoSyncProcess).Assembly.Location;
        var host = Environment.ProcessPath;
        var name = Path.GetFileNameWithoutExtension(host);
        if (host is not null && name == "dotnet")
            return (host, [assembly, Argument]);
        if (host is not null && name == "arcanist")
            return (host, [Argument]);
        var own = Path.Combine(Path.GetDirectoryName(assembly)!, OperatingSystem.IsWindows() ? "arcanist.exe" : "arcanist");
        return File.Exists(own) ? (own, [Argument]) : ("dotnet", [assembly, Argument]);
    }
}
