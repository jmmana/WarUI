using System.Text.Json;
using Bunit;
using Microsoft.AspNetCore.Components;
using WarUI.Blazor.Generated;
using Xunit;

namespace WarUI.Blazor.Tests;

public sealed class IntegrationBindingTests
{
    private static BunitContext Create()
    {
        var context = new BunitContext();
        var module = context.JSInterop.SetupModule("./_content/WarUI.Blazor/warui-interop.js");
        module.SetupVoid("attach", _ => true).SetVoidResult();
        module.SetupVoid("setProperties", _ => true).SetVoidResult();
        module.SetupVoid("detach", _ => true).SetVoidResult();
        module.SetupVoid("call", _ => true).SetVoidResult();
        return context;
    }

    private static JsonElement Json(object value) => JsonSerializer.SerializeToElement(value);

    private static RenderFragment Text(string text) => builder => builder.AddContent(0, text);

    [Fact]
    public async Task BindsTheListBoxAndRangeSliderAsJson()
    {
        await using var context = Create();
        JsonElement? fruit = null;
        JsonElement? range = null;
        var list = context.Render<WarListBox>(p => p
            .Bind(c => c.Value, fruit, next => fruit = next)
            .Add(c => c.EmptySlotContent, Text("No fruit")));
        var slider = context.Render<WarRangeSlider>(p => p
            .Bind(c => c.Value, range, next => range = next));

        await list.InvokeAsync(() => list.Instance.ReceiveOnChange(Json(new { value = "pear" })));
        await slider.InvokeAsync(() => slider.Instance.ReceiveOnChange(Json(new { value = new[] { 21, 60 } })));

        Assert.Equal("pear", fruit?.GetString());
        Assert.Equal("[21,60]", range?.GetRawText());
        Assert.Contains("No fruit", list.Markup);
    }

    [Fact]
    public async Task BindsTheCurrencyAmountAsAnExactDecimal()
    {
        await using var context = Create();
        decimal? total = null;
        var cut = context.Render<WarCurrencyInput>(p => p
            .Bind(c => c.Amount, total, next => total = next));

        await cut.InvokeAsync(() => cut.Instance.ReceiveOnChange(
            JsonDocument.Parse("{\"value\":1234567890.12}").RootElement));
        Assert.Equal(1234567890.12m, total);

        await cut.InvokeAsync(() => cut.Instance.ReceiveOnChange(
            JsonDocument.Parse("{\"value\":0.1}").RootElement));
        Assert.Equal(0.1m, total);

        await cut.InvokeAsync(() => cut.Instance.ReceiveOnChange(
            JsonDocument.Parse("{\"value\":null}").RootElement));
        Assert.Null(total);
    }

    [Fact]
    public async Task BindsTheInputGroupText()
    {
        await using var context = Create();
        string? value = null;
        var cut = context.Render<WarInputGroup>(p => p
            .Bind(c => c.Value, value, next => value = next)
            .Add(c => c.StartContent, Text("https://")));

        await cut.InvokeAsync(() => cut.Instance.ReceiveOnChange(Json(new { value = "warui.dev" })));

        Assert.Equal("warui.dev", value);
        Assert.Contains("slot=\"start\"", cut.Markup);
    }

    [Fact]
    public async Task BindsTheUploaderIdsAndRendersItsTemplate()
    {
        await using var context = Create();
        JsonElement? files = null;
        var cut = context.Render<WarFileUploader>(p => p
            .Bind(c => c.Value, files, next => files = next)
            .AddChildContent("<span slot=\"item-a.txt\">Mine</span>"));

        await cut.InvokeAsync(() => cut.Instance.ReceiveOnChange(Json(new { value = new[] { "srv-1" } })));

        Assert.Equal("[\"srv-1\"]", files?.GetRawText());
        Assert.Contains("item-a.txt", cut.Markup);
    }

    [Fact]
    public async Task BindsTheLightboxAndTourOpenState()
    {
        await using var context = Create();
        bool? viewing = true;
        bool? touring = true;
        var lightbox = context.Render<WarLightbox>(p => p
            .Bind(c => c.Opened, viewing, next => viewing = next));
        var tour = context.Render<WarTour>(p => p
            .Bind(c => c.Opened, touring, next => touring = next)
            .Add(c => c.FooterContent, Text("Footer")));

        await lightbox.InvokeAsync(() => lightbox.Instance.ReceiveModelOpened(Json(new { open = false })));
        await tour.InvokeAsync(() => tour.Instance.ReceiveModelOpened(Json(new { open = false })));

        Assert.False(viewing);
        Assert.False(touring);
        Assert.Contains("Footer", tour.Markup);
    }

