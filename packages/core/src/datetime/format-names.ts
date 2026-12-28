import type { MeridiemLabels } from './format-options.js';

export const TOKEN =
  /'((?:[^']|'')*)'|yyyy|yy|YYYY|MMMM|MMM|MM|M|dd|d|EEEE|EEE|HH|H|hh|h|mm|ss|SSS|a|A|ww|\{q\}/g;

export const pad = (n: number, w = 2): string => String(n).padStart(w, '0');


function names(
  locale: string | undefined,
  options: Intl.DateTimeFormatOptions,
  count: number,
  base: (i: number) => number,
): string[] {
  const f = new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
  return Array.from({ length: count }, (_, i) => f.format(new Date(base(i))));
}


export const monthNames = (
  locale?: string,
  width: 'long' | 'short' | 'narrow' = 'long',
): string[] =>
  names(locale, { month: width }, 12, (i) => Date.UTC(2024, i, 15));

export const weekdayNames = (
  locale?: string,
  width: 'long' | 'short' | 'narrow' = 'short',
): string[] =>
  names(locale, { weekday: width }, 7, (i) => Date.UTC(2024, 0, 7 + i));


export function dayPeriods(
  locale?: string,
  labels?: MeridiemLabels,
): MeridiemLabels {
  if (labels) return labels;
  const part = (h: number): string =>
    new Intl.DateTimeFormat(locale, {
      hour: 'numeric',
      hour12: true,
      timeZone: 'UTC',
    })
      .formatToParts(new Date(Date.UTC(2024, 0, 1, h)))
      .find((p) => p.type === 'dayPeriod')?.value ?? (h < 12 ? 'AM' : 'PM');
  return { am: part(3), pm: part(15) };
}
