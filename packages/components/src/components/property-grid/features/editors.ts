/** Editors loaded only when such a property appears. */
import { html, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  getPlaceholder,
  getText,
  applyInput,
  type EditorProps,
} from '../editor-render.js';
import { getState } from '../grid-state.js';
import { getDirection } from '../value-direction.js';
import { closeGroup, openGroup, setStepLabel } from '../history.js';
import { closeMerge } from '../history-merge.js';
import type { WarPropertyEditor } from '../property-grid-types.js';

import { renderCombo, renderRadio, renderSegmented } from '../choice-inputs.js';

export { renderProvided } from '../async-options.js';
export { editorStyles as styles } from '../editor-styles.js';

const getValue = (event: Event) => (event.target as HTMLInputElement).value;

function renderMultiline(props: EditorProps): TemplateResult {
  const { row, tab, locked, errorId, draft } = props;
  return html`<textarea
    part="editor"
    rows="3"
    dir=${getDirection(row, 'auto')}
    lang=${ifDefined(row.descriptor.valueLang)}
    tabindex=${tab}
    aria-label=${row.label}
    aria-labelledby=${props.labelId}
    aria-invalid=${errorId ? 'true' : 'false'}
    aria-errormessage=${ifDefined(errorId)}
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
      dir=${getDirection(row, 'ltr')}
      lang=${ifDefined(row.descriptor.valueLang)}
      spellcheck="false"
      tabindex=${tab}
      aria-label=${row.label}
      aria-labelledby=${props.labelId}
      aria-invalid=${errorId ? 'true' : 'false'}
      aria-errormessage=${ifDefined(errorId)}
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
    dir=${ifDefined(row.descriptor.textDirection)}
    tabindex=${tab}
    aria-label=${row.label}
    aria-labelledby=${props.labelId}
    aria-invalid=${errorId ? 'true' : 'false'}
    aria-errormessage=${ifDefined(errorId)}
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
  // The draft holds a drag: the draw that focus asks for must not undo it.
  const value = props.draft ?? (row.mixed ? '' : getText(row));
  const { drafts } = getState(props.context.host);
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
      @input=${(e: Event) => {
        if (!locked) drafts.set(row.id, { text: getValue(e) });
      }}
      @change=${(e: Event) => {
        if (locked) return props.context.host.requestUpdate();
        drafts.delete(row.id);
        applyInput(props, Number(getValue(e)));
      }}
      @pointerup=${() => setTimeout(() => closeMerge(props.context.host))}
    /><span class="summary" aria-hidden="true">${value}</span>`;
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
    row.descriptor.meta,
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
      meta: row.descriptor.meta,
      mixed: row.mixed,
      commit: (value) => !locked && applyInput(props, value),
      previous: known?.node,
      setTransactionLabel: (label) => setStepLabel(context.host, label),
      beginGroup: (label) => openGroup(context.host, row.id, label),
      endGroup: () => closeGroup(context.host),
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
  radio: renderRadio,
  segmented: renderSegmented,
};

/** Renders the editors the first ones do not cover, or a custom one. */
export function renderExtra(
  props: EditorProps,
  name: string,
  custom: WarPropertyEditor | undefined,
): unknown {
  return custom ? renderCustom(props, custom) : extra[name]!(props);
}
