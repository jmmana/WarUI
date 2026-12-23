/** Editors loaded only when such a property appears. */
import { html, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  getPlaceholder,
  getText,
  applyInput,
  applyText,
  type EditorProps,
} from '../editor-render.js';
import { getState } from '../grid-state.js';
import type { WarPropertyEditor } from '../property-grid-types.js';

export { editorStyles as styles } from '../editor-styles.js';

const getValue = (event: Event) => (event.target as HTMLInputElement).value;

function renderMultiline(props: EditorProps): TemplateResult {
  const { row, tab, locked, errorId, draft } = props;
  return html`<textarea
    part="editor"
    rows="3"
    dir="auto"
    tabindex=${tab}
    aria-label=${row.label}
    aria-labelledby=${props.labelId}
    aria-invalid=${errorId ? 'true' : 'false'}
    aria-describedby=${ifDefined(props.describedBy)}
    ?readonly=${locked}
    placeholder=${ifDefined(getPlaceholder(props))}
    .value=${live(draft ?? getText(row))}
    @change=${(e: Event) => applyInput(props, getValue(e), getValue(e))}
  ></textarea>`;
}

/** `#abc` and `#aabbcc` as the six digits a colour input needs. */
function formatHex(value: string): string {
  const short = /^#([\da-f])([\da-f])([\da-f])$/i.exec(value);
  if (short)
    return `#${short
      .slice(1)
      .map((c) => c + c)
      .join('')}`;
  // Anything else shows black; built here because colour literals are not allowed.
  return /^#[\da-f]{6}$/i.test(value) ? value : '#'.padEnd(7, '0');
}

/** A swatch that opens the system picker, and the value as text. */
function renderColor(props: EditorProps): TemplateResult {
  const { row, tab, locked, errorId, draft, context } = props;
  const change = (e: Event) => applyInput(props, getValue(e), getValue(e));
  return html`<input
      class="swatch"
      type="color"
      tabindex=${tab}
      aria-label=${context.text('propertyGridPickColor', { name: row.label })}
      ?disabled=${locked}
      .value=${live(formatHex(getText(row)))}
      @change=${change}
    /><input
      part="editor"
      type="text"
      dir="ltr"
      spellcheck="false"
      tabindex=${tab}
      aria-label=${row.label}
      aria-labelledby=${props.labelId}
      aria-invalid=${errorId ? 'true' : 'false'}
      aria-describedby=${ifDefined(props.describedBy)}
      ?readonly=${locked}
      placeholder=${ifDefined(getPlaceholder(props))}
      .value=${live(draft ?? getText(row))}
      @change=${change}
    />`;
}

const formatTwoDigits = (n: number) => String(n).padStart(2, '0');

/** `YYYY-MM-DD` of a date (local time) or of an ISO text. */
function formatDay(value: unknown): string {
  if (!(value instanceof Date))
    return typeof value === 'string' ? value.slice(0, 10) : '';
  if (Number.isNaN(value.getTime())) return '';
  const year = String(value.getFullYear()).padStart(4, '0');
  return `${year}-${formatTwoDigits(value.getMonth() + 1)}-${formatTwoDigits(value.getDate())}`;
}

/** The new value keeps the kind of the old one: a Date keeps its time. */
function parseDay(day: string, previous: unknown): unknown {
  if (!day) return previous === '' ? '' : null;
  if (!(previous instanceof Date)) return day;
  const [year, month, date] = day.split('-').map(Number) as [
    number,
    number,
    number,
  ];
  const next = new Date(previous.getTime());
  if (Number.isNaN(next.getTime())) next.setTime(0);
  next.setFullYear(year, month - 1, date);
  return next;
}

