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

    private sealed class Choice
    {
        public JsonElement? Value { get; set; }
    }

    [Fact]
    public async Task ChipGroupSelectionReachesValueChangedAndTheEditContext()
    {
        using var context = new BunitContext();
        var module = context.JSInterop.SetupModule("./_content/WarUI.Blazor/warui-interop.js");
        module.SetupVoid("attach", _ => true).SetVoidResult();
        module.SetupVoid("setProperties", _ => true).SetVoidResult();
        module.SetupVoid("detach", _ => true).SetVoidResult();

        var model = new Choice();
        var editContext = new EditContext(model);
        var field = new FieldIdentifier(model, nameof(model.Value));
        FieldIdentifier? changed = null;
        editContext.OnFieldChanged += (_, args) => changed = args.FieldIdentifier;

        var wrapper = context.Render<CascadingValue<EditContext>>(parameters => parameters
            .Add(cascade => cascade.Value, editContext)
            .AddChildContent<WarChipGroup>(group => group
                .Add(component => component.ValueExpression, (Expression<Func<JsonElement?>>)(() => model.Value))
                .Add(component => component.ValueChanged, (JsonElement? value) => model.Value = value)))
            .FindComponent<WarChipGroup>();

        var attach = module.Invocations.Single(invocation => invocation.Identifier == "attach");
        var guarded = (IReadOnlyDictionary<string, string>)attach.Arguments[3]!;
        Assert.Equal(nameof(WarChipGroup.ReceiveValue1), guarded["war-selection-change"]);

        var detail = JsonSerializer.SerializeToElement(new { value = new[] { "a", "b" }, mode = "multiple" });
        await wrapper.InvokeAsync(() => wrapper.Instance.ReceiveValue1(detail));

        Assert.Equal("[\"a\",\"b\"]", model.Value!.Value.GetRawText());
        Assert.Equal(field, changed);
    }

    [Fact]
    public async Task ToggleStatesReachTheirChangedCallbacksAndTheEditContext()
    {
        using var context = new BunitContext();
        var module = context.JSInterop.SetupModule("./_content/WarUI.Blazor/warui-interop.js");
        module.SetupVoid("attach", _ => true).SetVoidResult();
        module.SetupVoid("setProperties", _ => true).SetVoidResult();
        module.SetupVoid("detach", _ => true).SetVoidResult();

        var model = new Toggles();
        var editContext = new EditContext(model);
        var changed = new List<string>();
        editContext.OnFieldChanged += (_, args) => changed.Add(args.FieldIdentifier.FieldName);
        Expression<Func<bool?>> accepted = () => model.Accepted;
        Expression<Func<bool?>> muted = () => model.Muted;
        Expression<Func<bool?>> bold = () => model.Bold;
        Expression<Func<string?>> all = () => model.All;

        var checkbox = context.Render<CascadingValue<EditContext>>(parameters => parameters
            .Add(cascade => cascade.Value, editContext)
            .AddChildContent<WarCheckbox>(child => child
                .Add(component => component.CheckedExpression, accepted)
                .Add(component => component.CheckedChanged, (bool? value) => model.Accepted = value)))
            .FindComponent<WarCheckbox>();
        var attach = module.Invocations.Single(invocation => invocation.Identifier == "attach");
        var guarded = (IReadOnlyDictionary<string, string>)attach.Arguments[3]!;
        Assert.Equal(nameof(WarCheckbox.ReceiveState), guarded["war-change"]);
        await checkbox.InvokeAsync(() => checkbox.Instance.ReceiveState(
            JsonSerializer.SerializeToElement(new { @checked = true, value = "on" })));

        var toggle = context.Render<CascadingValue<EditContext>>(parameters => parameters
            .Add(cascade => cascade.Value, editContext)
            .AddChildContent<WarSwitch>(child => child
                .Add(component => component.CheckedExpression, muted)
                .Add(component => component.CheckedChanged, (bool? value) => model.Muted = value)))
            .FindComponent<WarSwitch>();
        await toggle.InvokeAsync(() => toggle.Instance.ReceiveState(
            JsonSerializer.SerializeToElement(new { @checked = true })));

        var button = context.Render<CascadingValue<EditContext>>(parameters => parameters
            .Add(cascade => cascade.Value, editContext)
            .AddChildContent<WarToggleButton>(child => child
                .Add(component => component.PressedExpression, bold)
                .Add(component => component.PressedChanged, (bool? value) => model.Bold = value)))
            .FindComponent<WarToggleButton>();
        await button.InvokeAsync(() => button.Instance.ReceiveState(
            JsonSerializer.SerializeToElement(new { pressed = true })));

        var tri = context.Render<CascadingValue<EditContext>>(parameters => parameters
            .Add(cascade => cascade.Value, editContext)
            .AddChildContent<WarTriStateCheckbox>(child => child
                .Add(component => component.StateExpression, all)
                .Add(component => component.StateChanged, (string? value) => model.All = value)))
            .FindComponent<WarTriStateCheckbox>();
        await tri.InvokeAsync(() => tri.Instance.ReceiveState(
            JsonSerializer.SerializeToElement(new { state = "indeterminate" })));

        // The element raises the event again for a written state: nothing to report.
        await tri.InvokeAsync(() => tri.Instance.ReceiveState(
            JsonSerializer.SerializeToElement(new { state = "indeterminate" })));

        Assert.True(model.Accepted);
        Assert.True(model.Muted);
        Assert.True(model.Bold);
        Assert.Equal("indeterminate", model.All);
        Assert.Equal(new[] { "Accepted", "Muted", "Bold", "All" }, changed);
    }

    private sealed class Toggles
    {
        public bool? Accepted { get; set; }
        public bool? Muted { get; set; }
        public bool? Bold { get; set; }
        public string? All { get; set; }
    }
}
