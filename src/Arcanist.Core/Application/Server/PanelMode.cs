using Arcanist.Core.Auth;
using Arcanist.Core.Data.Entities;
using Arcanist.Core.Data;
using Arcanist.Core.Setup;
using Microsoft.Extensions.Options;

namespace Arcanist.Core.Application.Server;

// PanelMode is part of the public API contracts (GraphQL schema and OpenAPI document).

/// <summary>How much of itself the admin panel shows.</summary>
public enum PanelMode
{
    /// <summary>A short setup wizard, guided steps to create and change things, and advanced pages and options hidden until asked for.</summary>
    Easy,

    /// <summary>Everything.</summary>
    Advanced,
}

/// <summary>
/// The server's <see cref="PanelMode"/>, cached: it is part of <c>serverInfo</c>, which is read without touching the
/// database. It only changes what the panel shows, never what anyone may do.
/// </summary>
public sealed class PanelModeSettings(SettingsStore settings, IArcanistDbContextFactory databases, IOptionsMonitor<SetupOptions> setup)
{
    private volatile object? _mode;

    /// <summary>
    /// What a server without the setting shows: everything, as before the setting existed. The wizard proposes
    /// <see cref="PanelMode.Easy"/> and stores what was chosen.
    /// </summary>
    public const PanelMode Default = PanelMode.Advanced;

    /// <summary>The mode as last loaded; <see cref="Default"/> until then.</summary>
    public PanelMode Current => _mode is PanelMode mode ? mode : Default;

    public async Task<PanelMode> GetAsync(CancellationToken cancellationToken)
    {
        if (_mode is null && setup.CurrentValue.Completed && databases.IsConfigured)
            _mode = await settings.GetAsync(SettingKeys.PanelMode, Default, cancellationToken);
        return Current;
    }

    public async Task SetAsync(PanelMode mode, CancellationToken cancellationToken)
    {
        await settings.SetAsync(SettingKeys.PanelMode, mode, cancellationToken);
        _mode = mode;
    }

    /// <summary>Forgets the cached mode, e.g. after the setup wizard stored it directly.</summary>
    internal void Reset() => _mode = null;
}

internal sealed class PanelModeWarmup(PanelModeSettings panelMode, ILogger<PanelModeWarmup> logger) : IHostedService
{
    public async Task StartAsync(CancellationToken cancellationToken)
    {
        try
        {
            await panelMode.GetAsync(cancellationToken);
        }
        catch (Exception e) when (e is not OperationCanceledException)
        {
            logger.LogWarning(e, "Could not read the panel mode; showing everything");
        }
    }

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;
}

/// <summary>Changing the panel mode.</summary>
public sealed class PanelModeService(AccessGuard guard, PanelModeSettings panelMode)
{
    /// <summary>Requires MANAGE_SETTINGS.</summary>
    public async Task<PanelMode> SetAsync(PanelMode mode, CancellationToken cancellationToken)
    {
        guard.Permission(Permissions.ManageSettings);
        if (!Enum.IsDefined(mode))
            throw ArcanistException.Field("mode", ErrorCodes.InvalidFormat);
        await panelMode.SetAsync(mode, cancellationToken);
        return mode;
    }
}
