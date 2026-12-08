using Arcanist.Core.Application.Videos;
using Arcanist.Core.Media;
using Arcanist.Extensibility;

namespace Arcanist.Core.Videos;

/// <summary>One side of a pair, as a file on this machine.</summary>
/// <param name="DurationMs">Expected length of what is decoded, for the progress; 0 when unknown.</param>
internal sealed record VideoSyncInput(string Path, int? StartMs, int? EndMs, int DurationMs);

/// <summary>A video and its song to line up.</summary>
internal sealed record VideoSyncPair(VideoSyncInput Video, VideoSyncInput Song, string? FfmpegPath);

/// <summary>What came of a pair: the provider's answer, or why a side could not be decoded.</summary>
internal sealed record VideoSyncOutcome(VideoSyncStatus Status, string? Json, string? Error);

/// <summary>
/// Lines up one pair with an aligner, saying how far it got: in the worker's own process, or in the one started for it
/// (<see cref="VideoSyncProcess"/>). Synchronous and CPU-bound.
/// </summary>
internal static class VideoSyncRun
{
    /// <summary>Null when the provider gives no aligner.</summary>
    public static VideoSyncOutcome? Run(IVideoSyncProvider provider, VideoSyncPair pair, Action<VideoSyncStage, double> progress,
        CancellationToken cancellationToken)
    {
        using var aligner = provider.Create();
        if (aligner is null)
            return null;

        var video = Side(aligner, VideoSyncSide.Video, VideoSyncStage.Video, pair.Video, pair.FfmpegPath, progress, cancellationToken);
        if (video != VideoSyncStatus.Ok)
            return Failure(video, "video");
        var song = Side(aligner, VideoSyncSide.Track, VideoSyncStage.Song, pair.Song, pair.FfmpegPath, progress, cancellationToken);
        if (song != VideoSyncStatus.Ok)
            return Failure(song, "track");
        progress(VideoSyncStage.Comparing, 0);
        var result = aligner.Finish();
        return new VideoSyncOutcome(result.Json is null ? VideoSyncStatus.Invalid : VideoSyncStatus.Ok, result.Json, result.Error);
    }

    private static VideoSyncOutcome Failure(VideoSyncStatus status, string side) =>
        new(status, null, status == VideoSyncStatus.Unsupported ? $"the {side} needs ffmpeg" : $"the {side} could not be decoded");

    /// <summary>
    /// Feeds one side: the native decoder first, then ffmpeg (which opens the file itself: an MP4 with its index at the
    /// end cannot be read from a pipe).
    /// </summary>
    private static VideoSyncStatus Side(IVideoSyncAligner aligner, VideoSyncSide side, VideoSyncStage stage, VideoSyncInput input,
        string? ffmpegPath, Action<VideoSyncStage, double> progress, CancellationToken cancellationToken)
    {
        progress(stage, 0);
        VideoSyncStatus status;
        using (var stream = new ReadingStream(File.OpenRead(input.Path), done => progress(stage, done), cancellationToken))
            status = aligner.Decode(side, stream, Path.GetExtension(input.Path), input.StartMs, input.EndMs);
        if (status != VideoSyncStatus.Unsupported || ffmpegPath is null)
            return status;
        var error = FfmpegDecoder.Align(ffmpegPath, aligner, side, input.Path, null, cancellationToken, input.StartMs, input.EndMs,
            input.DurationMs > 0 ? milliseconds => progress(stage, Math.Min(1, milliseconds / (double)input.DurationMs)) : null);
        return error is null ? VideoSyncStatus.Ok : VideoSyncStatus.Invalid;
    }

    /// <summary>A file that says how much of it has been read, which is how far a native decoder got.</summary>
    private sealed class ReadingStream(FileStream inner, Action<double> read, CancellationToken cancellationToken) : Stream
    {
        private long _read;

        public override bool CanRead => true;
        public override bool CanSeek => true;
        public override bool CanWrite => false;
        public override long Length => inner.Length;
        public override long Position { get => inner.Position; set => inner.Position = value; }

        public override int Read(byte[] buffer, int offset, int count) => Read(buffer.AsSpan(offset, count));

        public override int Read(Span<byte> buffer)
        {
            // An abandoned run ends at the decoder's next read.
            if (cancellationToken.IsCancellationRequested)
                return 0;
            var count = inner.Read(buffer);
            _read += count;
            read(inner.Length > 0 ? Math.Min(1, _read / (double)inner.Length) : 0);
            return count;
        }

        public override long Seek(long offset, SeekOrigin origin) => inner.Seek(offset, origin);
        public override void Flush() { }
        public override void SetLength(long value) => throw new NotSupportedException();
        public override void Write(byte[] buffer, int offset, int count) => throw new NotSupportedException();

        protected override void Dispose(bool disposing)
        {
            if (disposing)
                inner.Dispose();
            base.Dispose(disposing);
        }
    }
}
