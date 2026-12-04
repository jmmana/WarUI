using System.Reflection;
using System.Text.Json;
using Bunit;
using Microsoft.AspNetCore.Components;
using WarUI.Blazor.Generated;
using Xunit;

namespace WarUI.Blazor.Tests;

public sealed class RatingWrapperTests
{
    [Theory]
    [InlineData("Value")]
    [InlineData("Max")]
    [InlineData("AllowHalf")]
    [InlineData("Readonly")]
    [InlineData("Disabled")]
    [InlineData("OnChange")]
    public void ExposesTypedParameters(string name)
    {
        var property = typeof(WarRating).GetProperty(name);
        Assert.NotNull(property);
        Assert.NotNull(property!.GetCustomAttribute<ParameterAttribute>());
    }

    [Fact]
    public async Task ForwardsChangesAndDisposesTheJsModule()
    {
        using var context = new BunitContext();
        var module = context.JSInterop.SetupModule("./_content/WarUI.Blazor/warui-interop.js");
        module.SetupVoid("attach", _ => true).SetVoidResult();
        module.SetupVoid("setProperties", _ => true).SetVoidResult();
        module.SetupVoid("detach", _ => true).SetVoidResult();

        var received = new List<JsonElement>();
        var cut = context.Render<WarRating>(parameters => parameters
            .Add(p => p.Max, JsonSerializer.SerializeToElement(5))
            .Add(p => p.OnChange, EventCallback.Factory.Create<JsonElement>(this, detail => received.Add(detail))));

        await cut.Instance.ReceiveOnChange(JsonSerializer.SerializeToElement(new { value = 4 }));
        Assert.Equal(4, received.Single().GetProperty("value").GetInt32());

        await cut.Instance.DisposeAsync();
        Assert.Single(module.Invocations, i => i.Identifier == "detach");
    }
}
