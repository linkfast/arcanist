using System.Diagnostics;
using Microsoft.Extensions.Options;

namespace Arcanist.Core.Media;

/// <summary>Formats audio can be transcoded to. Part of the API contract.</summary>
public enum TranscodeFormat
{
    /// <summary>Opus in Ogg: the best quality for its size.</summary>
    Opus,
    /// <summary>MP3: plays everywhere.</summary>
    Mp3,
    /// <summary>AAC in ADTS: native on Apple devices.</summary>
    Aac,
    /// <summary>FLAC: lossless, for players that want the original quality of a converted part (a cue track).</summary>
    Flac,
    /// <summary>
    /// HE-AAC (AAC with SBR) in ADTS: good sound at low bit rates, for mobile data. Only with an ffmpeg that has
    /// libfdk_aac, or AudioToolbox on macOS: ffmpeg's own AAC encoder makes AAC-LC only.
    /// </summary>
    HeAac,
    /// <summary>
    /// HE-AAC v2 (SBR and parametric stereo) in ADTS: the least bits for acceptable stereo, for very slow connections.
    /// Needs an encoder that makes it (libfdk_aac, or AudioToolbox on macOS) and an ffmpeg that reports the profile.
    /// </summary>
    HeAacV2,
}

/// <param name="Format">Its format for clients; null for <see cref="Lpcm"/>, which only DLNA devices get.</param>
/// <param name="Encoder">The ffmpeg encoder that must be available (or one of <see cref="Alternatives"/>).</param>
/// <param name="BitRate">Default bit rate, kbit/s; 0 for lossless formats, which ignore it.</param>
/// <param name="SampleRate">Hz to resample to, when the format needs a fixed rate.</param>
public sealed record TranscodeProfile(
    TranscodeFormat? Format,
    string Encoder,
    string Container,
    string ContentType,
    int BitRate,
    int MinBitRate,
    int MaxBitRate,
    int? SampleRate = null)
{
    /// <summary>Other encoders that make this format, used when <see cref="Encoder"/> is missing.</summary>
    public IReadOnlyList<string> Alternatives { get; init; } = [];

    /// <summary>Options the encoder needs after <c>-c:a</c> (the HE-AAC profile, say).</summary>
    public IReadOnlyList<string> EncoderOptions { get; init; } = [];

    /// <summary>
    /// A profile ffmpeg must report for the encoder (<c>aac_he_v2</c>); an installation lists those as
    /// <c>encoder:profile</c> next to its encoders. Null when the encoder alone is enough.
    /// </summary>
    public string? NeedsProfile { get; init; }

    /// <summary>The encoder of this format that <paramref name="available"/> has; null when none.</summary>
    public string? EncoderIn(IReadOnlySet<string> available)
    {
        var encoder = available.Contains(Encoder) ? Encoder : Alternatives.FirstOrDefault(available.Contains);
        return encoder is not null && NeedsProfile is not null && !available.Contains($"{encoder}:{NeedsProfile}") ? null : encoder;
    }

    /// <summary>
    /// Uncompressed 16-bit stereo at 44.1 kHz, big-endian (DLNA's LPCM): the lossless format every DLNA renderer
    /// plays, for those that take no FLAC.
    /// </summary>
    public static readonly TranscodeProfile Lpcm = new(null, "pcm_s16be", "s16be", "audio/L16;rate=44100;channels=2", 0, 0, 0, 44100);

    /// <summary>Uncompressed 16-bit stereo at 44.1 kHz, little-endian and headerless: the samples of a WAV file.</summary>
    public static readonly TranscodeProfile Pcm16 = new(null, "pcm_s16le", "s16le", "audio/wav", 0, 0, 0, 44100);

    public static readonly IReadOnlyList<TranscodeProfile> All =
    [
        new(TranscodeFormat.Opus, "libopus", "ogg", "audio/ogg", 128, 32, 256),
        new(TranscodeFormat.Mp3, "libmp3lame", "mp3", "audio/mpeg", 192, 64, 320),
        new(TranscodeFormat.Aac, "aac", "adts", "audio/aac", 160, 48, 320),
        new(TranscodeFormat.Flac, "flac", "flac", "audio/flac", 0, 0, 0),
        // SBR doubles the bandwidth of a low bit rate; above about 96 kbit/s AAC-LC sounds better.
        new(TranscodeFormat.HeAac, "libfdk_aac", "adts", "audio/aac", 64, 24, 96)
        {
            Alternatives = ["aac_at"],
            EncoderOptions = ["-profile:a", "aac_he"],
        },
        // Parametric stereo only pays off below about 48 kbit/s.
        new(TranscodeFormat.HeAacV2, "libfdk_aac", "adts", "audio/aac", 32, 16, 64)
        {
            Alternatives = ["aac_at"],
            EncoderOptions = ["-profile:a", "aac_he_v2"],
            NeedsProfile = "aac_he_v2",
        },
    ];

    public bool IsLossless => BitRate == 0;

    public static TranscodeProfile For(TranscodeFormat format) => All.Single(p => p.Format == format);

    /// <summary>A format as clients spell it: <c>mp3</c>, <c>OPUS</c>, <c>HE_AAC</c>, <c>he-aac</c>, <c>heaac</c>…</summary>
    public static bool TryParse(string? text, out TranscodeFormat format)
    {
        format = default;
        // Enum.TryParse also takes numbers ("2"), which are no format's name.
        return !string.IsNullOrWhiteSpace(text) && !text.All(char.IsDigit)
               && Enum.TryParse(text.Replace("_", "").Replace("-", ""), ignoreCase: true, out format) && Enum.IsDefined(format);
    }

    /// <summary>The requested bit rate within the profile's range, or its default.</summary>
    public int Clamp(int? bitRate) => Math.Clamp(bitRate ?? BitRate, MinBitRate, MaxBitRate);
}

