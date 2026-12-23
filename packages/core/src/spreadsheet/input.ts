/** What a typed or pasted text becomes. */
import { computeSerialDay as toSerial } from '../grid/serial-day.js';
import { parseNumber } from '../grid/number-parse.js';
import type { Scalar } from '../grid/sheet-functions.js';
import { plainNumber } from './format.js';
import { toLocalFormula, toStoredFormula } from './locale-formula.js';
import type { WarCellStyle, WarSheetCell } from './model.js';

export interface EntryOptions {
  readonly locale: string;
  readonly currency: string;
}

type Parsed = Pick<WarSheetCell, 'v' | 'f' | 's'>;

const orders = new Map<string, string>();

/** The order of day, month and year in a locale, as `dmy`, `mdy` or `ymd`. */
export function dateOrder(locale: string): string {
  let order = orders.get(locale);
  if (!order) {
    order = new Intl.DateTimeFormat(locale, { timeZone: 'UTC' })
      .formatToParts(Date.UTC(2001, 1, 3))
      .map((p) => ({ day: 'd', month: 'm', year: 'y' })[p.type as 'day'] ?? '')
      .join('');
    orders.set(locale, order);
  }
  return order;
}

/** Serial day of `2026-03-05` or of a day, month and year in the locale order. */
export function parseDate(text: string, locale: string): number | undefined {
  const m = /^(\d{1,4})([-/.])(\d{1,2})\2(\d{1,4})$/.exec(text.trim());
  if (!m) return undefined;
  const order = m[1]!.length === 4 ? 'ymd' : dateOrder(locale);
  const parts = [m[1]!, m[3]!, m[4]!];
  const at = (letter: string) => Number(parts[order.indexOf(letter)]);
  let year = at('y');
  if (parts[order.indexOf('y')]!.length <= 2) year += year < 70 ? 2000 : 1900;
  const date = new Date(Date.UTC(year, at('m') - 1, at('d')));
  return date.getUTCDate() === at('d') && date.getUTCMonth() === at('m') - 1
    ? toSerial(date)
    : undefined;
}

function parseAmount(text: string, options: EntryOptions): Parsed | undefined {
  const percent = text.endsWith('%');
  const money = /\p{Sc}/u.test(text);
  const result = parseNumber(text, options.locale, {
    type: percent ? 'percent' : money ? 'currency' : 'number',
    currency: options.currency,
    strict: true,
  });
  if (!result.ok) return undefined;
  if (percent) return { v: result.value, s: { format: 'percent' } };
  return money
    ? { v: result.value, s: { format: 'currency' } }
    : { v: result.value };
}

/** Reads an entry: a formula, a number, a date, TRUE/FALSE or text. `'` forces text. */
export function parseEntry(
  text: string,
  options: EntryOptions,
  style?: WarCellStyle,
): Parsed {
  if (text === '') return {};
  if (style?.format === 'text') return { v: text };
  if (text.startsWith("'")) return { v: text.slice(1) };
  if (text.startsWith('=') && text.length > 1)
    return { f: toStoredFormula(text, options.locale) };
  const trimmed = text.trim();
  if (/^(true|false)$/i.test(trimmed))
    return { v: trimmed.toLowerCase() === 'true' };
  const date = parseDate(trimmed, options.locale);
  if (date !== undefined) return { v: date, s: { format: 'date' } };
  // Leading zeros (codes, phone numbers) stay text.
  if (/^0\d/.test(trimmed)) return { v: text };
  return parseAmount(trimmed, options) ?? { v: text };
}

/** The text the editor shows for a cell, so that entering it again changes nothing. */
export function entryText(
  cell: WarSheetCell | undefined,
  options: EntryOptions,
): string {
  if (cell?.f !== undefined) return toLocalFormula(cell.f, options.locale);
  const v: Scalar = cell?.v ?? null;
  if (v === null) return '';
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (typeof v === 'string') {
    const parsed = parseEntry(v, options, cell?.s);
    return parsed.v === v ? v : `'${v}`;
  }
  if (cell?.s?.format === 'date')
    return new Date(Date.UTC(1899, 11, 30) + Math.floor(v) * 86_400_000)
      .toISOString()
      .slice(0, 10);
  if (cell?.s?.format === 'percent')
    return `${plainNumber(Number((v * 100).toPrecision(15)), options.locale)}%`;
  return plainNumber(v, options.locale);
}