    [Fact]
    public async Task BindsTheOpenStateOfTheMenusAndTheDial()
    {
        await using var context = Create();
        bool? dropdown = false;
        bool? split = false;
        bool? dial = false;
        var first = context.Render<WarDropdownButton>(p => p
            .Bind(c => c.Open, dropdown, next => dropdown = next));
        var second = context.Render<WarSplitButton>(p => p
            .Bind(c => c.Open, split, next => split = next));
        var third = context.Render<WarSpeedDial>(p => p
            .Bind(c => c.Open, dial, next => dial = next));

        await first.InvokeAsync(() => first.Instance.ReceiveModelOpen(Json(new { open = true })));
        await second.InvokeAsync(() => second.Instance.ReceiveModelOpen(Json(new { open = true })));
        await third.InvokeAsync(() => third.Instance.ReceiveModelOpen(Json(new { open = true })));

        Assert.True(dropdown);
        Assert.True(split);
        Assert.True(dial);
    }

    [Fact]
    public async Task BindsTheAnchorSection()
    {
        await using var context = Create();
        string? section = "intro";
        var cut = context.Render<WarAnchor>(p => p
            .Bind(c => c.Value, section, next => section = next)
            .Add(c => c.HeaderContent, Text("Contents")));

        await cut.InvokeAsync(() => cut.Instance.ReceiveModelValue(Json("usage")));

        Assert.Equal("usage", section);
        Assert.Contains("Contents", cut.Markup);
    }

    [Fact]
    public async Task BindsTheSplitterSizesFromTheResizeEvent()
    {
        await using var context = Create();
        JsonElement? sizes = null;
        var cut = context.Render<WarSplitter>(p => p
            .Bind(c => c.Sizes, sizes, next => sizes = next));

        await cut.InvokeAsync(() => cut.Instance.ReceiveOnResize(Json(new { sizes = new[] { "35%", "65%" }, cause = "pointer" })));

        Assert.Equal("[\"35%\",\"65%\"]", sizes?.GetRawText());
    }

    [Fact]
    public async Task BindsTheCarouselActiveIndexAndNavigatesFromCSharp()
    {
        await using var context = Create();
        double? index = 0;
        bool? autoplay = false;
        var settled = 0;
        var cut = context.Render<WarCarousel>(p => p
            .Bind(c => c.ActiveIndex, index, next => index = next)
            .Bind(c => c.Autoplay, autoplay, next => autoplay = next)
            .Add(c => c.OnSlideChange, _ => settled++));

        await cut.InvokeAsync(() => cut.Instance.ReceiveOnSlideChange(Json(new { index = 2, cause = "drag" })));
        await cut.InvokeAsync(() => cut.Instance.ReceiveOnAutoplayChange(Json(new { playing = true })));
        await cut.InvokeAsync(() => cut.Instance.GoToAsync(1));
        await cut.InvokeAsync(() => cut.Instance.NextAsync());

        Assert.Equal(2d, index);
        Assert.True(autoplay);
        Assert.Equal(1, settled);
        var calls = context.JSInterop.Invocations["call"].ToList();
        Assert.Equal(new object?[] { "goTo", "next" }, calls.Select(c => c.Arguments[1]).ToArray());
    }

    [Fact]
    public async Task MapsTheMasonryMethodsToTheElementAndHearsItsEvents()
    {
        await using var context = Create();
        var layouts = 0;
        var cut = context.Render<WarMasonry>(p => p
            .Add(c => c.Columns, 3d)
            .Add(c => c.OnLayout, _ => layouts++));

        await cut.InvokeAsync(() => cut.Instance.ReceiveOnLayout(Json(new { columns = 3 })));
        await cut.InvokeAsync(() => cut.Instance.LayoutAsync());
        await cut.InvokeAsync(() => cut.Instance.AppendItemsAsync(Json(new[] { new { id = 9, title = "Nine" } })));
        await cut.InvokeAsync(() => cut.Instance.RemoveItemAsync("9"));
        await cut.InvokeAsync(() => cut.Instance.ReorderAsync(0, 2));

        Assert.Equal(1, layouts);
        var calls = context.JSInterop.Invocations["call"].ToList();
        Assert.Equal(
            new object?[] { "layout", "appendItems", "removeItem", "reorder" },
            calls.Select(c => c.Arguments[1]).ToArray());
        Assert.Equal(new object?[] { 0, 2 }, (object?[])calls[3].Arguments[2]!);
    }

    [Fact]
    public async Task DisposingTheCarouselAfterTheCircuitDroppedDoesNotThrow()
    {
        await using var context = Create();
        var cut = context.Render<WarCarousel>();
        var exception = await Record.ExceptionAsync(() => cut.Instance.DisposeAsync().AsTask());
        Assert.Null(exception);
    }
}