function renderDate(props: EditorProps): TemplateResult {
  const { row, tab, locked, errorId, draft } = props;
  return html`<input
    part="editor"
    type="date"
    tabindex=${tab}
    aria-label=${row.label}
    aria-labelledby=${props.labelId}
    aria-invalid=${errorId ? 'true' : 'false'}
    aria-describedby=${ifDefined(props.describedBy)}
    ?readonly=${locked}
    data-value=${row.mixed ? '' : formatDay(row.value)}
    .value=${live(draft ?? (row.mixed ? '' : formatDay(row.value)))}
    @change=${(e: Event) => applyInput(props, parseDay(getValue(e), row.value))}
  />`;
}

/** A range between the descriptor's `min` and `max` (0 and 100 if unset). */
function renderSlider(props: EditorProps): TemplateResult {
  const { row, tab, locked, disabled } = props;
  const { min = 0, max = 100, step } = row.descriptor;
  const value = row.mixed ? '' : getText(row);
  return html`<input
      part="editor"
      type="range"
      tabindex=${tab}
      aria-label=${row.label}
      aria-labelledby=${props.labelId}
      aria-describedby=${ifDefined(props.describedBy)}
      aria-readonly=${locked ? 'true' : 'false'}
      aria-valuemin=${min}
      aria-valuemax=${max}
      aria-valuenow=${ifDefined(value === '' ? undefined : value)}
      min=${min}
      max=${max}
      step=${step ?? 'any'}
      ?disabled=${disabled}
      .value=${live(value)}
      @change=${(e: Event) => {
        if (locked) return props.context.host.requestUpdate();
        applyInput(props, Number(getValue(e)));
      }}
    /><span class="summary" aria-hidden="true">${value}</span>`;
}

/** Free text with suggestions: `editorOptions.suggestions`, else `options`. */
function renderCombo(props: EditorProps): TemplateResult {
  const { row, tab, locked, draft } = props;
  const chosen = row.descriptor.editorOptions as
    { readonly suggestions?: readonly unknown[] } | undefined;
  const list = chosen?.suggestions ?? row.descriptor.options ?? [];
  const id = `${props.labelId}-list`;
  return html`<input
      part="editor"
      type="text"
      list=${id}
      dir="auto"
      tabindex=${tab}
      aria-label=${row.label}
      aria-labelledby=${props.labelId}
      aria-describedby=${ifDefined(props.describedBy)}
      ?readonly=${locked}
      .value=${live(draft ?? getText(row))}
      @change=${(e: Event) => applyText(props, getValue(e))}
    /><datalist id=${id}>
      ${list.map((item) => {
        const value =
          typeof item === 'object' && item !== null && 'value' in item
            ? item.value
            : item;
        return html`<option value=${String(value)}></option>`;
      })}
    </datalist>`;
}

/** Calls a custom editor once per value; an error it throws is contained. */
function renderCustom(props: EditorProps, editor: WarPropertyEditor): unknown {
  const { context, row, locked } = props;
  const state = getState(context.host);
  const { editorOptions } = row.descriptor;
  const key = [
    row.value,
    locked,
    row.mixed,
    context.locale,
    editor,
    editorOptions,
  ];
  const known = state.nodes.get(row.id);
  const same = known && (known.key as unknown[]).every((v, i) => v === key[i]);
  if (same) return known.node;
  let node: unknown;
  try {
    node = editor({
      value: row.value,
      path: row.path,
      label: row.label,
      readOnly: locked,
      editorOptions,
      mixed: row.mixed,
      commit: (value) => !locked && applyInput(props, value),
    });
  } catch {
    node = html`<span part="error"
      >${context.text('propertyGridEditorError')}</span
    >`;
  }
  state.nodes.set(row.id, { key, node });
  return node;
}

const extra: Record<string, (props: EditorProps) => TemplateResult> = {
  multiline: renderMultiline,
  color: renderColor,
  date: renderDate,
  slider: renderSlider,
  combo: renderCombo,
};

/** Renders the editors the first ones do not cover, or a custom one. */
export function renderExtra(
  props: EditorProps,
  name: string,
  custom: WarPropertyEditor | undefined,
): unknown {
  return custom ? renderCustom(props, custom) : extra[name]!(props);
}
