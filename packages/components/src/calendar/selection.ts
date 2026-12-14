import type { DateRange, ExtraOptions } from './extra-options.js';

/** Pure date-selection rules for WarCalendar (CALE-A02-F18, F21). */

export function parseDay(value: string | Date | undefined): Date | null {
  if (value === undefined) return null;
  const date = value instanceof Date ? value : new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);
  return Number.isNaN(date.getTime()) ? null : new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** `start` is inclusive and `end` exclusive, like `validRange` in FullCalendar. */
export function inValidRange(range: DateRange | null, date: Date): boolean {
  if (!range) return true;
  const start = parseDay(range.start);
  const end = parseDay(range.end);
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  if (start && day < start) return false;
  if (end && day >= end) return false;
  return true;
}

export function isDateDisabled(options: Pick<ExtraOptions, 'validRange' | 'dateDisabled'>, date: Date): boolean {
  if (!inValidRange(options.validRange, date)) return true;
  return options.dateDisabled?.(date) === true;
}

/** Orders two dates and returns the inclusive day span between them. */
export function orderedRange(a: Date, b: Date): { start: Date; end: Date } {
  const first = a <= b ? a : b;
  const last = a <= b ? b : a;
  return {
    start: new Date(first.getFullYear(), first.getMonth(), first.getDate()),
    end: new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1),
  };
}

export function dateFromIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d);
}
