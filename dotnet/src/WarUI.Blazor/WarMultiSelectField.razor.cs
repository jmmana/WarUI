using System.Linq.Expressions;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Forms;
using Microsoft.JSInterop;
using WarUI.Blazor.Generated;

namespace WarUI.Blazor;

/// <summary>
/// A <see cref="WarMultiSelect"/> bound to a typed list (<c>@bind-Values</c>): strings,
/// numbers or enums, validated by the <see cref="EditForm"/> it is in. Every other
/// parameter of <see cref="WarMultiSelect"/> can be set on it too.
/// </summary>
/// <remarks>
/// A null list means nothing was chosen yet. Once the user changes the selection the
/// list is never null: choosing nothing gives an empty list.
/// </remarks>
public sealed partial class WarMultiSelectField<TItem> : IAsyncDisposable
{
    private static readonly JsonSerializerOptions Json =
        new(JsonSerializerDefaults.Web) { Converters = { new JsonStringEnumConverter() } };

    private readonly string messageId = $"war-field-{Guid.NewGuid():N}";
    private WarMultiSelect? inner;
    private IJSObjectReference? module;
    private WarFieldValidity? validity;
    private EditContext? watched;
    private string[] appliedClasses = [];
    private (string Classes, bool IsInvalid)? applied;

    [Inject] private IJSRuntime JS { get; set; } = default!;

    [Parameter] public List<TItem>? Values { get; set; }
    [Parameter] public EventCallback<List<TItem>?> ValuesChanged { get; set; }
    [Parameter] public Expression<Func<List<TItem>?>>? ValuesExpression { get; set; }

    /// <summary>The form field name, also posted by a static (not interactive) form.</summary>
    [Parameter] public string? Name { get; set; }

    [Parameter(CaptureUnmatchedValues = true)]
    public IDictionary<string, object>? AdditionalParameters { get; set; }

    [CascadingParameter] private EditContext? EditContext { get; set; }

    private IDictionary<string, object> ElementParameters
    {
        get
        {
            var parameters = new Dictionary<string, object>(AdditionalParameters ?? new Dictionary<string, object>());
            if (Name is not null) parameters[nameof(WarMultiSelect.Name)] = Name;
            return parameters;
        }
    }

    // Always a list, so that setting Values back to null empties the element.
    private JsonElement? ElementValue => JsonSerializer.SerializeToElement(Values ?? [], Json);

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
        if (EditContext is not null && Field is { } field) EditContext.NotifyFieldChanged(field);
    }

    protected override void OnParametersSet()
    {
        if (ReferenceEquals(watched, EditContext)) return;
        Unsubscribe();
        watched = EditContext;
        if (watched is not null) watched.OnValidationStateChanged += OnValidationStateChanged;
    }

    private void Unsubscribe()
    {
        if (watched is not null) watched.OnValidationStateChanged -= OnValidationStateChanged;
    }

    private void OnValidationStateChanged(object? sender, ValidationStateChangedEventArgs args) =>
        _ = InvokeAsync(StateHasChanged);

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (inner is null) return;
        module ??= await JS.InvokeAsync<IJSObjectReference>("import", "./_content/WarUI.Blazor/warui-interop.js");
        await ShowStateAsync(module, inner.Element);
        await WatchValidityAsync(module, inner.Element);
    }

    // Classes are added and removed one by one, so those of other code stay.
    private async ValueTask ShowStateAsync(IJSObjectReference browser, ElementReference element)
    {
        if (EditContext is null || Field is not { } field) return;
        var classes = EditContext.FieldCssClass(field).Split(' ', StringSplitOptions.RemoveEmptyEntries);
        var isInvalid = EditContext.GetValidationMessages(field).Any();
        var state = (string.Join(' ', classes), isInvalid);
        if (applied == state) return;
        applied = state;
        var previous = appliedClasses;
        appliedClasses = classes;
        await browser.InvokeVoidAsync("setFieldState", element, previous, classes, isInvalid, messageId);
    }

    private async ValueTask WatchValidityAsync(IJSObjectReference browser, ElementReference element)
    {
        validity ??= new(() => _ = InvokeAsync(StateHasChanged));
        validity.ClassFor(EditContext, ValuesExpression);
        await validity.WatchAsync(browser, element);
    }

    public async ValueTask DisposeAsync()
    {
        Unsubscribe();
        validity?.Dispose();
        try
        {
            if (module is not null) await module.DisposeAsync();
        }
        catch (JSDisconnectedException)
        {
            // A disconnected Blazor Server circuit has already lost its DOM.
        }
    }
}
