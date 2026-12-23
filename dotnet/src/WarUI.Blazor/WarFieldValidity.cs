using System.Globalization;
using System.Linq.Expressions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Forms;
using Microsoft.JSInterop;

namespace WarUI.Blazor;

/// <summary>
/// The tie between one control and its field, in forms that hold a
/// <see cref="WarElementValidator"/>: field CSS classes and the element's own messages.
/// </summary>
internal sealed class WarFieldValidity(Action changed) : IDisposable
{
    private EditContext? context;
    private FieldIdentifier field;
    private ValidationMessageStore? store;
    private WarElementValidator? options;
    private DotNetObjectReference<WarFieldValidity>? receiver;
    private string message = "";
    private string published = "";
    private bool pending;
    private bool submitted;
    private bool disposed;

    /// <summary>The classes of the field, or null when not opted in so no attribute is written.</summary>
    public string? ClassFor<T>(EditContext? next, Expression<Func<T>>? expression)
    {
        options = next is not null && next.Properties.TryGetValue(typeof(WarElementValidator), out var value)
            ? value as WarElementValidator
            : null;
        if (disposed || options is null || expression is null)
        {
            Watch(null, default);
            return null;
        }
        Watch(next, FieldIdentifier.Create(expression));
        var classes = next!.FieldCssClass(field).Split(' ', StringSplitOptions.RemoveEmptyEntries).Distinct();
        return string.Join(' ', classes);
    }

    /// <summary>Asks the browser to report the element's validity, once.</summary>
    public ValueTask WatchAsync(IJSObjectReference module, ElementReference element)
    {
        if (disposed || context is null || receiver is not null) return ValueTask.CompletedTask;
        receiver = DotNetObjectReference.Create(this);
        return module.InvokeVoidAsync("watchValidity", element, receiver);
    }

    /// <summary>The element's state: its message while invalid, and whether it is still checking.</summary>
    [JSInvokable]
    public void Report(string? text, bool isPending)
    {
        if (disposed) return;
        message = text ?? "";
        pending = isPending;
        Publish(blocking: false);
    }

    public void Dispose()
    {
        disposed = true;
        Watch(null, default);
        receiver?.Dispose();
    }

    private string PendingText => options?.PendingMessage ??
        (CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "es"
            ? "Aún se está comprobando."
            : "Still checking.");

    // A running check blocks a submit, but does not make an untouched field look invalid.
    private void Publish(bool blocking)
    {
        if (context is null || store is null) return;
        var visible = submitted || context.IsModified(field);
        var next = pending ? (blocking ? PendingText : "") : visible ? message : "";
        if (next == published) return;
        published = next;
        store.Clear(field);
        if (next.Length > 0) store.Add(field, next);
        context.NotifyValidationStateChanged();
    }

    private void Watch(EditContext? next, FieldIdentifier nextField)
    {
        if (ReferenceEquals(context, next) && field.Equals(nextField)) return;
        Release();
        context = next;
        field = nextField;
        if (context is null) return;
        store = new ValidationMessageStore(context);
        context.OnValidationRequested += OnValidationRequested;
        context.OnValidationStateChanged += OnValidationStateChanged;
        context.OnFieldChanged += OnFieldChanged;
    }

    private void Release()
    {
        if (context is null) return;
        context.OnValidationRequested -= OnValidationRequested;
        context.OnValidationStateChanged -= OnValidationStateChanged;
        context.OnFieldChanged -= OnFieldChanged;
        store?.Clear(field);
        if (published.Length > 0) context.NotifyValidationStateChanged();
        store = null;
        published = "";
        submitted = false;
    }

    private void OnValidationRequested(object? sender, ValidationRequestedEventArgs args)
    {
        submitted = true;
        Publish(blocking: true);
    }

    private void OnValidationStateChanged(object? sender, ValidationStateChangedEventArgs args) => changed();

    private void OnFieldChanged(object? sender, FieldChangedEventArgs args)
    {
        if (args.FieldIdentifier.Equals(field)) Publish(blocking: false);
        changed();
    }
}
