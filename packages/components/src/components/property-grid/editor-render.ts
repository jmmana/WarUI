/** The editors every grid needs: text, number, boolean and list of options. */
import { html, nothing, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { PropertyRow } from './property-rows.js';
import { getState } from './grid-state.js';
import { applyValue } from './property-commit.js';
import { isEqual, resolveKey } from './object-path.js';
import { formatLink } from './name-render.js';
import { formatScalar } from './property-infer.js';
import {
  focusProperty,
  loadOptional,
  type GridContext,
} from './features/grid.js';
import { renderConverted } from './converted-editor.js';
import type * as Editors from './features/editors.js';

/** What every editor shares. */
export interface EditorProps {
  readonly context: GridContext;
  readonly row: PropertyRow;
  readonly tab: number;
  readonly locked: boolean;
  /** Id of the error message, when there is one. */
  readonly errorId: string | undefined;
  /** The text to show: the rejected one, else the value's. */
  readonly draft: string | undefined;
}

/** A value as the text of an input; mixed values show nothing. */
export const getText = (row: PropertyRow): string =>
  row.mixed ? '' : formatScalar(row.value);

/** Writes what the user entered into the row of an editor. */
export const applyInput = (
  { context, row }: EditorProps,
  value: unknown,
  typed?: string,
): boolean => applyValue(context, row.path, value, 'user', typed) !== false;

/** The native input that an event came from. */
export const getInput = (event: Event) => event.target as HTMLInputElement;

/** The 'mixed values' hint of an editor, if any. */
export const getPlaceholder = ({ context, row }: EditorProps) =>
  row.mixed
    ? (context.host.mixedValueDisplay ?? context.text('propertyGridMixed'))
    : undefined;

/** The id of the message of a row. */
export const getErrorId = (row: PropertyRow): string =>
  `error-${row.path.join('-').replace(/[\s\u0000]/g, '_')}`;

function renderText(props: EditorProps): TemplateResult {
  const { row, tab, locked, errorId, draft } = props;
  return html`<input
    part="editor"
    type="text"
    dir="auto"
    tabindex=${tab}
    aria-label=${row.label}
    aria-invalid=${errorId ? 'true' : 'false'}
    aria-describedby=${ifDefined(errorId)}
    aria-required=${row.descriptor.required ? 'true' : 'false'}
    ?readonly=${locked}
    placeholder=${ifDefined(getPlaceholder(props))}
    .value=${live(draft ?? getText(row))}
    @change=${(e: Event) => applyInput(props, getInput(e).value, getInput(e).value)}
  />`;
}

/** Empty writes null; text the browser cannot read is reported. */
function applyNumber(props: EditorProps, input: HTMLInputElement): void {
  const empty = props.row.value === undefined ? undefined : null;
  const value = input.validity?.badInput
    ? Number.NaN
    : input.value === ''
      ? empty
      : Number(input.value);
  applyInput(props, value, input.value);
}

function renderNumber(props: EditorProps): TemplateResult {
  const { row, tab, locked, errorId, draft } = props;
  const { min, max, step } = row.descriptor;
  return html`<input
    part="editor"
    type="number"
    tabindex=${tab}
    aria-label=${row.label}
    aria-invalid=${errorId ? 'true' : 'false'}
    aria-describedby=${ifDefined(errorId)}
    ?readonly=${locked}
    min=${ifDefined(min)}
    max=${ifDefined(max)}
    step=${step ?? 'any'}
    placeholder=${ifDefined(getPlaceholder(props))}
    .value=${live(draft ?? getText(row))}
    @change=${(e: Event) => applyNumber(props, getInput(e))}
  />`;
}

function renderBoolean(props: EditorProps): TemplateResult {
  const { row, tab, locked, errorId, context } = props;
  return html`<input
      part="editor"
      type="checkbox"
      tabindex=${tab}
      aria-label=${row.label}
      aria-describedby=${ifDefined(errorId)}
      aria-checked=${row.mixed ? 'mixed' : String(row.value === true)}
      ?disabled=${locked}
      .checked=${live(!row.mixed && row.value === true)}
      .indeterminate=${live(row.mixed)}
      @change=${(e: Event) => applyInput(props, getInput(e).checked)}
    />${
      row.mixed
        ? html`<span class="summary"
            >${context.text('propertyGridMixed')}</span
          >`
        : nothing
    }`;
}

function renderSelect(props: EditorProps): TemplateResult {
  const { row, tab, locked, errorId } = props;
  const options = (row.descriptor.options ?? []).map((option) =>
    typeof option === 'object' && option !== null
      ? option
      : { value: option, label: String(option) },
  );
  const found = row.mixed
    ? -1
    : options.findIndex((option) => isEqual(option.value, row.value));
  return html`<select
    part="editor"
    tabindex=${tab}
    aria-label=${row.label}
    aria-invalid=${errorId ? 'true' : 'false'}
    aria-describedby=${ifDefined(errorId)}
    ?disabled=${locked}
    @change=${(e: Event) => {
      const chosen = options[Number(getInput(e).value)];
      if (chosen) applyInput(props, chosen.value);
    }}
  >
    ${
      found < 0
        ? html`<option value="" disabled .selected=${live(true)}>
            ${getPlaceholder(props) ?? (getText(row) || '—')}
          </option>`
        : nothing
    }
    ${options.map(
      (option, index) =>
        html`<option value=${index} .selected=${live(index === found)}>
          ${option.label}
        </option>`,
    )}
  </select>`;
}

/** A circular value as a link to the row it repeats. */
function renderLink(
  context: GridContext,
  link: readonly string[],
): TemplateResult {
  const name = formatLink(link);
  return html`<button
    class="link"
    type="button"
    role="link"
    aria-label=${context.text('propertyGridReference', { name })}
    @click=${() => void focusProperty(context, link.map(resolveKey) as string[])}
  >
    ↻ ${name}
  </button>`;
}

/** What an object, an array or a value that cannot be edited shows. */
function renderSummary({ context, row }: EditorProps): TemplateResult {
  const { value, mixed, circular, type, link } = row;
  if (link && context.host.cycles !== 'error') return renderLink(context, link);
  let summary: string;
  if (circular) summary = context.text('propertyGridCircular');
  else if (value instanceof Map || value instanceof Set)
    summary = context.text('propertyGridItems', { count: value.size });
  else if (value === null || value === undefined)
    summary = context.text('propertyGridNone');
  else if (Array.isArray(value))
    summary = context.text(mixed ? 'propertyGridMixed' : 'propertyGridItems', {
      count: value.length,
    });
  else if (type === 'object')
    summary = context.text('propertyGridFields', {
      count: Object.keys(value).length,
    });
  else if (typeof value === 'function')
    summary = context.text('propertyGridFunction');
  else if (ArrayBuffer.isView(value))
    summary = `${value.constructor.name} [${Array.from(
      value as Uint8Array,
    ).join(',')}]`;
  // Weak maps and the like show their kind.
  else
    summary =
      formatScalar(value) || Object.prototype.toString.call(value).slice(8, -1);
  return html`<span class="summary" dir="auto">${summary}</span>`;
}

const basic: Record<string, (props: EditorProps) => TemplateResult> = {
  text: renderText,
  number: renderNumber,
  boolean: renderBoolean,
  select: renderSelect,
  object: renderSummary,
  array: renderSummary,
  map: renderSummary,
  set: renderSummary,
  opaque: renderSummary,
};

/** Text being typed in a row: a re-render must not take it away. */
function getTyped(host: GridContext['host'], id: string): string | undefined {
  const input = getState(host).typing as HTMLInputElement | undefined;
  const row = input?.closest<HTMLElement>('[data-row]');
  return row?.dataset.row === id ? input!.value : undefined;
}

/** The editor of a row; the less common ones arrive on their own. */
export function renderEditor(
  context: GridContext,
  row: PropertyRow,
  tab: number,
): unknown {
  const { host } = context;
  const props: EditorProps = {
    context,
    row,
    tab,
    locked: row.readOnly || host.readOnly || context.isDisabled,
    errorId: row.message ? getErrorId(row) : undefined,
    draft: getState(host).drafts.get(row.id)?.text ?? getTyped(host, row.id),
  };
  const custom =
    row.descriptor.editor ??
    (host.editors && Object.hasOwn(host.editors, row.type)
      ? host.editors[row.type]
      : undefined);
  if (!custom && (row.descriptor.converter || row.value instanceof RegExp))
    return renderConverted(props);
  if (!custom && Object.hasOwn(basic, row.type)) return basic[row.type]!(props);
  if (!custom && !['multiline', 'color', 'date'].includes(row.type))
    return renderText(props);
  const editors = loadOptional<typeof Editors>(host, 'editors');
  return editors ? editors.renderExtra(props, custom) : renderSummary(props);
}
