import { type ElementModel } from './model.ts';

function pascal(name: string): string {
  return name.replace(/(?:^|-)([a-z])/g, (_match, letter: string) =>
    letter.toUpperCase(),
  );
}

function cs(type: string): string {
  const alternatives = type.trim().split(/\s*\|\s*/);
  if (
    alternatives.every((part) =>
      /^(?:string|undefined|'[\w-]+'|"[\w-]+")$/.test(part),
    )
  ) {
    return 'string';
  }
  switch (type.trim()) {
    case 'boolean':
      return 'bool';
    case 'number':
      return 'double';
    default:
      return 'JsonElement';
  }
}

function eventDetail(name: string, tsType: string) {
  const raw = /^CustomEvent<\s*\{([^}]+)}\s*>$/.exec(tsType)?.[1];
  const members = raw
    ?.split(/[;,]/)
    .map((field) => field.trim())
    .filter(Boolean)
    .map((field) => /^([a-z]\w*)\s*:\s*(string|boolean|number)$/.exec(field));
  if (!members?.length || members.some((member) => !member)) {
    return {
      type: cs(/^CustomEvent<([^>]+)>$/.exec(tsType)?.[1] ?? ''),
      declaration: '',
      fields: [],
    };
  }
  const fields = members.map((member) => {
    const [, key = '', type = ''] = member ?? [];
    return { key, type: cs(type) };
  });
  const parameters = fields
    .map(
      ({ key, type }) =>
        `[property: JsonPropertyName("${key}")] ${type} ${pascal(key)}`,
    )
    .join(', ');
  return {
    type: name,
    declaration: `public sealed record ${name}(${parameters});\n`,
    fields,
  };
}

/** Navigation from C#: the element does the moving, Blazor hears the settled change. */
const carouselMethods = `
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
const masonryMethods = `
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

