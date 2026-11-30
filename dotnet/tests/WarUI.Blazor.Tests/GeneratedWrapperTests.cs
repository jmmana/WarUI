using System.Linq.Expressions;
using System.Text.Json;
using Bunit;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Forms;
using WarUI.Blazor.Generated;
using Xunit;

namespace WarUI.Blazor.Tests;

public sealed class GeneratedWrapperTests
{
    private sealed class Model
    {
        public string? Value { get; set; } = "initial";
    }

    [Fact]
    public async Task RendersSlotAndAttributesAndForwardsFormChanges()
    {
        using var context = new BunitContext();
        var module = context.JSInterop.SetupModule("./_content/WarUI.Blazor/warui-interop.js");
        module.SetupVoid("attach", _ => true).SetVoidResult();
        module.SetupVoid("setProperties", _ => true).SetVoidResult();
        module.SetupVoid("detach", _ => true).SetVoidResult();

        var model = new Model();
        var editContext = new EditContext(model);
        var validation = new ValidationMessageStore(editContext);
        var field = new FieldIdentifier(model, nameof(model.Value));
        string? received = null;
        FieldIdentifier? changed = null;
        editContext.OnFieldChanged += (_, args) => changed = args.FieldIdentifier;

        RenderFragment<EditContext> content = _ => builder =>
        {
            builder.OpenComponent<WarFixture>(0);
            builder.AddAttribute(1, nameof(WarFixture.Label), "Fixture label");
            builder.AddAttribute(2, nameof(WarFixture.Active), true);
            builder.AddAttribute(3, nameof(WarFixture.Settings), JsonSerializer.SerializeToElement(new { count = 2 }));
            builder.AddAttribute(4, nameof(WarFixture.Value), model.Value);
            builder.AddAttribute(5, nameof(WarFixture.ValueExpression), (Expression<Func<string?>>)(() => model.Value));
            builder.AddAttribute(6, nameof(WarFixture.ValueChanged),
                EventCallback.Factory.Create<string?>(this, value => model.Value = value));
            builder.AddAttribute(7, nameof(WarFixture.OnChange),
                EventCallback.Factory.Create<WarFixtureChangeDetail>(this, detail => received = detail.Value));
            builder.AddAttribute(8, nameof(WarFixture.ExtraContent), (RenderFragment)(slot => slot.AddContent(0, "Extra slot")));
            builder.CloseComponent();
        };

        var form = context.Render<EditForm>(parameters => parameters
            .Add(component => component.EditContext, editContext)
            .Add(component => component.ChildContent, content));
        var wrapper = form.FindComponent<WarFixture>();
        Assert.Equal("Fixture label", wrapper.Find("war-fixture").GetAttribute("label"));
        Assert.True(wrapper.Find("war-fixture").HasAttribute("active"));
        Assert.Equal("Extra slot", wrapper.Find("[slot=extra]").TextContent);
        Assert.Contains(module.Invocations, invocation => invocation.Identifier == "setProperties" &&
            invocation.Arguments[1] is IReadOnlyDictionary<string, object?> properties &&
            properties["settings"] is JsonElement settings && settings.GetProperty("count").GetInt32() == 2);

        await wrapper.InvokeAsync(() => wrapper.Instance.ReceiveOnChange(new WarFixtureChangeDetail("updated")));
        Assert.Equal("updated", model.Value);
        Assert.Equal("updated", received);
        Assert.Equal(field, changed);

        await form.InvokeAsync(() =>
        {
            validation.Add(field, "A value is required");
            editContext.NotifyValidationStateChanged();
        });
        Assert.Equal("A value is required", form.Find(".validation-message").TextContent);
    }
}
