/** What was typed and not taken yet, written again in a new locale. */
import { getDateFormat, parseDate } from './date-format.js';
import { getNumberFormat, parseNumber } from './number-format.js';
import { getState } from './grid-state.js';
import type { PropertyRow } from './property-rows.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** The text in `next`, or as typed when `previous` cannot read it. */
export function computeDraft(
  host: WarPropertyGrid,
  row: PropertyRow,
  text: string,
  previous: string,
  next: string,
): string {
  const { numberFormat, dateFormat } = row.descriptor;
  if (row.type === 'number') {
    const value = parseNumber(text, previous, { options: numberFormat });
    return Number.isNaN(value)
      ? text
      : getNumberFormat(next, numberFormat).format(value);
  }
  if (row.type !== 'date' && row.type !== 'datetime') return text;
  const settings = {
    format: dateFormat,
    timeZone: host.timeZone,
    calendar: host.calendar,
  };
  const date = parseDate(text, getDateFormat(row.value, previous, settings));
  return date ? getDateFormat(row.value, next, settings).format(date) : text;
}

/** Writes the drafts and the text being typed again. */
export function applyDraftLocale(
  host: WarPropertyGrid,
  previous: string,
  next: string,
): void {
  const state = getState(host);
  const rows = (state.drawn ?? []).filter(
    (row): row is PropertyRow => row.kind === 'property',
  );
  for (const row of rows) {
    const draft = state.drafts.get(row.id);
    if (draft?.text === undefined) continue;
    const text = computeDraft(host, row, draft.text, previous, next);
    state.drafts.set(row.id, { ...draft, text });
  }
  const input = state.typing as HTMLInputElement | undefined;
  const id = input?.closest<HTMLElement>('[data-row]')?.dataset.row;
  const row = rows.find((one) => one.id === id);
  if (input && row)
    input.value = computeDraft(host, row, input.value, previous, next);
}