export function renderBlazor(element: ElementModel): {
  razor: string;
  code: string;
} {
  const { name, tag, formAssociated, model } = element;
  const valueModel = model?.property === 'value';
  const hasForm = formAssociated || valueModel;
  const bound = model ? pascal(model.property) : '';
  // A numeric two-way value (`number | null`) binds as `double?`.
  const numericModel =
    valueModel &&
    element.properties.some(
      (p) => p.name === 'value' && /\bnumber\b/.test(p.type),
    );
  // A form value that is not a single string (a list, a range) binds as JSON.
  const jsonValue =
    !model &&
    element.properties.some(
      (p) => p.name === 'value' && cs(p.type) === 'JsonElement',
    );
  const valueType = numericModel
    ? 'double?'
    : jsonValue
      ? 'JsonElement?'
      : 'string?';
  const properties = element.properties.map((property) => ({
    ...property,
    parameter: pascal(property.name),
    // The grid's optional numbers stay typed; other wrappers keep their shipped types.
    type:
      numericModel && ['value', 'defaultValue'].includes(property.name)
        ? 'double'
        : cs(
            name === 'WarGrid'
              ? property.type.replace(/\s*\|\s*undefined$/, '')
              : property.type,
          ),
  }));
  const events = element.events.map((event) => ({
    ...event,
    callback: pascal(event.callback),
    ...eventDetail(`${name}${pascal(event.name.slice(4))}Detail`, event.type),
  }));
  const slots = element.slots.map((slot) => ({
    slot,
    parameter: slot
      ? properties.some((p) => p.parameter === `${pascal(slot)}Content`)
        ? `${pascal(slot)}SlotContent`
        : `${pascal(slot)}Content`
      : 'ChildContent',
  }));
  const content = slots
    .map(({ slot, parameter }) =>
      slot
        ? `    @if (${parameter} is not null)
    {
        <span slot="${slot}">@${parameter}</span>
    }`
        : '    @ChildContent',
    )
    .join('\n');
  const formMarkup = hasForm
    ? `
@if (ValueExpression is { } expression && EditContext is not null)
{
    <ValidationMessage For="expression" />
}
`
    : '';
  const razor = `@* Generated by WarUI. Do not edit. *@
@namespace WarUI.Blazor.Generated
@using Microsoft.AspNetCore.Components.Forms

<${tag} @ref="element" @attributes="ElementAttributes">
${content}
</${tag}>
${formMarkup}`;
  const attrs = properties
    .filter(({ attribute, type }) => attribute && type !== 'JsonElement')
    .map(
      ({ attribute, parameter }) => `        ["${attribute}"] = ${parameter},`,
    )
    .join('\n');
  const values = properties
    .map(({ name, parameter }) => `            ["${name}"] = ${parameter},`)
    .join('\n');
  const registrations = events
    .map(
      ({ name, callback }) =>
        `                ["${name}"] = nameof(Receive${callback}),`,
    )
    .join('\n');
  const callbackBody = events
    .map(({ name, callback, type, fields }) => {
      const field = fields.find(({ key }) => key === 'value');
      let changeLines = '';
      if (formAssociated && name === 'war-change') {
        const notifyForm = `
        await ValueChanged.InvokeAsync(Value);
        if (EditContext is not null && ValueExpression is not null)
            EditContext.NotifyFieldChanged(FieldIdentifier.Create(ValueExpression));`;
        if (field?.type === 'string' && !jsonValue)
          changeLines = `
        Value = detail.Value;${notifyForm}`;
        else if (type === 'JsonElement') {
          const read = jsonValue
            ? 'next.Clone()'
            : numericModel
              ? 'next.ValueKind == JsonValueKind.Number ? next.GetDouble() : null'
              : 'next.ToString()';
          if (valueType !== 'string?' || !model)
            changeLines = `
        if (detail.ValueKind == JsonValueKind.Object && detail.TryGetProperty("value", out var next))
        {
            Value = ${read};${notifyForm.replaceAll('\n', '\n    ')}
        }`;
        } else if (jsonValue && field)
          changeLines = `
        Value = JsonSerializer.SerializeToElement(detail.Value);${notifyForm}`;
      }
      if (model) changeLines = '';
      if (tag === 'war-splitter' && name === 'war-resize')
        changeLines = `
        if (detail.ValueKind == JsonValueKind.Object && detail.TryGetProperty("sizes", out var sizes))
        {
            Sizes = sizes.Clone();
            await SizesChanged.InvokeAsync(Sizes);
        }`;
      if (tag === 'war-carousel' && name === 'war-slide-change')
        changeLines = `
        if (detail.ValueKind == JsonValueKind.Object && detail.TryGetProperty("index", out var index) && index.ValueKind == JsonValueKind.Number)
        {
            ActiveIndex = index.GetDouble();
            await ActiveIndexChanged.InvokeAsync(ActiveIndex);
        }`;
      if (tag === 'war-carousel' && name === 'war-autoplay-change')
        changeLines = `
        if (detail.ValueKind == JsonValueKind.Object && detail.TryGetProperty("playing", out var playing) && playing.ValueKind is JsonValueKind.True or JsonValueKind.False)
        {
            Autoplay = playing.GetBoolean();
            await AutoplayChanged.InvokeAsync(Autoplay);
        }`;
      return `    [JSInvokable]
    public async Task Receive${callback}(${type} detail)
    {${changeLines}
        await ${callback}.InvokeAsync(detail);
    }`;
    })
    .join('\n\n');
  const notify = valueModel
    ? `
        if (EditContext is not null && ValueExpression is not null)
            EditContext.NotifyFieldChanged(FieldIdentifier.Create(ValueExpression));`
    : `
        OnOpenReported(detail);`;
  const modelBody = model
    ? `
    [JSInvokable]
    public async Task ReceiveModel${bound}(JsonElement detail)
    {
        ${bound} = ${numericModel ? 'detail.ValueKind == JsonValueKind.Number ? detail.GetDouble() : null' : valueModel ? 'detail.GetString()' : 'detail.GetProperty("open").GetBoolean()'};
        await ${bound}Changed.InvokeAsync(${valueModel ? bound : `${bound}.Value`});${notify}
    }
${valueModel ? '' : '\n    partial void OnOpenReported(JsonElement detail);\n'}`
    : '';
  const code = `// Generated by WarUI. Do not edit.
using System.Linq.Expressions;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Forms;
using Microsoft.JSInterop;

namespace WarUI.Blazor.Generated;

${events.map(({ declaration }) => declaration).join('')}
public partial class ${name} : IAsyncDisposable
{
    private ElementReference element;
    private IJSObjectReference? module;
    private DotNetObjectReference<${name}>? receiver;

    [Inject] private IJSRuntime JS { get; set; } = default!;

${properties.map(({ parameter, type }) => `    [Parameter] public ${type}? ${parameter} { get; set; }`).join('\n')}
${events.map(({ callback, type }) => `    [Parameter] public EventCallback<${type}> ${callback} { get; set; }`).join('\n')}
${slots.map(({ parameter }) => `    [Parameter] public RenderFragment? ${parameter} { get; set; }`).join('\n')}
${tag === 'war-splitter' ? `    [Parameter] public EventCallback<JsonElement?> SizesChanged { get; set; }\n` : ''}${model && !valueModel ? `    [Parameter] public EventCallback<bool?> ${bound}Changed { get; set; }\n` : ''}${
    tag === 'war-carousel'
      ? `    [Parameter] public EventCallback<double?> ActiveIndexChanged { get; set; }
    [Parameter] public EventCallback<bool?> AutoplayChanged { get; set; }
`
      : ''
  }${
    hasForm
      ? `    [Parameter] public EventCallback<${valueType}> ValueChanged { get; set; }
    [Parameter] public Expression<Func<${valueType}>>? ValueExpression { get; set; }
    [CascadingParameter] private EditContext? EditContext { get; set; }
`
      : ''
  }
    private IReadOnlyDictionary<string, object?> ElementAttributes => new Dictionary<string, object?>
    {
${attrs}
    };

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (firstRender)
        {
            module = await JS.InvokeAsync<IJSObjectReference>("import", "./_content/WarUI.Blazor/warui-interop.js");
            receiver = DotNetObjectReference.Create(this);
            await module.InvokeVoidAsync("attach", element, receiver, new Dictionary<string, string>
            {
${registrations}
            }${
              model
                ? `, new Dictionary<string, string> { ["${model.event}"] = nameof(ReceiveModel${bound}) }`
                : ''
            });
        }

        if (module is null) return;
        await module.InvokeVoidAsync("setProperties", element, new Dictionary<string, object?>
        {
${values}
        });
    }

${callbackBody}
${modelBody}${tag === 'war-carousel' ? carouselMethods : tag === 'war-masonry' ? masonryMethods : ''}
    public async ValueTask DisposeAsync()
    {
${name === 'WarAlertDialog' ? '        Answer(false);\n' : ''}        try
        {
            if (module is not null)
            {
                await module.InvokeVoidAsync("detach", element);
                await module.DisposeAsync();
            }
        }
        catch (JSDisconnectedException)
        {
            // A disconnected Blazor Server circuit has already lost its DOM.
        }
        finally
        {
            receiver?.Dispose();
        }
    }
}
`;
  return {
    razor,
    code: name === 'WarCurrencyInput' ? currencyAmount(code) : code,
  };
}

/**
 * The currency field also binds to `decimal?`: the amount reaches C# as the
 * exact decimal of the JSON number and goes back the same way.
 */
function currencyAmount(code: string): string {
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
