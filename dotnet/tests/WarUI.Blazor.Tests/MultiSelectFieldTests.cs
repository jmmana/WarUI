using System.ComponentModel.DataAnnotations;
using System.Linq.Expressions;
using System.Text.Json;
using Bunit;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Forms;
using WarUI.Blazor.Generated;
using Xunit;

namespace WarUI.Blazor.Tests;

public sealed class MultiSelectFieldTests : IDisposable
{
    private readonly BunitContext context = new();
    private readonly BunitJSModuleInterop module;
    private readonly Model model = new();
    private readonly EditContext editContext;
    private int changes;

    private sealed class Model
    {
        [Required, MinLength(2, ErrorMessage = "Pick two regions.")]
        public List<string>? Regions { get; set; }
    }

    private enum Region { North, South }

    public MultiSelectFieldTests()
    {
        module = context.JSInterop.SetupModule("./_content/WarUI.Blazor/warui-interop.js");
        foreach (var name in new[] { "attach", "setProperties", "detach", "watchValidity", "setFieldState" })
            module.SetupVoid(name, _ => true).SetVoidResult();
        context.SetRendererInfo(new RendererInfo("Server", isInteractive: true));
        editContext = new EditContext(model);
        editContext.EnableDataAnnotationsValidation(context.Services);
        editContext.OnFieldChanged += (_, _) => changes++;
    }

    public void Dispose() => context.Dispose();

    private IRenderedComponent<WarMultiSelectField<string>> Render(string? name = null)
    {
        var form = context.Render<EditForm>(parameters => parameters
            .Add(component => component.EditContext, editContext)
            .Add(component => component.ChildContent, (RenderFragment<EditContext>)(_ => builder =>
            {
                builder.OpenComponent<WarMultiSelectField<string>>(0);
                builder.AddAttribute(1, "Values", model.Regions);
                builder.AddAttribute(2, "ValuesExpression", (Expression<Func<List<string>?>>)(() => model.Regions));
                builder.AddAttribute(3, "ValuesChanged",
                    EventCallback.Factory.Create<List<string>?>(this, values => model.Regions = values));
                builder.AddAttribute(4, "Name", name);
                builder.AddAttribute(5, "Label", "Regions");
                builder.CloseComponent();
            })));
        return form.FindComponent<WarMultiSelectField<string>>();
    }

    private static Task Choose<TItem>(IRenderedComponent<WarMultiSelectField<TItem>> field, string json)
    {
        var inner = field.FindComponent<WarMultiSelect>();
        var detail = JsonDocument.Parse($"{{\"value\":{json}}}").RootElement;
        return inner.InvokeAsync(() => inner.Instance.ReceiveOnChange(detail));
    }

    private string SentValue() => ((JsonElement)((IReadOnlyDictionary<string, object?>)
        module.Invocations["setProperties"].Last().Arguments[1]!)["value"]!).GetRawText();

    [Fact]
    public async Task BindsATypedListAndValidatesItWithDataAnnotations()
    {
        var field = Render();
        await Choose(field, "[\"eu\"]");
        Assert.Equal(["eu"], model.Regions!);
        Assert.Equal("Pick two regions.", field.Find(".validation-message").TextContent);
        await Choose(field, "[\"eu\",\"us\"]");
        Assert.Empty(editContext.GetValidationMessages());
        await field.InvokeAsync(() => Assert.True(editContext.Validate()));
    }

    [Fact]
    public async Task GivesAnEmptyListNotNullOnceTheUserChoosesNothing()
    {
        var field = Render();
        Assert.Null(model.Regions);
        Assert.Equal("[]", SentValue());
        await Choose(field, "[\"eu\"]");
        await Choose(field, "[]");
        Assert.Empty(model.Regions!);
        await field.InvokeAsync(() => Assert.False(editContext.Validate()));
    }

    [Fact]
    public async Task DoesNotCountTheValueItWroteAsAChange()
    {
        model.Regions = ["eu"];
        var field = Render();
        await Choose(field, "[\"eu\"]");
        Assert.Equal(0, changes);
        Assert.False(editContext.IsModified());
    }

    [Fact]
    public async Task SendsTheFieldStateToTheElement()
    {
        var field = Render();
        await Choose(field, "[\"eu\"]");
        field.WaitForAssertion(() =>
        {
            var state = module.Invocations["setFieldState"].Last().Arguments;
            Assert.Contains("invalid", (string[])state[2]!);
            Assert.Equal(true, state[3]);
            Assert.Equal(field.Find("div[id]").Id, state[4]);
        });
    }

    [Fact]
    public async Task BindsNumbersAndEnumsAndLeavesOutWhatDoesNotFit()
    {
        List<int>? numbers = null;
        List<Region>? regions = null;
        var numberField = context.Render<WarMultiSelectField<int>>(parameters => parameters
            .Add(component => component.ValuesChanged, values => numbers = values));
        var enumField = context.Render<WarMultiSelectField<Region>>(parameters => parameters
            .Add(component => component.ValuesChanged, values => regions = values));
        await Choose(numberField, "[1,\"two\",3]");
        await Choose(enumField, "[\"South\",\"Elsewhere\"]");
        Assert.Equal([1, 3], numbers!);
        Assert.Equal([Region.South], regions!);
    }

    [Fact]
    public void PostsItsValuesByNameOnlyWhileNotInteractive()
    {
        model.Regions = ["eu", "us"];
        Assert.Empty(Render("Regions").FindAll("input"));
        context.Renderer.SetRendererInfo(new RendererInfo("Static", isInteractive: false));
        var inputs = Render("Regions").FindAll("input[type=hidden][name=Regions]");
        Assert.Equal(["eu", "us"], inputs.Select(input => input.GetAttribute("value")));
    }
}