/// <summary>Bound from <c>Arcanist:Transcoding</c>.</summary>
public sealed class TranscodingOptions
{
    public const string Section = "Arcanist:Transcoding";

    /// <summary>Transcodes running at once; each keeps a core busy for a fraction of real time.</summary>
    public int MaxConcurrent { get; set; } = Math.Max(2, Environment.ProcessorCount);
}

/// <summary>Runs ffmpeg to convert audio for playback, streaming its output. Limits how many run at once.</summary>
public sealed class Transcoder(FfmpegLocator locator, IOptions<TranscodingOptions> options, ILogger<Transcoder> logger)
{
    private readonly SemaphoreSlim _slots = new(options.Value.MaxConcurrent, options.Value.MaxConcurrent);

    /// <summary>Formats the available ffmpeg can produce (empty without ffmpeg).</summary>
    public IReadOnlyList<TranscodeFormat> Formats(FfmpegInstallation? ffmpeg) =>
        ffmpeg is null ? [] : TranscodeProfile.All.Where(p => p.EncoderIn(ffmpeg.Encoders) is not null).Select(p => p.Format!.Value).ToList();

    /// <summary>
    /// Starts converting. <paramref name="localPath"/> lets ffmpeg open and seek the file directly; otherwise the
    /// audio is piped from <paramref name="openInput"/>. Null when no slot frees up in time or ffmpeg is missing.
    /// </summary>
    public async Task<TranscodeSession?> StartAsync(
        string? localPath,
        Func<Task<Stream>> openInput,
        TranscodeProfile profile,
        int bitRate,
        double offsetSeconds,
        CancellationToken cancellationToken,
        double? durationSeconds = null)
    {
        var ffmpeg = await locator.GetAsync(cancellationToken);
        if (ffmpeg is null || profile.EncoderIn(ffmpeg.Encoders) is not { } encoder)
            return null;

        if (!await _slots.WaitAsync(TimeSpan.FromSeconds(10), cancellationToken))
            return null;

        try
        {
            var start = new ProcessStartInfo(ffmpeg.Path)
            {
                RedirectStandardInput = localPath is null,
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true,
            };
            var arguments = start.ArgumentList;
            arguments.Add("-hide_banner");
            arguments.Add("-loglevel");
            arguments.Add("error");
            // With a file input, stdin is not ffmpeg's to read.
            if (localPath is not null)
                arguments.Add("-nostdin");

            // Before -i: fast seeking in a file; on a pipe ffmpeg decodes up to the offset.
            if (offsetSeconds > 0)
            {
                arguments.Add("-ss");
                arguments.Add(offsetSeconds.ToString("0.###", System.Globalization.CultureInfo.InvariantCulture));
            }

            arguments.Add("-i");
            arguments.Add(localPath ?? "pipe:0");
            if (durationSeconds is { } duration)
            {
                arguments.Add("-t");
                arguments.Add(duration.ToString("0.###", System.Globalization.CultureInfo.InvariantCulture));
            }

            foreach (var argument in new[] { "-map", "0:a:0", "-vn", "-map_metadata", "-1", "-ac", "2", "-c:a", encoder }.Concat(profile.EncoderOptions))
                arguments.Add(argument);
            if (profile.SampleRate is { } rate)
            {
                arguments.Add("-ar");
                arguments.Add(rate.ToString(System.Globalization.CultureInfo.InvariantCulture));
            }

            if (!profile.IsLossless)
            {
                arguments.Add("-b:a");
                arguments.Add($"{bitRate}k");
            }
            else if (profile.Format == TranscodeFormat.Flac)
            {
                // The FLAC encoder takes its block size from the first frame, which is tiny after seeking into a
                // FLAC file, and then refuses to start ("invalid block size"). 4096 is the usual size.
                arguments.Add("-frame_size");
                arguments.Add("4096");
            }

            foreach (var argument in new[] { "-f", profile.Container, "pipe:1" })
                arguments.Add(argument);

            var process = Process.Start(start)!;
            Task feeding = Task.CompletedTask;
            if (localPath is null)
            {
                var input = await openInput();
                feeding = Task.Run(async () =>
                {
                    try
                    {
                        await using (input)
                            await input.CopyToAsync(process.StandardInput.BaseStream, CancellationToken.None);
                    }
                    catch (IOException)
                    {
                        // ffmpeg stopped reading: the client went away or the audio ended early.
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
            }

            // Drained so a chatty ffmpeg never blocks on a full pipe; the first line explains failures.
            var errors = process.StandardError.ReadToEndAsync(CancellationToken.None);
            return new TranscodeSession(process, feeding, errors, _slots, logger);
        }
        catch
        {
            _slots.Release();
            throw;
        }
    }

    /// <summary>Container and file extension for files kept in a library (streams use <see cref="TranscodeProfile.Container"/>).</summary>
    public static (string Container, string Extension) FileFormat(TranscodeFormat format) => format switch
    {
        TranscodeFormat.Opus => ("ogg", ".opus"),
        TranscodeFormat.Mp3 => ("mp3", ".mp3"),
        // ADTS cannot hold tags; MP4 can.
        TranscodeFormat.Aac or TranscodeFormat.HeAac or TranscodeFormat.HeAacV2 => ("ipod", ".m4a"),
        _ => ("flac", ".flac"),
    };

    /// <summary>
    /// Converts a whole file to keep it (rather than to play it): ffmpeg writes a seekable file, so the container
    /// gets complete headers (a FLAC file's length and checksum). Tags are not copied; the caller copies them.
    /// </summary>
    public async Task<ConversionResult> ConvertAsync(
        string inputPath, string outputPath, TranscodeProfile profile, int bitRate, CancellationToken cancellationToken)
    {
        var ffmpeg = await locator.GetAsync(cancellationToken);
        if (ffmpeg is null || profile.EncoderIn(ffmpeg.Encoders) is not { } encoder)
            return new ConversionResult(false, Available: false, null);

        await _slots.WaitAsync(cancellationToken);
        try
        {
            var start = new ProcessStartInfo(ffmpeg.Path)
            {
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true,
            };
            foreach (var argument in new[] { "-hide_banner", "-loglevel", "error", "-nostdin", "-y", "-i", inputPath,
                         "-map", "0:a:0", "-vn", "-map_metadata", "-1", "-c:a", encoder }.Concat(profile.EncoderOptions))
            {
                start.ArgumentList.Add(argument);
            }

            if (!profile.IsLossless)
            {
                start.ArgumentList.Add("-b:a");
                start.ArgumentList.Add($"{bitRate}k");
            }

            // MP3 holds at most two channels; HE-AAC's SBR is for stereo (more channels need far more bits).
            if (profile.Format is TranscodeFormat.Mp3 or TranscodeFormat.HeAac or TranscodeFormat.HeAacV2)
            {
                start.ArgumentList.Add("-ac");
                start.ArgumentList.Add("2");
            }

            start.ArgumentList.Add("-f");
            start.ArgumentList.Add(FileFormat(profile.Format ?? TranscodeFormat.Flac).Container);
            start.ArgumentList.Add(outputPath);

            using var process = Process.Start(start)!;
            var output = process.StandardOutput.ReadToEndAsync(CancellationToken.None);
            var errors = process.StandardError.ReadToEndAsync(CancellationToken.None);
            try
            {
                await process.WaitForExitAsync(cancellationToken);
            }
            catch (OperationCanceledException)
            {
                process.Kill(entireProcessTree: true);
                throw;
            }

            await output;
            var error = (await errors).Split('\n').FirstOrDefault(line => line.Length > 0);
            if (process.ExitCode == 0 && File.Exists(outputPath))
                return new ConversionResult(true, Available: true, null);

            logger.LogWarning("ffmpeg could not convert {Input}: {Error}", inputPath, error);
            return new ConversionResult(false, Available: true, error);
        }
        finally
        {
            _slots.Release();
        }
    }
}

/// <param name="Available">False when there is no ffmpeg, or it lacks the encoder.</param>
public sealed record ConversionResult(bool Succeeded, bool Available, string? Error);

/// <summary>A running conversion: read <see cref="Output"/>, then dispose to stop ffmpeg and free the slot.</summary>
public sealed class TranscodeSession(Process process, Task feeding, Task<string> errors, SemaphoreSlim slots, ILogger logger) : IAsyncDisposable
{
    private int _disposed;

    public Stream Output => process.StandardOutput.BaseStream;

    /// <summary>After reading <see cref="Output"/> to its end: whether ffmpeg converted everything without an error.</summary>
    public async Task<bool> FinishedCleanlyAsync()
    {
        await process.WaitForExitAsync();
        return process.ExitCode == 0;
    }

    /// <summary>Runs it below normal priority, for work nobody is waiting for.</summary>
    public void Lower()
    {
        try
        {
            process.PriorityClass = ProcessPriorityClass.BelowNormal;
        }
        catch (Exception e) when (e is InvalidOperationException or System.ComponentModel.Win32Exception or PlatformNotSupportedException)
        {
            // Already finished, or the system does not let us: it just runs at normal priority.
        }
    }

    public async ValueTask DisposeAsync()
    {
        if (Interlocked.Exchange(ref _disposed, 1) != 0)
            return;

        try
        {
            if (!process.HasExited)
                process.Kill(entireProcessTree: true);
            await process.WaitForExitAsync();
            await feeding;
            if (process.ExitCode is not (0 or -1 or 137 or 255) && (await errors).Split('\n').FirstOrDefault() is { Length: > 0 } error)
                logger.LogDebug("ffmpeg ended with {ExitCode}: {Error}", process.ExitCode, error);
        }
        catch (InvalidOperationException)
        {
        }
        finally
        {
            process.Dispose();
            slots.Release();
        }
    }
}
