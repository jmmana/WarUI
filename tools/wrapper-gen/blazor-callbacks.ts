import type { BlazorContext } from './blazor-context.ts';

/** Renders the form-value lines of a change callback. */
function renderFormChange(
  ctx: BlazorContext,
  { name, type, fields }: BlazorContext['events'][number],
): string {
  const { formAssociated, model, numericModel, jsonValue, valueType } = ctx;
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
  return changeLines;
}

/** Renders the extra lines the splitter and carousel callbacks need. */
function renderSpecialChange(tag: string, name: string): string {
  let changeLines = '';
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
  return changeLines;
}

/** Renders one JSInvokable receiver for a native event. */
function renderCallback(ctx: BlazorContext, event: BlazorContext['events'][number]): string {
  const { callback, type, name } = event;
  let changeLines = renderFormChange(ctx, event);
  if (ctx.model) changeLines = '';
  const special = renderSpecialChange(ctx.tag, name);
  if (special) changeLines = special;
  return `    [JSInvokable]
    public async Task Receive${callback}(${type} detail)
    {${changeLines}
        await ${callback}.InvokeAsync(detail);
    }`;
}

/** Renders every event receiver of the element. */
export function renderCallbackBody(ctx: BlazorContext): string {
  return ctx.events.map((event) => renderCallback(ctx, event)).join('\n\n');
}

/** Renders the two-way model receiver, when the element has one. */
export function renderModelBody(ctx: BlazorContext): string {
  const { model, valueModel, bound, numericModel, jsonValue } = ctx;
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
        ${bound} = ${numericModel ? 'detail.ValueKind == JsonValueKind.Number ? detail.GetDouble() : null' : valueModel ? (model.detailKey ? `detail.GetProperty("${model.detailKey}").GetString()` : jsonValue ? 'detail.Clone()' : 'detail.GetString()') : 'detail.GetProperty("open").GetBoolean()'};
        await ${bound}Changed.InvokeAsync(${valueModel ? bound : `${bound}.Value`});${notify}
    }
${valueModel ? '' : '\n    partial void OnOpenReported(JsonElement detail);\n'}`
    : '';
  return modelBody;
}
