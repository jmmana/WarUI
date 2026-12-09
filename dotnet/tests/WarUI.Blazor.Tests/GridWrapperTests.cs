using System.Text.Json;
using Bunit;
using Microsoft.AspNetCore.Components;
using WarUI.Blazor.Generated;
using Xunit;

namespace WarUI.Blazor.Tests;

public sealed class GridWrapperTests
{
    [Fact]
    public async Task SendsGridPropertiesAndForwardsEvents()
    {
        using var context = new BunitContext();
        var module = context.JSInterop.SetupModule("./_content/WarUI.Blazor/warui-interop.js");
        module.SetupVoid("attach", _ => true).SetVoidResult();
        module.SetupVoid("setProperties", _ => true).SetVoidResult();
        module.SetupVoid("detach", _ => true).SetVoidResult();

        int? page = null;
        var rows = JsonSerializer.SerializeToElement(new[] { new { name = "Ada" } });
        var wrapper = context.Render<WarGrid>(parameters => parameters
            .Add(grid => grid.RowData, rows)
            .Add(grid => grid.PageSize, 20)
            .Add(grid => grid.Filterable, true)
            .Add(grid => grid.SelectionMode, "single")
            .Add(grid => grid.Caption, "People")
            .Add(grid => grid.ColumnVirtualization, JsonSerializer.SerializeToElement(true))
            .Add(grid => grid.OnPageChange,
                EventCallback.Factory.Create<JsonElement>(this, detail =>
                {
                    page = detail.GetProperty("pageIndex").GetInt32();
                })));

        Assert.True(wrapper.Find("war-grid").HasAttribute("filterable"));
        Assert.Contains(module.Invocations, invocation => invocation.Identifier == "setProperties" &&
            invocation.Arguments[1] is IReadOnlyDictionary<string, object?> properties &&
            properties["pageSize"] is 20d && properties.ContainsKey("columnVirtualization") && properties["selectionMode"] is "single");
        await wrapper.InvokeAsync(() => wrapper.Instance.ReceiveOnPageChange(
            JsonSerializer.SerializeToElement(new { pageIndex = 2 })));
        Assert.Equal(2, page);
    }
}
