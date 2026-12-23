using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace WarUI.Blazor.Generated;

public partial class WarMultiSelect
{
    /// <summary>The element and the browser module, for the typed field.</summary>
    private protected ElementReference Element => element;

    /// <summary>Null until the component has been attached in the browser.</summary>
    private protected IJSObjectReference? Browser => module;
}
