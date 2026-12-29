/** Dates as a locale writes and reads them; the stored form never changes. */
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';

export interface DateSettings {
  readonly format?: Intl.DateTimeFormatOptions | undefined;
  readonly timeZone?: string | undefined;
  readonly calendar?: string | undefined;
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** A `Date`, an epoch number or an ISO string as an instant. */
export function parseStored(value: unknown): Date | undefined {
  if (value === '' || value === null || value === undefined) return undefined;
  const date = new Date(value as string | number | Date);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/** The formatter of a value: a day without time stays that day everywhere. */
export function getDateFormat(
  value: unknown,
  locale: string,
  { format, timeZone, calendar }: DateSettings,
): Intl.DateTimeFormat {
  const isDay = typeof value === 'string' && DAY.test(value);
  const base: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    ...(!isDay && { hour: '2-digit', minute: '2-digit' }),
  };
  const zone = isDay ? 'UTC' : timeZone;
  const options = {
    ...(format ?? base),
    ...(zone && { timeZone: zone }),
    ...(calendar && { calendar }),
  };
  try {
    return new Intl.DateTimeFormat(locale, options);
  } catch {
    return new Intl.DateTimeFormat(locale, base);
  }
}

/** The pattern a date is typed in, such as `DD/MM/YYYY`. */
export function formatPattern(format: Intl.DateTimeFormat): string {
  const names: Record<string, string> = {
    year: 'YYYY',
    month: 'MM',
    day: 'DD',
    hour: 'hh',
    minute: 'mm',
  };
  return format
    .formatToParts(new Date(Date.UTC(2001, 10, 22, 13, 45)))
    .map((part) => names[part.type] ?? part.value)
    .join('');
}

/** The wall clock of an instant in the zone of a formatter. */
function getWallTime(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US-u-ca-gregory', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(date);
  const get = (type: string) =>
    Number(parts.find((one) => one.type === type)?.value);
  const day = Date.UTC(get('year'), get('month') - 1, get('day'));
  return day + get('hour') * 3_600_000 + get('minute') * 60_000;
}

/** The fields typed, in the order the formatter writes them. */
function parseFields(
  text: string,
  format: Intl.DateTimeFormat,
): Record<string, number> | undefined {
  const sample = new Date(Date.UTC(2001, 10, 22, 13, 45));
  const order = format
    .formatToParts(sample)
    .filter((one) => /^(year|month|day|hour|minute)$/.test(one.type))
    .map((one) => one.type);
  const typed = normalizeDigits(text).match(/\d+/g) ?? [];
  if (typed.length < 3 || typed.length > order.length) return undefined;
  return Object.fromEntries(
    typed.map((one, index) => [order[index]!, Number(one)]),
  );
}

/**
 * What was typed, as an instant. Only the Gregorian calendar is read: other
 * calendars need `dateParser`.
 */
export function parseDate(
  text: string,
  format: Intl.DateTimeFormat,
): Date | undefined {
  const { calendar, timeZone } = format.resolvedOptions();
  const fields = calendar === 'gregory' ? parseFields(text, format) : undefined;
  if (!fields) return undefined;
  const { month = 0, day = 0, hour = 0, minute = 0 } = fields;
  let { year = 0 } = fields;
  // Two digits are the nearest year, 50 back and 49 ahead.
  if (year < 100) {
    const now = new Date().getUTCFullYear();
    year += now - (now % 100);
    if (year > now + 49) year -= 100;
  }
  const wall = Date.UTC(year, month - 1, day, hour, minute);
  const check = new Date(wall);
  if (check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day)
    return undefined;
  const first = wall - (getWallTime(check, timeZone) - wall);
  return new Date(wall - (getWallTime(new Date(first), timeZone) - first));
}
