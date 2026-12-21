/** Navigation from C#: the element does the moving, Blazor hears the settled change. */
export const carouselMethods = `
    public Task NextAsync() => CallAsync("next");

    public Task PrevAsync() => CallAsync("prev");

    public Task GoToAsync(int index) => CallAsync("goTo", index);

    public Task PlayAsync() => CallAsync("play");

    public Task PauseAsync() => CallAsync("pause");

    private async Task CallAsync(string method, params object[] arguments)
    {
        if (module is null) return;
        try
        {
            await module.InvokeVoidAsync("call", element, method, arguments);
        }
        catch (JSDisconnectedException)
        {
            // A disconnected Blazor Server circuit has nothing left to move.
        }
    }
`;

/** The masonry's imperative API from C#: the element lays out, Blazor only asks. */
export const masonryMethods = `
    public Task LayoutAsync() => CallAsync("layout");

    public Task InvalidateAsync() => CallAsync("invalidate");

    public Task AppendItemsAsync(JsonElement items) => CallAsync("appendItems", items);

    public Task PrependItemsAsync(JsonElement items) => CallAsync("prependItems", items);

    public Task RemoveItemAsync(string key) => CallAsync("removeItem", key);

    public Task UpdateItemAsync(string key, JsonElement patch) => CallAsync("updateItem", key, patch);

    public Task ReorderAsync(int from, int to) => CallAsync("reorder", from, to);

    private async Task CallAsync(string method, params object[] arguments)
    {
        if (module is null) return;
        try
        {
            await module.InvokeVoidAsync("call", element, method, arguments);
        }
        catch (JSDisconnectedException)
        {
            // A disconnected Blazor Server circuit has nothing left to lay out.
        }
    }
`;


/**
 * The currency field also binds to `decimal?`: the amount reaches C# as the
 * exact decimal of the JSON number and goes back the same way.
 */
export function currencyAmount(code: string): string {
  const swap = (from: string, to: string): void => {
    if (!code.includes(from)) throw new Error(`WarCurrencyInput: ${from}`);
    code = code.replace(from, to);
  };
  swap(
    '    [Parameter] public EventCallback<JsonElement?> ValueChanged { get; set; }',
    `    /// <summary>The amount as an exact decimal; use <c>@bind-Amount</c>.</summary>
    [Parameter] public decimal? Amount { get; set; }
    [Parameter] public EventCallback<decimal?> AmountChanged { get; set; }
    [Parameter] public Expression<Func<decimal?>>? AmountExpression { get; set; }
    [Parameter] public EventCallback<JsonElement?> ValueChanged { get; set; }`,
  );
  swap(
    '            ["value"] = Value,',
    '            ["value"] = Amount.HasValue ? JsonSerializer.SerializeToElement(Amount.Value) : Value,',
  );
  swap(
    '            Value = next.Clone();',
    `            Value = next.Clone();
            if (next.ValueKind is JsonValueKind.Number or JsonValueKind.Null)
            {
                var amount = next.ValueKind == JsonValueKind.Number ? next.GetDecimal() : (decimal?)null;
                if (amount != Amount)
                {
                    Amount = amount;
                    await AmountChanged.InvokeAsync(Amount);
                    if (EditContext is not null && AmountExpression is not null)
                        EditContext.NotifyFieldChanged(FieldIdentifier.Create(AmountExpression));
                }
            }`,
  );
  return code;
}
