import { formatTokens, monthNames, parseTokens } from '@warlockcode/warui-core/datetime/format';
import { type DateTimeConfig } from '@warlockcode/warui-core/datetime/model';

const NUMERIC: Record<string, number> = {
  yyyy: 4,
  yy: 2,
  MM: 2,
  M: 2,
  dd: 2,
  d: 2,
};
const TOKENS = /yyyy|yy|MM|M|dd|d/g;
const isoDay = (wall: number): string =>
  new Date(wall).toISOString().slice(0, 10);

/** Puts typed digits into a numeric date pattern, adding the separators itself. */
export function maskDate(text: string, pattern: string): string {
  let digits = text.replace(/\D/g, '');
  const parts = pattern.match(TOKENS) ?? [];
  const literals = pattern.split(TOKENS);
  let out = literals[0] ?? '';
  for (const [i, part] of parts.entries()) {
    const size = NUMERIC[part] ?? 2;
    out += digits.slice(0, size);
    if (digits.length < size) break;
    digits = digits.slice(size);
    out += literals[i + 1] ?? '';
  }
  return digits === text ? text : out;
}

/**
 * Completes `5` (day) or `3/5` (month and day, in the order of the pattern)
 * from a reference day. Returns the full date parts, or undefined.
 */
export function completeDate(
  text: string,
  pattern: string,
  reference: number,
): { year: number; month: number; day: number } | undefined {
  const match = /^(\d{1,2})(?:\s*[-/. ]\s*(\d{1,2}))?[-/.]?$/.exec(text);
  if (!match) return undefined;
  const ref = new Date(reference);
  const year = ref.getUTCFullYear();
  const [, first, second] = match;
  if (second === undefined)
    return { year, month: ref.getUTCMonth() + 1, day: Number(first) };
  const monthFirst = pattern.indexOf('M') < pattern.indexOf('d');
  return {
    year,
    month: Number(monthFirst ? first : second),
    day: Number(monthFirst ? second : first),
  };
}

/**
 * Reads variations of a numeric or named date: any of `/ . - ,` or spaces,
 * month names, and a leading weekday.
 */
export function looseDate(
  text: string,
  pattern: string,
  locale?: string,
): { year: number; month: number; day: number } | undefined {
  const words = text.toLowerCase().split(/[\s./,-]+/u);
  const parts = words.filter(Boolean);
  if (parts.length === 4 && !/\d/.test(parts[0]!)) parts.shift();
  if (parts.length !== 3) return undefined;
  const order = [...'yMd'].sort(
    (a, b) => pattern.indexOf(a) - pattern.indexOf(b),
  );
  const named = [
    ...monthNames(locale, 'long'),
    ...monthNames(locale, 'short'),
  ].map((name) => name.toLowerCase().replace(/\.$/, ''));
  const nameAt = parts.findIndex((p) => named.includes(p));
  let month: number | undefined;
  if (nameAt >= 0) {
    month = (named.indexOf(parts[nameAt]!) % 12) + 1;
    parts.splice(nameAt, 1);
    order.splice(order.indexOf('M'), 1);
  }
  const year = parts.findIndex((p) => /^\d{4}$/.test(p));
  const found: Record<string, number> = {};
  if (year >= 0) {
    found.y = Number(parts[year]);
    parts.splice(year, 1);
    order.splice(order.indexOf('y'), 1);
  }
  if (parts.length !== order.length) return undefined;
  for (const [i, key] of order.entries()) {
    if (!/^\d{1,2}$/.test(parts[i]!)) return undefined;
    found[key] = Number(parts[i]);
  }
  month ??= found.M;
  return found.y === undefined || found.y < 100 || !month || !found.d
    ? undefined
    : { year: found.y, month, day: found.d };
}

/** Value hooks so strings go in and come out with `valueFormat` (a token pattern). */
export function valueFormatHooks(
  pattern: string,
): Pick<DateTimeConfig, 'parseValue' | 'serializeValue'> {
  return {
    parseValue(raw) {
      if (typeof raw !== 'string') return raw;
      const p = parseTokens(raw, pattern);
      if (p?.year === undefined || !p.month || !p.day) return raw;
      return isoDay(Date.UTC(p.year, p.month - 1, p.day));
    },
    serializeValue(value) {
      if (typeof value !== 'string') return value;
      const wall = Date.parse(value.slice(0, 10));
      return Number.isNaN(wall) ? value : formatTokens(wall, pattern);
    },
  };
}

/** Value hooks for time mode: the value is text in `valueFormat`, always ASCII and locale-free. */
export function timeValueFormatHooks(
  pattern: string,
): Pick<DateTimeConfig, 'parseValue' | 'serializeValue'> {
  const pad = (n: number, w = 2): string => String(n).padStart(w, '0');
  return {
    parseValue(raw) {
      if (typeof raw !== 'string') return raw;
      const p = parseTokens(raw, pattern, { locale: 'en' });
      if (p?.hour === undefined) return raw;
      return `${pad(p.hour)}:${pad(p.minute ?? 0)}:${pad(p.second ?? 0)}.${pad(p.millisecond ?? 0, 3)}`;
    },
    serializeValue(value) {
      if (typeof value !== 'string') return value;
      const ms = Date.parse(`1970-01-01T${value}Z`);
      return Number.isNaN(ms)
        ? value
        : formatTokens(ms, pattern, { locale: 'en' });
    },
  };
}
