using System.Text.Json;
using Bunit;
using Microsoft.AspNetCore.Components;
using WarUI.Blazor.Generated;
using Xunit;

namespace WarUI.Blazor.Tests;

public sealed class TwoWayBindingTests
{
    private static BunitContext Create()
    {
        var context = new BunitContext();
        var module = context.JSInterop.SetupModule("./_content/WarUI.Blazor/warui-interop.js");
        module.SetupVoid("attach", _ => true).SetVoidResult();
        module.SetupVoid("setProperties", _ => true).SetVoidResult();
        module.SetupVoid("detach", _ => true).SetVoidResult();
        return context;
    }

    private static JsonElement Json(object value) => JsonSerializer.SerializeToElement(value);

    [Fact]
    public async Task BindsTheTabsValue()
    {
        await using var context = Create();
        string? value = "one";
        var cut = context.Render<WarTabs>(parameters => parameters
            .Bind(p => p.Value, value, next => value = next));

        await cut.InvokeAsync(() => cut.Instance.ReceiveModelValue(Json("two")));

        Assert.Equal("two", value);
    }

    [Fact]
    public async Task BindsTheMonthPickerValue()
    {
        await using var context = Create();
        JsonElement? value = null;
        var cut = context.Render<WarMonthYearPicker>(parameters => parameters
            .Bind(p => p.Value, value, next => value = next));

        await cut.InvokeAsync(() => cut.Instance.ReceiveValue1(Json(new { value = new { mode = "month-year", month = 3, year = 2026 } })));

        Assert.Equal(3, value!.Value.GetProperty("month").GetInt32());

        await cut.InvokeAsync(() => cut.Instance.ReceiveValue1(Json(new { value = (object?)null })));

        Assert.Equal(JsonValueKind.Null, value!.Value.ValueKind);
    }

    [Fact]
    public async Task BindsOpenAndAnswersConfirmAsync()
    {
        await using var context = Create();
        var open = false;
        var cut = context.Render<WarAlertDialog>(parameters => parameters
            .Add(p => p.Open, open)
            .Add(p => p.OpenChanged, EventCallback.Factory.Create<bool?>(this, next => open = next == true)));

        foreach (var reason in new[] { "confirm", "escape" })
        {
            Task<bool> answer = null!;
            await cut.InvokeAsync(() => { answer = cut.Instance.ConfirmAsync(); });
            Assert.True(open);

            await cut.InvokeAsync(() => cut.Instance.ReceiveModelOpen(Json(new { open = false, reason })));

            Assert.False(open);
            Assert.Equal(reason == "confirm", await answer);
        }
    }

    [Fact]
    public async Task BindsTheModalOpenState()
    {
        await using var context = Create();
        var open = true;
        var cut = context.Render<WarModal>(parameters => parameters
            .Add(p => p.Open, open)
            .Add(p => p.OpenChanged, EventCallback.Factory.Create<bool?>(this, next => open = next == true)));

        await cut.InvokeAsync(() => cut.Instance.ReceiveModelOpen(Json(new { open = false })));

        Assert.False(open);
    }
}
