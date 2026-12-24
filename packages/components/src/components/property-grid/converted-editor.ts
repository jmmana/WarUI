/** The editor of a property with a `converter`. */
import { html, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { getState } from './grid-state.js';
import { resolveKey } from './object-path.js';
import { formatScalar } from './property-infer.js';
import {
  applyInput,
  getInput,
  getPlaceholder,
  type EditorProps,
} from './editor-render.js';

/** A value shown and typed through `descriptor.converter`. */
/** A `RegExp` as `/source/flags`. */
const expression = {
  format: (value: unknown) => String(value),
  parse(text: string): RegExp {
    const [, source, flags] = /^\/(.*)\/([a-z]*)$/s.exec(text) ?? [];
    return new RegExp(source ?? text, flags);
  },
};

/** A text field that shows and parses the value with a converter. */
export function renderConverted(props: EditorProps): TemplateResult {
  const { row, tab, locked, errorId, draft, context } = props;
  const converter = row.descriptor.converter ?? expression;
  let shown = '';
  try {
    shown = row.mixed ? '' : converter.format(row.value, context);
  } catch {
    shown = formatScalar(row.value);
  }
  return html`<input
    part="editor"
    type="text"
    dir="auto"
    data-value=${shown}
    tabindex=${tab}
    aria-label=${row.label}
    aria-invalid=${errorId ? 'true' : 'false'}
    aria-errormessage=${ifDefined(errorId)}
    aria-describedby=${ifDefined(errorId)}
    ?readonly=${locked}
    placeholder=${ifDefined(getPlaceholder(props))}
    .value=${live(draft ?? shown)}
    @change=${(e: Event) => {
      const text = getInput(e).value;
      // The text as shown is no edit: formats may lose precision.
      if (text !== shown) applyParsed(props, text);
    }}
  />`;
}

/** Parses the text and writes it; a failure leaves the value and says why. */
function applyParsed(props: EditorProps, text: string): void {
  const { context, row } = props;
  let value: unknown;
  let message = '';
  try {
    value = (row.descriptor.converter ?? expression).parse(text, context);
    if (Number.isNaN(value)) message = context.text('propertyGridNotNumber');
  } catch (error) {
    message =
      (error instanceof Error && error.message) ||
      context.text('propertyGridInvalid');
  }
  if (!message) return void applyInput(props, value, text);
  getState(context.host).drafts.set(row.id, { text, message });
  context.host.onParseError?.({
    path: row.path.map(resolveKey) as string[],
    text,
    message,
  });
  context.host.requestUpdate();
}
