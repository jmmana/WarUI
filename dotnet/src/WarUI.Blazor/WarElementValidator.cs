using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Forms;

namespace WarUI.Blazor;

/// <summary>
/// Opt in, inside an <see cref="EditForm"/>, to the element's own validity: the WarUI form
/// controls of that form add their messages to the <see cref="EditContext"/> and take its
/// field CSS classes. Without it the controls behave as before.
/// </summary>
public sealed class WarElementValidator : ComponentBase, IDisposable
{
    [CascadingParameter] private EditContext? EditContext { get; set; }

    /// <summary>The message of a submit made while a control is still checking.</summary>
    [Parameter] public string? PendingMessage { get; set; }

    protected override void OnInitialized()
    {
        if (EditContext is null)
            throw new InvalidOperationException($"{nameof(WarElementValidator)} must be inside an EditForm.");
        EditContext.Properties[typeof(WarElementValidator)] = this;
    }

    public void Dispose()
    {
        if (EditContext?.Properties.TryGetValue(typeof(WarElementValidator), out var current) == true &&
            ReferenceEquals(current, this))
            EditContext.Properties.Remove(typeof(WarElementValidator));
    }
}
