/**
 * Locale-aware cell formats of `<war-grid>` columns (GRID-A24).
 */

import { formatCellText } from './local-data.js';

export interface WarGridColumnFormat {
  readonly type: 'number' | 'currency' | 'date';
  /** ISO 4217 code for every row of a `currency` column. */
  readonly currency?: string;
  /** Row field holding the ISO 4217 code; wins over `currency`. */
  readonly currencyField?: string;
  /** Extra `Intl.NumberFormat` or `Intl.DateTimeFormat` options. */
  readonly options?: Intl.NumberFormatOptions | Intl.DateTimeFormatOptions;
}

/** A formatter that reads the locale on each call, so it follows changes. */
export function localeFormatter(
  format: WarGridColumnFormat,
  locale: () => string,
): (value: unknown, row: object) => string {
  const cache = new Map<string, (value: number | Date) => string>();
  const formatterFor = (code: string | undefined) => {
    const language = locale();
    const key = `${language}|${code ?? ''}`;
    let found = cache.get(key);
    if (found) return found;
    if (format.type === 'date') {
      const date = new Intl.DateTimeFormat(language, {
        // `YYYY-MM-DD` is midnight UTC: show that day everywhere.
        timeZone: 'UTC',
        ...(format.options as Intl.DateTimeFormatOptions),
      });
      found = (value) => date.format(value);
    } else {
      const number = new Intl.NumberFormat(language, {
        ...(code && { style: 'currency', currency: code }),
        ...(format.options as Intl.NumberFormatOptions),
      });
      found = (value) => number.format(value as number);
    }
    cache.set(key, found);
    return found;
  };
  return (value, row) => {
    if (value === null || value === undefined || value === '') return '';
    const input =
      format.type === 'date'
        ? new Date(value as string | number | Date)
        : Number(value);
    if (Number.isNaN(Number(input))) return formatCellText(value);
    const own = format.currencyField
      ? (row as Record<string, unknown>)[format.currencyField]
      : undefined;
    const code =
      format.type === 'currency'
        ? typeof own === 'string' && own
          ? own
          : format.currency
        : undefined;
    try {
      return formatterFor(code)(input);
    } catch {
      // A malformed locale or currency code must not break the cell.
      return formatCellText(value);
    }
  };
}
