/** Number and date editors that write and read as the locale does. */
import { html, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  formatPattern,
  getDateFormat,
  parseDate,
  parseStored,
} from './date-format.js';
import {
  formatSpokenNumber,
  getNumberFormat,
  parseNumber,
} from './number-format.js';
import { formatScalar } from './property-infer.js';
import { getDirection } from './value-direction.js';
import { getState } from './grid-state.js';
import { resolveKey } from './object-path.js';
import {
  applyInput,
  getPlaceholder,
  type EditorProps,
} from './editor-render.js';
import type { GridContext } from './features/grid.js';
import type { PropertyRow } from './property-rows.js';

const DATES = /^date(time)?$/;

/** True when the row is written the way of the locale. */
export function isLocalized({ host }: GridContext, row: PropertyRow): boolean {
  const { numberFormat, dateFormat, editor } = row.descriptor;
  if (row.type === 'number')
    return Boolean(
      (numberFormat || host.numberFormatter || host.locale) &&
      (!editor || editor === 'number'),
    );
  return (
    DATES.test(row.type) &&
    Boolean(
      dateFormat ||
      host.timeZone ||
      host.calendar ||
      host.locale ||
      host.firstDayOfWeek !== undefined,
    )
  );
}

const getSettings = ({ host }: GridContext, row: PropertyRow) => ({
  format: row.descriptor.dateFormat,
  timeZone: host.timeZone,
  calendar: host.calendar,
});

/** A number or a date as the grid shows it. */
export function formatDisplay(context: GridContext, row: PropertyRow): string {
  const { host, locale, text } = context;
  const { value } = row;
  if (row.mixed || value === null || value === undefined) return '';
  if (typeof value === 'number') {
    const own = host.numberFormatter?.(value, locale, row.path.join('.'));
    if (own !== undefined) return own;
    if (Number.isNaN(value)) return text('propertyGridNotANumber');
    if (value === Infinity) return text('propertyGridInfinity');
    if (value === -Infinity) return text('propertyGridNegativeInfinity');
    return getNumberFormat(locale, row.descriptor.numberFormat).format(value);
  }
  const date = DATES.test(row.type) ? parseStored(value) : undefined;
  if (!date) return formatScalar(value);
  return getDateFormat(value, locale, getSettings(context, row)).format(date);
}

/** Keeps what was typed, with why it was not taken. */
function applyRefusal(
  { context, row }: EditorProps,
  typed: string,
  message: string,
): void {
  const { host } = context;
  getState(host).drafts.set(row.id, { text: typed, message });
  const path = row.path.map(resolveKey) as string[];
  host.onParseError?.({ path, text: typed, message });
  context.emit('parse-error', { path, text: typed, message });
  host.requestUpdate();
}

function applyNumberText(props: EditorProps, typed: string): void {
  const { context, row } = props;
  const { host, locale, text } = context;
  if (!typed.trim()) return void applyInput(props, null, typed);
  const value = host.numberParser
    ? (host.numberParser(typed, locale) ?? NaN)
    : parseNumber(typed, locale, {
        options: row.descriptor.numberFormat,
        acceptLatinDigits: host.acceptLatinDigits ?? true,
      });
  if (Number.isNaN(value))
    return applyRefusal(
      props,
      typed,
      text('propertyGridParseNumber', { text: typed }),
    );
  getState(host).drafts.delete(row.id);
  applyInput(props, value, typed);
}

/** A date in the form the value had. */
function createStored(before: unknown, date: Date): unknown {
  if (before instanceof Date) return date;
  if (typeof before === 'number') return date.getTime();
  const iso = date.toISOString();
  return String(before).length === 10 ? iso.slice(0, 10) : iso;
}

function applyDateText(props: EditorProps, typed: string): void {
  const { context, row } = props;
  const { host, locale, text } = context;
  if (!typed.trim()) return void applyInput(props, null, typed);
  const format = getDateFormat(row.value, locale, getSettings(context, row));
  const date = host.dateParser
    ? host.dateParser(typed, locale)
    : parseDate(typed, format);
  if (!date)
    return applyRefusal(
      props,
      typed,
      text('propertyGridParseDate', {
        text: typed,
        pattern: formatPattern(format),
      }),
    );
  getState(host).drafts.delete(row.id);
  applyInput(props, createStored(row.value, date), typed);
}

/** The text input of a localized number or date. */
export function renderLocalized(props: EditorProps): TemplateResult {
  const { context, row, tab, locked, errorId, draft } = props;
  const isNumber = row.type === 'number';
  const spoken =
    typeof row.value === 'number'
      ? formatSpokenNumber(
          row.value,
          context.locale,
          row.descriptor.numberFormat,
        )
      : undefined;
  return html`<input
    part="editor"
    type="text"
    autocomplete="off"
    dir=${getDirection(row, 'auto')}
    lang=${ifDefined(row.descriptor.valueLang)}
    inputmode=${row.descriptor.inputMode ?? (isNumber ? 'decimal' : 'text')}
    tabindex=${tab}
    aria-label=${row.label}
    aria-labelledby=${props.labelId}
    aria-invalid=${errorId ? 'true' : 'false'}
    aria-errormessage=${ifDefined(errorId)}
    aria-describedby=${ifDefined(props.describedBy)}
    aria-description=${ifDefined(spoken)}
    aria-required=${row.descriptor.required ? 'true' : 'false'}
    ?readonly=${locked}
    placeholder=${ifDefined(getPlaceholder(props))}
    .value=${live(draft ?? formatDisplay(context, row))}
    @change=${(event: Event) => {
      const typed = (event.target as HTMLInputElement).value;
      if (isNumber) applyNumberText(props, typed);
      else applyDateText(props, typed);
    }}
  />`;
}
