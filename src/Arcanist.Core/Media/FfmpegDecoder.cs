using System.Diagnostics;
using System.Runtime.InteropServices;
using Arcanist.Core.Analysis;
using Arcanist.Extensibility;

namespace Arcanist.Core.Media;

/// <summary>
/// Decodes formats the native decoder does not read (Opus, WMA, APE, DSD…) with ffmpeg, feeding the PCM to the
/// native analyzer. The audio goes through ffmpeg's standard input, so it works for any library storage.
/// </summary>
public static class FfmpegDecoder
{
    private const int SampleRate = 48000;
    private const int Channels = 2;

    /// <summary>Synchronous and CPU-bound, like <see cref="AudioAnalyzer.Analyze"/>.</summary>
    public static AnalysisOutcome Analyze(string ffmpeg, Stream input, CancellationToken cancellationToken, int? startMs = null, int? endMs = null)
    {
        using var pcm = AudioAnalyzer.BeginPcm(SampleRate, Channels);
        if (pcm is null)
            return AnalysisOutcome.Unavailable;

        var error = Decode(ffmpeg, input, pcm.Push, cancellationToken, startMs, endMs);
        return error is null ? pcm.Finish() : new AnalysisOutcome(AnalyzerStatus.Invalid, null, error);
    }

    /// <summary>The DJ analysis of audio the native decoder does not read; synchronous, like <see cref="DjAudioAnalyzer.Analyze"/>.</summary>
    public static DjOutcome AnalyzeDj(string ffmpeg, Stream input, CancellationToken cancellationToken, int? startMs = null, int? endMs = null)
    {
        using var pcm = DjAudioAnalyzer.BeginPcm(SampleRate, Channels);
        if (pcm is null)
            return DjOutcome.Unavailable;

        var error = Decode(ffmpeg, input, pcm.Push, cancellationToken, startMs, endMs);
        return error is null ? pcm.Finish() : new DjOutcome(AnalyzerStatus.Invalid, null, error);
    }

    /// <summary>
    /// Feeds a side of an alignment with audio the native decoder does not read: from <paramref name="localPath"/>
    /// when there is one (an MP4 with its index at the end cannot be read from a pipe), else from
    /// <paramref name="input"/>. Synchronous. Returns why it failed, or null.
    /// </summary>
    public static string? Align(string ffmpeg, IVideoSyncAligner aligner, VideoSyncSide side, string? localPath, Stream? input, CancellationToken cancellationToken, int? startMs = null, int? endMs = null,
        Action<long>? decodedMs = null)
    {
        if (!aligner.Begin(side, SampleRate, Channels))
            return "the aligner rejected the format";
        long pushed = 0;
        return Decode(ffmpeg, localPath is null ? input : null, samples =>
        {
            pushed += samples.Length;
            decodedMs?.Invoke(pushed * 1000 / (SampleRate * Channels));
            return aligner.Push(side, samples);
        }, cancellationToken, startMs, endMs, localPath);
    }

    /// <summary>
    /// Decodes the input (or the file at <paramref name="localPath"/>) to interleaved floats (48 kHz stereo) and
    /// hands them to <paramref name="push"/>, which returns false to reject them. Returns why it failed, or null.
    /// </summary>
    private static string? Decode(string ffmpeg, Stream? input, PushSamples push, CancellationToken cancellationToken, int? startMs, int? endMs, string? localPath = null)
    {
        var start = new ProcessStartInfo(ffmpeg)
        {
            // First audio stream only (files may embed cover art as a video stream), downmixed and resampled to
            // one fixed format the analyzer is created for; for a cue track, only its part of the file.
            ArgumentList = { "-hide_banner", "-loglevel", "error", "-i", localPath ?? "pipe:0" },
            RedirectStandardInput = input is not null,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true,
        };

        if (endMs is { } end)
        {
            foreach (var argument in new[] { "-ss", Seconds(startMs ?? 0), "-t", Seconds(end - (startMs ?? 0)) })
                start.ArgumentList.Add(argument);
        }

        foreach (var argument in new[] { "-map", "0:a:0", "-vn", "-f", "f32le", "-ac", $"{Channels}", "-ar", $"{SampleRate}", "pipe:1" })
            start.ArgumentList.Add(argument);

        using var process = Process.Start(start)!;
        using var kill = cancellationToken.Register(() =>
        {
            try
            {
                process.Kill();
            }
            catch (InvalidOperationException)
            {
            }
        });

        var feeding = input is null ? Task.CompletedTask : Task.Run(() =>
        {
            try
            {
                input!.CopyTo(process.StandardInput.BaseStream);
            }
            catch (IOException)
            {
                // ffmpeg stopped reading (a decoding error); its exit code tells the rest.
            }
            finally
            {
                try
                {
                    process.StandardInput.Close();
                }
                catch (IOException)
                {
                }
            }
        }, CancellationToken.None);
        var errors = process.StandardError.ReadToEndAsync(CancellationToken.None);

        var output = process.StandardOutput.BaseStream;
        var buffer = new byte[64 * 1024];
        var pending = 0;
        long samples = 0;
        int read;
        while ((read = output.Read(buffer, pending, buffer.Length - pending)) > 0)
        {
            var available = pending + read;
            var whole = available - available % sizeof(float);
            if (!push(MemoryMarshal.Cast<byte, float>(buffer.AsSpan(0, whole))))
            {
                process.Kill();
                return "the analyzer rejected the audio";
            }
            samples += whole / sizeof(float);

            // Keep a partial sample for the next read.
            pending = available - whole;
            buffer.AsSpan(whole, pending).CopyTo(buffer);
        }

        process.WaitForExit();
        feeding.Wait(CancellationToken.None);
        cancellationToken.ThrowIfCancellationRequested();

        if (process.ExitCode != 0 && samples == 0)
            return FirstLine(errors.Result) ?? $"ffmpeg exited with {process.ExitCode}";

        return null;
    }

    private delegate bool PushSamples(ReadOnlySpan<float> samples);

    private static string Seconds(int milliseconds) =>
        (milliseconds / 1000.0).ToString("0.###", System.Globalization.CultureInfo.InvariantCulture);

    private static string? FirstLine(string text) =>
        text.Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).FirstOrDefault();
}
