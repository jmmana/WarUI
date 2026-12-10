import { DAY_MS, dayWall, isoDay } from './day-rules.js';

export type WarDateTimePickerSelection = 'single' | 'range' | 'multiple';
export type WarDateTimePickerSelectionSource = 'pointer' | 'keyboard' | 'api';

/** Detail of `war-before-selection-change`; `preventDefault()` vetoes. */
export interface WarDateTimePickerBeforeSelection {
  value: unknown;
  source: WarDateTimePickerSelectionSource;
  mode: WarDateTimePickerSelection;
  setValue: (value: unknown) => void;
  /** Holds the change until the promise settles; a result of false cancels it. */
  waitUntil: (pending: Promise<boolean | void>) => void;
}

/** Valid calendar days without duplicates, keeping the given order. */
export function cleanDays(days: readonly unknown[] | undefined): string[] {
  const out = new Set<string>();
  for (const day of days ?? [])
    if (typeof day === 'string' && dayWall(day) !== undefined) out.add(day);
  return [...out];
}

/** Every day from one to the other, both included, starting at `from`. */
export function daySpan(from: string, to: string): string[] {
  const a = dayWall(from) ?? 0;
  const b = dayWall(to) ?? 0;
  const step = b < a ? -DAY_MS : DAY_MS;
  return Array.from({ length: Math.round((b - a) / step) + 1 }, (_, i) =>
    isoDay(a + i * step),
  );
}

export interface DayLimits {
  max?: number | undefined;
  min?: number | undefined;
  behavior?: 'block' | 'replace-oldest' | undefined;
}

/** Adds days in pick order; `limited` tells that the maximum stopped or dropped one. */
export function addDays(
  current: readonly string[],
  days: readonly string[],
  { max, behavior }: DayLimits,
): { days: string[]; limited: boolean } {
  const out = [...current];
  let limited = false;
  for (const day of days) {
    if (out.includes(day)) continue;
    if (max !== undefined && out.length >= max) {
      limited = true;
      if (behavior !== 'replace-oldest' || max < 1) continue;
      out.shift();
    }
    out.push(day);
  }
  return { days: out, limited };
}
