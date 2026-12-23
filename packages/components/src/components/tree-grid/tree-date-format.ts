import { asciiDigits } from './tree-number-format.js';

// ------------------------------------------------------------------- dates

/** Date display options of a column. */
export interface TreeDateFormat extends Intl.DateTimeFormatOptions {
  locale?: string;
  /** Treats values as calendar dates: never shifted by a time zone. */
  dateOnly?: boolean;
}


const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

const dfCache = new Map<string, Intl.DateTimeFormat>();


/** Converts a value to a Date, or undefined when it is not a valid date. */
export function treeToDate(value: unknown): Date | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  const d =
    value instanceof Date
      ? value
      : typeof value === 'string' && DATE_ONLY.test(value)
        ? new Date(`${value}T00:00:00Z`)
        : new Date(value as string | number);
  return Number.isNaN(d.getTime()) ? undefined : d;
}


const warnedCalendars = new Set<string>();


/** Formats a date through Intl.DateTimeFormat; invalid values are empty. */
export function treeFormatDate(
  value: unknown,
  locale: string,
  options: TreeDateFormat = {},
  context: {
    timeZone?: string;
    calendar?: string;
    warn?: (m: string) => void;
  } = {},
): string {
  const d = treeToDate(value);
  if (!d) return '';
  const { locale: own, dateOnly, ...rest } = options;
  const dateLike =
    dateOnly ?? (typeof value === 'string' && DATE_ONLY.test(value));
  const opts: Intl.DateTimeFormatOptions = { ...rest };
  if (!opts.dateStyle && !opts.timeStyle && !Object.keys(rest).length)
    Object.assign(opts, { year: 'numeric', month: 'numeric', day: 'numeric' });
  opts.timeZone = dateLike
    ? 'UTC'
    : (rest.timeZone ?? context.timeZone ?? 'UTC');
  const calendar = rest.calendar ?? context.calendar;
  const make = (cal: string | undefined) => {
    const o = cal ? { ...opts, calendar: cal } : opts;
    const key = `${own ?? locale}|${JSON.stringify(o)}`;
    let f = dfCache.get(key);
    if (!f) {
      f = new Intl.DateTimeFormat(own ?? locale, o);
      dfCache.set(key, f);
      if (dfCache.size > 200) dfCache.delete(dfCache.keys().next().value!);
    }
    return f;
  };
  try {
    return make(calendar).format(d);
  } catch {
    if (calendar && !warnedCalendars.has(calendar)) {
      warnedCalendars.add(calendar);
      context.warn?.(`unsupported calendar "${calendar}"; using gregory`);
    }
    try {
      return make('gregory').format(d);
    } catch {
      return '';
    }
  }
}


/** The order of day, month and year in a locale's numeric dates. */
export function treeDateOrder(locale: string): ('day' | 'month' | 'year')[] {
  try {
    return new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      timeZone: 'UTC',
    })
      .formatToParts(new Date(Date.UTC(2001, 10, 23)))
      .map((p) => p.type)
      .filter(
        (t): t is 'day' | 'month' | 'year' =>
          t === 'day' || t === 'month' || t === 'year',
      );
  } catch {
    return ['year', 'month', 'day'];
  }
}


/** Parses typed numeric dates by the locale's field order, as ISO text. */
export function treeParseLocaleDate(
  text: string,
  locale: string,
): string | undefined {
  const parts = asciiDigits(text.trim())
    .split(/[^\d]+/)
    .filter(Boolean);
  if (parts.length !== 3) return undefined;
  const order = treeDateOrder(locale);
  const f: Record<string, number> = {};
  order.forEach((k, i) => (f[k] = Number(parts[i])));
  let year = f['year']!;
  if (year < 100) year += 2000;
  const d = new Date(Date.UTC(year, f['month']! - 1, f['day']));
  if (
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() !== f['month']! - 1 ||
    d.getUTCDate() !== f['day']
  )
    return undefined;
  return d.toISOString().slice(0, 10);
}
