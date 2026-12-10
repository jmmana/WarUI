import type { WarDateTimePickerRange } from './range-selection.js';

export type WarDateTimePickerRangeGranularity =
  'day' | 'week' | 'month' | 'quarter' | 'year' | 'custom' | 'retail';

export interface WarDateTimePickerPeriod {
  start: string;
  end: string;
  label?: string;
}

/** A retail calendar: periods of `pattern` weeks, years starting on `yearStart`. */
export interface WarDateTimePickerRetailCalendar {
  /** ISO day the first retail year starts on (a week start). */
  yearStart: string;
  /** Weeks per period; 4-4-5 by default, repeated each quarter. */
  pattern?: number[];
  /** Years (counted from the one starting on `yearStart`, as 0, 1, ...) that have a 53rd week added to their last period. */
  leapYears?: number[];
}

const DAY = 86_400_000;
const ms = (iso: string): number => Date.parse(`${iso}T00:00:00Z`);
const iso = (t: number): string => new Date(t).toISOString().slice(0, 10);
export const addIsoDays = (day: string, n: number): string =>
  iso(ms(day) + n * DAY);

/** The retail period containing a day, from the anchor year forwards or backwards. */
export function retailPeriod(
  day: string,
  cal: WarDateTimePickerRetailCalendar,
): WarDateTimePickerPeriod {
  const pattern = cal.pattern ?? [4, 4, 5];
  const leap = new Set(cal.leapYears ?? []);
  const weeksOf = (year: number): number => (leap.has(year) ? 53 : 52);
  const target = ms(day);
  let year = 0;
  let start = ms(cal.yearStart);
  while (start > target) start -= weeksOf(--year) * 7 * DAY;
  while (start + weeksOf(year) * 7 * DAY <= target)
    start += weeksOf(year++) * 7 * DAY;
  const lengths: number[] = [];
  while (lengths.reduce((a, b) => a + b, 0) < 52) lengths.push(...pattern);
  let total = 0;
  const widths = lengths.filter((w) => (total += w) <= 52);
  if (leap.has(year)) widths[widths.length - 1] = (widths.at(-1) ?? 0) + 1;
  let from = start;
  for (const [i, w] of widths.entries()) {
    const to = from + w * 7 * DAY;
    if (target < to)
      return {
        start: iso(from),
        end: iso(to - DAY),
        label: `P${i + 1} (${w}w)`,
      };
    from = to;
  }
  return { start: iso(start), end: iso(start + 6 * DAY) };
}

/** The period of a custom list that contains a day (or the day itself when none does). */
export function customPeriod(
  day: string,
  periods: readonly WarDateTimePickerPeriod[],
): WarDateTimePickerPeriod | undefined {
  return periods.find((p) => day >= p.start && day <= p.end);
}

/** Snaps a range outwards to whole periods. */
export function snapRange(
  range: WarDateTimePickerRange,
  of: (day: string) => WarDateTimePickerPeriod | undefined,
): WarDateTimePickerRange {
  const a = range.start ? of(range.start) : undefined;
  const b = range.end ? of(range.end) : undefined;
  return { start: a?.start ?? range.start, end: b?.end ?? range.end };
}

/** Every period between the two ends, with a cap so a bad range cannot loop. */
export function periodsIn(
  range: WarDateTimePickerRange,
  of: (day: string) => WarDateTimePickerPeriod | undefined,
): WarDateTimePickerPeriod[] {
  const out: WarDateTimePickerPeriod[] = [];
  if (!range.start || !range.end) return out;
  let day = range.start;
  while (day <= range.end && out.length < 2000) {
    const p = of(day);
    if (!p) break;
    out.push(p);
    day = addIsoDays(p.end, 1);
  }
  return out;
}

export function periodLabel(
  g: WarDateTimePickerRangeGranularity,
  p: WarDateTimePickerPeriod,
  locale: string,
): string {
  if (p.label) return p.label;
  const date = new Date(`${p.start}T00:00:00Z`);
  const fmt = (o: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...o }).format(date);
  if (g === 'month') return fmt({ month: 'long', year: 'numeric' });
  if (g === 'year') return fmt({ year: 'numeric' });
  if (g === 'quarter')
    return `Q${Math.floor(date.getUTCMonth() / 3) + 1} ${date.getUTCFullYear()}`;
  return `${fmt({ dateStyle: 'medium' })} - ${new Intl.DateTimeFormat(locale, { timeZone: 'UTC', dateStyle: 'medium' }).format(new Date(`${p.end}T00:00:00Z`))}`;
}
