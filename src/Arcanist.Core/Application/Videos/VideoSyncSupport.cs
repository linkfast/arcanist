using Arcanist.Core.Extensions;
using Arcanist.Extensibility;

namespace Arcanist.Core.Application.Videos;

/// <summary>
/// Aligning music videos with their songs is not part of Arcanist: an extension provides it
/// (<see cref="IVideoSyncProvider"/>, Ultimate Cloud Plus). Without an active one (not installed, switched off, or
/// blocked by the 100% open source mode) videos play with their own audio.
/// </summary>
public sealed class VideoSyncSupport(ExtensionHost extensions, IServiceProvider services)
{
    public IVideoSyncProvider? Provider => extensions.Active<IVideoSyncProvider>(services) is { Version: > 0 } provider ? provider : null;

    public bool Available => Provider is not null;

    /// <summary>
    /// An active extension's provider that cannot work here (version 0: its engine did not load), null otherwise.
    /// </summary>
    public IVideoSyncProvider? Broken => extensions.Active<IVideoSyncProvider>(services) is { Version: <= 0 } provider ? provider : null;

    /// <summary>The version alignments are kept under; 0 without a provider, which matches none.</summary>
    public int Version => Provider?.Version ?? 0;
}
