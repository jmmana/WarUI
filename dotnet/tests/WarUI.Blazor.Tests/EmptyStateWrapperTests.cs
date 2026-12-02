using System.Text.Json;
using Bunit;
using Microsoft.AspNetCore.Components;
using WarUI.Blazor.Generated;
using Xunit;

namespace WarUI.Blazor.Tests;

public sealed class EmptyStateWrapperTests
{
    [Fact]
    public async Task RendersDisplayParametersAndFragmentsAndForwardsActions()
    {
        using var context = new BunitContext();
        var module = context.JSInterop.SetupModule("./_content/WarUI.Blazor/warui-interop.js");
        module.SetupVoid("attach", _ => true).SetVoidResult();
        module.SetupVoid("setProperties", _ => true).SetVoidResult();
        module.SetupVoid("detach", _ => true).SetVoidResult();

        string? action = null;
        JsonElement? type = JsonSerializer.SerializeToElement("first-use");
        var wrapper = context.Render<WarEmptyState>(parameters => parameters
            .Add(component => component.Type, type)
            .Add(component => component.Title, "Empty reports")
            .Add(component => component.BodyContent, (RenderFragment)(builder => builder.AddContent(0, "Check the filter.")))
            .Add(component => component.OnAction,
                EventCallback.Factory.Create<JsonElement>(this, detail =>
                {
                    action = detail.GetProperty("action").GetString();
                })));

        Assert.Equal("Empty reports", wrapper.Find("war-empty-state").GetAttribute("title"));
        Assert.Equal("Check the filter.", wrapper.Find("[slot=body]").TextContent);
        Assert.Contains(module.Invocations, invocation => invocation.Identifier == "setProperties" &&
            invocation.Arguments[1] is IReadOnlyDictionary<string, object?> properties &&
            properties["type"] is JsonElement preset && preset.GetString() == "first-use");
        await wrapper.InvokeAsync(() => wrapper.Instance.ReceiveOnAction(
            JsonSerializer.SerializeToElement(new { action = "create", source = "user" })));
        Assert.Equal("create", action);
    }
}
