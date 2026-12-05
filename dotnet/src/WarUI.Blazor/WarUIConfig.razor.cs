using Microsoft.AspNetCore.Components;

namespace WarUI.Blazor;

public partial class WarUIConfig
{
    [CascadingParameter] private WarUIConfig? Parent { get; set; }

    [Parameter] public string? Size { get; set; }
    [Parameter] public string? Variant { get; set; }
    [Parameter] public string? Color { get; set; }
    [Parameter] public string? Locale { get; set; }
    [Parameter] public bool? RespectReducedMotion { get; set; }
    [Parameter] public string? TagPrefix { get; set; }
    [Parameter] public RenderFragment? ChildContent { get; set; }

    public string? EffectiveSize => Size ?? Parent?.EffectiveSize;
    public string? EffectiveVariant => Variant ?? Parent?.EffectiveVariant;
    public string? EffectiveColor => Color ?? Parent?.EffectiveColor;
    public string? EffectiveLocale => Locale ?? Parent?.EffectiveLocale;
    public bool? EffectiveRespectReducedMotion => RespectReducedMotion ?? Parent?.EffectiveRespectReducedMotion;
    public string? EffectiveTagPrefix => TagPrefix ?? Parent?.EffectiveTagPrefix;

    private IReadOnlyDictionary<string, object?> ConfigAttributes => new Dictionary<string, object?>
    {
        ["style"] = "display: contents",
        ["size"] = EffectiveSize,
        ["variant"] = EffectiveVariant,
        ["color"] = EffectiveColor,
        ["locale"] = EffectiveLocale,
        ["tag-prefix"] = EffectiveTagPrefix,
        ["respect-reduced-motion"] = EffectiveRespectReducedMotion is bool motion
            ? (motion ? "true" : "false")
            : null,
    };
}
