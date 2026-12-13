import type { WarDateTimePickerRange } from './range-selection.js';

export type WarDateTimePickerCompareMode =
  | 'previous-period'
  | 'previous-year'
  | 'weekday-aligned'
  | 'week-aligned-year'
  | 'custom';
export type WarDateTimePickerOverlapPolicy = 'allow' | 'merge' | 'reject';
export interface WarDateTimePickerNamedRange {
  start: string;
  end: string;
  label?: string;
}

const DAY = 86_400_000;
const ms = (d: string): number => Date.parse(`${d}T00:00:00Z`);
const iso = (t: number): string => new Date(t).toISOString().slice(0, 10);
export const days = (a: string, b: string): number =>
  Math.round((ms(b) - ms(a)) / DAY) + 1;

const shiftYear = (d: string, n: number): string => {
  const t = new Date(`${d}T00:00:00Z`);
  const m = t.getUTCMonth();
  t.setUTCFullYear(t.getUTCFullYear() + n);
  if (t.getUTCMonth() !== m) t.setUTCDate(0); // 29 Feb -> 28 Feb
  return iso(t.getTime());
};

/** The range to compare against, derived from the primary range. */
export function comparisonFor(
  mode: WarDateTimePickerCompareMode,
  primary: { start: string; end: string },
  custom?: { start: string; end: string },
  lockLength?: boolean,
): { start: string; end: string } | undefined {
  const len = days(primary.start, primary.end);
  if (mode === 'custom') {
    if (!custom) return undefined;
    return lockLength
      ? { start: custom.start, end: iso(ms(custom.start) + (len - 1) * DAY) }
      : custom;
  }
  if (mode === 'previous-period' || mode === 'weekday-aligned') {
    const end = iso(ms(primary.start) - DAY);
    const start = iso(ms(end) - (len - 1) * DAY);
    if (mode === 'previous-period') return { start, end };
    // keep the same weekday for the start by moving back whole weeks
    const weeks = Math.ceil(len / 7);
    const s = iso(ms(primary.start) - weeks * 7 * DAY);
    return { start: s, end: iso(ms(s) + (len - 1) * DAY) };
  }
  if (mode === 'previous-year')
    return {
      start: shiftYear(primary.start, -1),
      end: shiftYear(primary.end, -1),
    };
  // week-aligned year over year: 52 weeks back keeps weekdays
  return {
    start: iso(ms(primary.start) - 364 * DAY),
    end: iso(ms(primary.end) - 364 * DAY),
  };
}

export const overlaps = (
  a: { start: string; end: string },
  b: { start: string; end: string },
): boolean => a.start <= b.end && b.start <= a.end;

/** Adds a range to a list under an overlap policy; null when it is rejected. */
export function addToRanges(
  list: readonly WarDateTimePickerNamedRange[],
  next: WarDateTimePickerNamedRange,
  policy: WarDateTimePickerOverlapPolicy,
  limit?: number,
): WarDateTimePickerNamedRange[] | null {
  let out = [...list];
  if (policy !== 'allow') {
    const hit = out.filter((r) => overlaps(r, next));
    if (hit.length && policy === 'reject') return null;
    if (hit.length) {
      const merged = {
        ...next,
        start: [next.start, ...hit.map((r) => r.start)].sort()[0]!,
        end: [next.end, ...hit.map((r) => r.end)].sort().at(-1)!,
      };
      out = out.filter((r) => !hit.includes(r));
      next = merged;
    }
  }
  out.push(next);
  out.sort((a, b) => (a.start < b.start ? -1 : 1));
  if (limit !== undefined && out.length > limit) return null;
  return out;
}

export function serializeCombined(value: unknown): string {
  return JSON.stringify(value);
}

export function parseCombined(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export const sameDay = (
  r: WarDateTimePickerRange | undefined,
  d: string,
): boolean => !!r?.start && d >= r.start && d <= (r.end ?? r.start);
