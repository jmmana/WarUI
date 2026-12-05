using System.Text.Json;
using Bunit;
using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;
using WarUI.Blazor.Generated;
using Xunit;

namespace WarUI.Blazor.Tests;

public sealed class SpinnerWrapperTests
{
    [Fact]
    public async Task RendersParametersSlotsAndForwardsOnCancel()
    {
        using var context = new BunitContext();
        var module = context.JSInterop.SetupModule("./_content/WarUI.Blazor/warui-interop.js");
        module.SetupVoid("attach", _ => true).SetVoidResult();
        module.SetupVoid("setProperties", _ => true).SetVoidResult();
        module.SetupVoid("detach", _ => true).SetVoidResult();

        double? cancelElapsed = null;
        var wrapper = context.Render<WarSpinner>(parameters => parameters
            .Add(component => component.Spinning, true)
            .Add(component => component.Determinate, true)
            .Add(component => component.Value, 65d)
            .Add(component => component.Size, "lg")
            .Add(component => component.Variant, "success")
            .Add(component => component.Color, "primary")
            .Add(component => component.Mode, "inline")
            .Add(component => component.Label, "Syncing data...")
            .Add(component => component.LabelContent, (RenderFragment)(builder => builder.AddContent(0, "Custom Blazor Label")))
            .Add(component => component.IndicatorContent, (RenderFragment)(builder => builder.AddContent(0, "Custom Indicator")))
            .Add(component => component.OnCancel,
                EventCallback.Factory.Create<JsonElement>(this, detail =>
                {
                    cancelElapsed = detail.GetProperty("elapsed").GetDouble();
                })));

        var host = wrapper.Find("war-spinner");
        Assert.Equal("lg", host.GetAttribute("size"));
        Assert.Equal("success", host.GetAttribute("variant"));
        Assert.Equal("primary", host.GetAttribute("color"));
        Assert.Equal("inline", host.GetAttribute("mode"));
        Assert.Equal("Syncing data...", host.GetAttribute("label"));
        Assert.True(host.HasAttribute("spinning"));
        Assert.True(host.HasAttribute("determinate"));
        Assert.Equal("65", host.GetAttribute("value"));
        Assert.Equal("Custom Blazor Label", wrapper.Find("[slot=label]").TextContent);
        Assert.Equal("Custom Indicator", wrapper.Find("[slot=indicator]").TextContent);

        await wrapper.InvokeAsync(() => wrapper.Instance.ReceiveOnCancel(
            JsonSerializer.SerializeToElement(new { elapsed = 1250 })));
        Assert.Equal(1250d, cancelElapsed);
    }

    [Fact]
    public async Task DisposeAsyncHandlesDisconnectedCircuitGracefully()
    {
        using var context = new BunitContext();
        var module = context.JSInterop.SetupModule("./_content/WarUI.Blazor/warui-interop.js");
        module.SetupVoid("attach", _ => true).SetVoidResult();
        module.SetupVoid("setProperties", _ => true).SetVoidResult();
        module.SetupVoid("detach", _ => true).SetException(new JSDisconnectedException("Circuit disconnected"));

        var wrapper = context.Render<WarSpinner>(parameters => parameters
            .Add(component => component.Spinning, true));

        await wrapper.Instance.DisposeAsync();
    }

    [Fact]
    public void WarUIConfigCascadesAndRendersProviderAttributes()
    {
        using var context = new BunitContext();
        var module = context.JSInterop.SetupModule("./_content/WarUI.Blazor/warui-interop.js");
        module.SetupVoid("attach", _ => true).SetVoidResult();
        module.SetupVoid("setProperties", _ => true).SetVoidResult();
        module.SetupVoid("detach", _ => true).SetVoidResult();

        var cut = context.Render<WarUIConfig>(parameters => parameters
            .Add(c => c.Size, "lg")
            .Add(c => c.Variant, "ring")
            .Add(c => c.Color, "primary")
            .Add(c => c.Locale, "es")
            .Add(c => c.TagPrefix, "checkout")
            .Add(c => c.RespectReducedMotion, true)
            .AddChildContent<WarSpinner>());

        var provider = cut.Find("war-ui-config");
        Assert.Equal("lg", provider.GetAttribute("size"));
        Assert.Equal("ring", provider.GetAttribute("variant"));
        Assert.Equal("primary", provider.GetAttribute("color"));
        Assert.Equal("es", provider.GetAttribute("locale"));
        Assert.Equal("checkout", provider.GetAttribute("tag-prefix"));
        Assert.Equal("true", provider.GetAttribute("respect-reduced-motion"));
        Assert.NotNull(cut.Find("war-spinner"));
    }
}
