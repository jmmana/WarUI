using System.Globalization;
using System.Linq.Expressions;
using Bunit;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Forms;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.JSInterop;
using WarUI.Blazor.Generated;
using Xunit;

namespace WarUI.Blazor.Tests;

public sealed class ElementValidatorTests : IDisposable
{
    private const string Watch = "watchValidity";
    private readonly BunitContext context = new();
    private readonly BunitJSModuleInterop module;
    private readonly Model model = new();
    private readonly EditContext editContext;
    private string? pendingMessage;
    private bool isShown = true;

    private sealed class Model
    {
        public string? Value { get; set; } = "initial";
    }

    public ElementValidatorTests()
    {
        module = context.JSInterop.SetupModule("./_content/WarUI.Blazor/warui-interop.js");
        foreach (var name in new[] { "attach", "setProperties", "detach", Watch })
            module.SetupVoid(name, _ => true).SetVoidResult();
        editContext = new EditContext(model);
    }

    public void Dispose() => context.Dispose();

    private RenderFragment<EditContext> Content(bool isOptedIn) => _ => builder =>
    {
        if (isOptedIn)
        {
            builder.OpenComponent<WarElementValidator>(0);
            builder.AddAttribute(1, nameof(WarElementValidator.PendingMessage), pendingMessage);
            builder.CloseComponent();
        }
        if (!isShown) return;
        builder.OpenComponent<WarFixture>(2);
        builder.AddAttribute(3, nameof(WarFixture.Value), model.Value);
        builder.AddAttribute(4, nameof(WarFixture.ValueExpression), (Expression<Func<string?>>)(() => model.Value));
        builder.CloseComponent();
    };

    private IRenderedComponent<EditForm> Render(bool isOptedIn = true) =>
        context.Render<EditForm>(parameters => parameters
            .Add(form => form.EditContext, editContext)
            .Add(form => form.ChildContent, Content(isOptedIn)));

    // What the browser is handed, and calls Report on.
    private object Receiver()
    {
        var reference = module.Invocations[Watch].Single().Arguments[1]!;
        return reference.GetType().GetProperty("Value")!.GetValue(reference)!;
    }

    private static void Call(object receiver, string message, bool isPending) =>
        receiver.GetType().GetMethod("Report")!.Invoke(receiver, [message, isPending]);

    private Task Report(IRenderedComponent<EditForm> form, string message, bool isPending = false) =>
        form.InvokeAsync(() => Call(Receiver(), message, isPending));

    private async Task<bool> Submit(IRenderedComponent<EditForm> form)
    {
        var isValid = false;
        await form.InvokeAsync(() => isValid = editContext.Validate());
        return isValid;
    }

    private IEnumerable<string> Messages => editContext.GetValidationMessages();

    [Fact]
    public async Task ChangesNothingWithoutTheValidator()
    {
        var form = Render(isOptedIn: false);
        Assert.False(form.Find("war-fixture").HasAttribute("class"));
        Assert.Empty(module.Invocations[Watch]);
        Assert.True(await Submit(form));
    }

    [Fact]
    public async Task ShowsTheElementMessageOnSubmitAndClearsItWhenValid()
    {
        var form = Render();
        await Report(form, "Please fill in this field.");
        Assert.Empty(Messages);
        Assert.False(await Submit(form));
        Assert.Equal("Please fill in this field.", form.Find(".validation-message").TextContent);
        Assert.Contains("invalid", form.Find("war-fixture").GetAttribute("class"));

        await Report(form, "");
        Assert.Empty(Messages);
        Assert.Equal("valid", form.Find("war-fixture").GetAttribute("class"));
        Assert.True(await Submit(form));
    }

    [Fact]
    public async Task ShowsTheMessageOfAChangedFieldBeforeAnySubmit()
    {
        var form = Render();
        await form.InvokeAsync(() => editContext.NotifyFieldChanged(editContext.Field(nameof(Model.Value))));
        await Report(form, "Select at most 1 options.");
        Assert.Equal("Select at most 1 options.", Assert.Single(Messages));
        Assert.Contains("modified", form.Find("war-fixture").GetAttribute("class"));
    }

    [Fact]
    public async Task BlocksASubmitWhileCheckingWithoutLookingInvalidBefore()
    {
        var form = Render();
        await Report(form, "", isPending: true);
        Assert.Empty(Messages);
        Assert.False(await Submit(form));
        Assert.Equal("Still checking.", Assert.Single(Messages));
        await Report(form, "");
        Assert.Empty(Messages);
    }

    [Theory]
    [InlineData("en", null, "Still checking.")]
    [InlineData("es", null, "Aún se está comprobando.")]
    [InlineData("es", "Espere.", "Espere.")]
    public async Task LocalisesThePendingMessage(string culture, string? custom, string expected)
    {
        pendingMessage = custom;
        var form = Render();
        await Report(form, "", isPending: true);
        await form.InvokeAsync(() =>
        {
            var previous = CultureInfo.CurrentUICulture;
            CultureInfo.CurrentUICulture = new CultureInfo(culture);
            editContext.Validate();
            CultureInfo.CurrentUICulture = previous;
        });
        Assert.Equal(expected, Assert.Single(Messages));
    }

    [Fact]
    public async Task DropsItsMessageAndIgnoresLateReportsOnceDisposed()
    {
        var form = Render();
        await Report(form, "", isPending: true);
        Assert.False(await Submit(form));
        var receiver = Receiver();

        isShown = false;
        form.Render(parameters => parameters.Add(component => component.ChildContent, Content(true)));
        form.WaitForAssertion(() => Assert.Empty(Messages));
        await form.InvokeAsync(() => Call(receiver, "late", false));
        Assert.Empty(Messages);
        Assert.True(await Submit(form));
    }

    [Fact]
    public async Task KeepsTheUsersValueWhenValidationRendersAgain()
    {
        var form = Render();
        var wrapper = form.FindComponent<WarFixture>();
        await wrapper.InvokeAsync(() => wrapper.Instance.ReceiveOnChange(new WarFixtureChangeDetail("typed")));
        await Report(form, "Not today");
        var properties = (IReadOnlyDictionary<string, object?>)module.Invocations["setProperties"].Last().Arguments[1]!;
        Assert.Equal("typed", properties["value"]);
    }

    [Fact]
    public async Task PrerendersWithoutCallingTheBrowser()
    {
        var services = new ServiceCollection().AddSingleton<IJSRuntime>(new NoBrowser()).BuildServiceProvider();
        await using var renderer = new HtmlRenderer(services, new LoggerFactory());
        var html = await renderer.Dispatcher.InvokeAsync(async () =>
        {
            var parameters = ParameterView.FromDictionary(new Dictionary<string, object?>
            {
                [nameof(EditForm.EditContext)] = editContext,
                [nameof(EditForm.ChildContent)] = Content(true),
            });
            return (await renderer.RenderComponentAsync<EditForm>(parameters)).ToHtmlString();
        });
        Assert.Contains("<war-fixture class=\"valid\"", html);
        Assert.Empty(Messages);
    }

    [Fact]
    public void RefusesToBeOutsideAnEditForm() =>
        Assert.Throws<InvalidOperationException>(() => context.Render<WarElementValidator>());

    private sealed class NoBrowser : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            throw new InvalidOperationException("No browser while prerendering.");

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken token, object?[]? args) =>
            InvokeAsync<TValue>(identifier, args);
    }
}
