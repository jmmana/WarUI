using System.Linq.Expressions;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Forms;
using Microsoft.AspNetCore.Components.Rendering;
using Microsoft.JSInterop;
using WarUI.Blazor.Generated;

namespace WarUI.Blazor;

/// <summary>
/// A <see cref="WarMultiSelect"/> bound to a typed list (<c>@bind-Values</c>): strings,
/// numbers or enums, validated by the <see cref="EditForm"/> it is in. It takes every
/// parameter of <see cref="WarMultiSelect"/>; its <c>Value</c> comes from <c>Values</c>.
/// </summary>
/// <remarks>
/// A null list means nothing was chosen yet. Once the user changes the selection the
/// list is never null: choosing nothing gives an empty list.
/// </remarks>
public sealed class WarMultiSelectField<TItem> : WarMultiSelect, IAsyncDisposable
{
    private static readonly JsonSerializerOptions Json =
        new(JsonSerializerDefaults.Web) { Converters = { new JsonStringEnumConverter() } };

    private readonly string messageId = $"war-field-{Guid.NewGuid():N}";
    private WarFieldValidity? validity;
    private EditContext? watched;
    private string[] appliedClasses = [];
    private (string Classes, string Messages)? applied;

    [Parameter] public List<TItem>? Values { get; set; }
    [Parameter] public EventCallback<List<TItem>?> ValuesChanged { get; set; }
    [Parameter] public Expression<Func<List<TItem>?>>? ValuesExpression { get; set; }

    [CascadingParameter] private EditContext? Form { get; set; }

    private FieldIdentifier? Field =>
        ValuesExpression is null ? null : FieldIdentifier.Create(ValuesExpression);

    private static string Format(TItem item) =>
        JsonSerializer.SerializeToElement(item, Json) is { ValueKind: JsonValueKind.String } text
            ? text.GetString()!
            : JsonSerializer.Serialize(item, Json);

    // An item the element lets the user create may not fit TItem: it is left out.
    private static List<TItem> Read(JsonElement? value)
    {
        var items = new List<TItem>();
        if (value is not { ValueKind: JsonValueKind.Array } array) return items;
        foreach (var entry in array.EnumerateArray())
        {
            try
            {
                if (entry.Deserialize<TItem>(Json) is { } item) items.Add(item);
            }
            catch (JsonException)
            {
                // Not a TItem.
            }
        }
        return items;
    }

    private async Task OnElementValue(JsonElement? value)
    {
        var next = Read(value);
        // The element also reports the values written to it: those are not a change.
        if (next.SequenceEqual(Values ?? [])) return;
        Values = next;
        await ValuesChanged.InvokeAsync(next);
        if (Form is not null && Field is { } field) Form.NotifyFieldChanged(field);
    }

    protected override void OnParametersSet()
    {
        // Always a list, so that setting Values back to null empties the element.
        Value = JsonSerializer.SerializeToElement(Values ?? [], Json);
        ValueChanged = EventCallback.Factory.Create<JsonElement?>(this, OnElementValue);
        if (ReferenceEquals(watched, Form)) return;
        Unsubscribe();
        watched = Form;
        if (watched is not null) watched.OnValidationStateChanged += OnValidationStateChanged;
    }

    protected override void BuildRenderTree(RenderTreeBuilder builder)
    {
        base.BuildRenderTree(builder);
        if (!RendererInfo.IsInteractive && Name is { } name) AddPostedValues(builder, name);
        if (ValuesExpression is null || Form is null) return;
        builder.OpenElement(100, "div");
        builder.AddAttribute(101, "id", messageId);
        builder.OpenComponent<ValidationMessage<List<TItem>?>>(102);
        builder.AddComponentParameter(103, nameof(ValidationMessage<List<TItem>?>.For), ValuesExpression);
        builder.CloseComponent();
        builder.CloseElement();
    }

    // What a static form posts, with no element in the browser to do it.
    private void AddPostedValues(RenderTreeBuilder builder, string name)
    {
        foreach (var item in Values ?? [])
        {
            builder.OpenElement(110, "input");
            builder.AddAttribute(111, "type", "hidden");
            builder.AddAttribute(112, "name", name);
            builder.AddAttribute(113, "value", Format(item));
            builder.CloseElement();
        }
    }

    private void Unsubscribe()
    {
        if (watched is not null) watched.OnValidationStateChanged -= OnValidationStateChanged;
    }

    private void OnValidationStateChanged(object? sender, ValidationStateChangedEventArgs args) =>
        _ = InvokeAsync(StateHasChanged);

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        await base.OnAfterRenderAsync(firstRender);
        if (Browser is not { } browser) return;
        await ShowStateAsync(browser);
        validity ??= new(() => _ = InvokeAsync(StateHasChanged));
        validity.ClassFor(Form, ValuesExpression);
        await validity.WatchAsync(browser, Element);
    }

    // Classes are added and removed one by one, so those of other code stay.
    private async ValueTask ShowStateAsync(IJSObjectReference browser)
    {
        if (Form is null || Field is not { } field) return;
        var classes = Form.FieldCssClass(field).Split(' ', StringSplitOptions.RemoveEmptyEntries);
        var messages = string.Join('\n', Form.GetValidationMessages(field));
        var state = (string.Join(' ', classes), messages);
        if (applied == state) return;
        applied = state;
        var previous = appliedClasses;
        appliedClasses = classes;
        await browser.InvokeVoidAsync("setFieldState", Element, previous, classes, messages.Length > 0, messageId);
    }

    public new async ValueTask DisposeAsync()
    {
        Unsubscribe();
        validity?.Dispose();
        await base.DisposeAsync();
    }
}
