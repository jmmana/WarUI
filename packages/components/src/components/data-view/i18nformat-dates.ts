import type { WarDataViewFormatting, WarDataViewRowColumn } from './types.js';
import { getResolvedLocale } from './i18n.js';
import { dataViewFeatures } from './features.js';

export type Item = Record<string, unknown>;


export interface FormatHost extends HTMLElement {
  locale?: string;
  formatting?: WarDataViewFormatting;
  [key: string]: unknown;
}


const CACHE_LIMIT = 64;

const dateCache = new Map<string, Intl.DateTimeFormat>();

const caches = {
  number: new Map<string, Intl.NumberFormat>(),
  date: dateCache,
};


/** Formatter instances are cached per locale and options key. */
/** Drops the oldest entry once a cache reaches its limit, so locale switches cannot leak. */
function bound(cache: Map<string, unknown>): void {
  if (cache.size >= CACHE_LIMIT)
    cache.delete(cache.keys().next().value as string);
}


function numberFormat(
  locale: string,
  options: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let format = caches.number.get(key);
  if (!format) {
    bound(caches.number);
    caches.number.set(key, (format = new Intl.NumberFormat(locale, options)));
  }
  return format;
}


export const formatterCacheSize = (): number =>
  caches.number.size + caches.date.size;


export const textOf = (raw: unknown): string =>
  typeof raw === 'string' || typeof raw === 'number' || typeof raw === 'boolean'
    ? String(raw)
    : '';


export const localeFor = (host: FormatHost): string => {
  const base = host.locale || getResolvedLocale(host);
  const nu = host.formatting?.numberingSystem;
  if (!nu) return base;
  try {
    const locale = new Intl.Locale(base, { numberingSystem: nu });
    return locale.toString();
  } catch {
    return base;
  }
};


export const message = (host: FormatHost, key: string): string =>
  dataViewFeatures.getMessage?.(host, key) ?? key;


/** Formats a number; null/undefined and NaN show localized placeholders. */
export function formatNumber(
  host: FormatHost,
  raw: unknown,
  column: WarDataViewRowColumn,
): string {
  if (raw === null || raw === undefined || raw === '')
    return message(host, 'format.empty');
  const value = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(value)) return message(host, 'format.invalidNumber');
  return numberFormat(localeFor(host), column.numberFormatOptions ?? {}).format(
    value,
  );
}


/** Currency with a per-row code; invalid or missing codes show the number plus a marker. */
export function formatCurrency(
  host: FormatHost,
  item: Item,
  column: WarDataViewRowColumn,
): string {
  const raw = item[column.field];
  if (raw === null || raw === undefined || raw === '')
    return message(host, 'format.empty');
  const value = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(value)) return message(host, 'format.invalidNumber');
  const perRow = column.currencyField ? item[column.currencyField] : undefined;
  const code = (
    typeof perRow === 'string' ? perRow : (column.currency ?? '')
  ).toUpperCase();
  const locale = localeFor(host);
  try {
    if (!/^[A-Z]{3}$/.test(code)) throw new RangeError('currency');
    return numberFormat(locale, {
      ...column.numberFormatOptions,
      style: 'currency',
      currency: code,
      currencyDisplay: column.currencyDisplay,
      currencySign: column.currencySign,
    }).format(value);
  } catch {
    const plain = numberFormat(locale, column.numberFormatOptions ?? {}).format(
      value,
    );
    return (
      dataViewFeatures.getMessage?.(host, 'format.invalidCurrency', {
        amount: plain,
      }) ?? plain
    );
  }
}


const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;


/** Parses a date value; date-only strings are calendar dates (UTC midnight). */
export function parseDate(
  raw: unknown,
  column: WarDataViewRowColumn,
): { date: Date; calendar: boolean } | undefined {
  if (raw === null || raw === undefined || raw === '') return undefined;
  const calendar =
    column.valueType === 'date' ||
    (column.valueType === undefined &&
      typeof raw === 'string' &&
      DATE_ONLY.test(raw));
  const date =
    raw instanceof Date
      ? raw
      : new Date(typeof raw === 'number' ? raw : textOf(raw));
  return Number.isNaN(date.getTime()) ? undefined : { date, calendar };
}


/** Time zone and hourCycle precedence: field, then instance, then system. */
export function dateOptions(
  host: FormatHost,
  column: WarDataViewRowColumn,
  calendar: boolean,
): Intl.DateTimeFormatOptions {
  const field = column.dateTimeFormatOptions ?? {};
  const options: Intl.DateTimeFormatOptions = { ...field };
  if (
    !options.dateStyle &&
    !options.timeStyle &&
    !options.year &&
    !options.month &&
    !options.day &&
    !options.hour
  )
    Object.assign(
      options,
      calendar
        ? { dateStyle: 'medium' }
        : { dateStyle: 'medium', timeStyle: 'short' },
    );
  options.timeZone = calendar
    ? 'UTC'
    : (field.timeZone ?? host.formatting?.timeZone);
  if (!options.hourCycle && !options.hour12 && host.formatting?.hourCycle)
    options.hourCycle = host.formatting.hourCycle;
  return options;
}


export function formatDateText(
  host: FormatHost,
  raw: unknown,
  column: WarDataViewRowColumn,
): { text: string; iso?: string } {
  const parsed = parseDate(raw, column);
  if (!parsed) {
    return {
      text:
        raw === null || raw === undefined || raw === ''
          ? message(host, 'format.empty')
          : message(host, 'format.invalidDate'),
    };
  }
  const locale = localeFor(host);
  const options = dateOptions(host, column, parsed.calendar);
  const key = `${locale}|${JSON.stringify(options)}`;
  let format = dateCache.get(key);
  if (!format) bound(dateCache);
  dateCache.set(key, (format = new Intl.DateTimeFormat(locale, options)));
  return {
    text: format.format(parsed.date),
    iso: parsed.calendar
      ? parsed.date.toISOString().slice(0, 10)
      : parsed.date.toISOString(),
  };
}
