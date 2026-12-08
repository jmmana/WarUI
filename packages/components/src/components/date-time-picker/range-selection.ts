import { DAY_MS, dayWall, isoDay } from './day-rules.js';

export interface WarDateTimePickerRange {
  start: string | null;
  end: string | null;
}

export type WarDateTimePickerRangeViolation =
  'min-length' | 'max-length' | 'disabled-inside' | 'order' | 'incomplete';

export interface RangeRules {
  minLength?: number | undefined;
  maxLength?: number | undefined;
  unit: 'days' | 'nights';
  allowDisabledInside: boolean;
  blocked: (wall: number) => boolean;
}

export const EMPTY_RANGE: WarDateTimePickerRange = { start: null, end: null };

export function rangeLength(
  start: string,
  end: string,
  unit: 'days' | 'nights',
): number {
  const nights = Math.round(
    ((dayWall(end) ?? 0) - (dayWall(start) ?? 0)) / DAY_MS,
  );
  return unit === 'nights' ? nights : nights + 1;
}

export function rangeViolation(
  range: WarDateTimePickerRange,
  rules: RangeRules,
): WarDateTimePickerRangeViolation | undefined {
  const { start, end } = range;
  if (!start || !end) return start || end ? 'incomplete' : undefined;
  if (end < start) return 'order';
  const length = rangeLength(start, end, rules.unit);
  if (rules.minLength !== undefined && length < rules.minLength)
    return 'min-length';
  if (rules.maxLength !== undefined && length > rules.maxLength)
    return 'max-length';
  if (!rules.allowDisabledInside) {
    const last = dayWall(end) ?? 0;
    for (let wall = dayWall(start) ?? 0; wall <= last; wall += DAY_MS)
      if (rules.blocked(wall)) return 'disabled-inside';
  }
  return undefined;
}

/**
 * The next range after picking a day: the first pick starts it, the second closes it.
 * An earlier second pick swaps the ends. A pick that breaks a rule leaves the range as it was.
 */
export function pickRange(
  current: WarDateTimePickerRange,
  day: string,
  rules: RangeRules,
  edit?: 'start' | 'end',
): {
  range: WarDateTimePickerRange;
  violation?: WarDateTimePickerRangeViolation;
} {
  let next: WarDateTimePickerRange;
  if (edit && current.start && current.end) next = { ...current, [edit]: day };
  else if (current.start && !current.end)
    next = { start: current.start, end: day };
  else next = { start: day, end: null };
  if (next.start && next.end && next.end < next.start)
    next = { start: next.end, end: next.start };
  const violation = rangeViolation(next, rules);
  if (violation && violation !== 'incomplete')
    return { range: current, violation };
  return { range: next };
}

export function rangeFromWalls(a: number, b: number): WarDateTimePickerRange {
  return { start: isoDay(Math.min(a, b)), end: isoDay(Math.max(a, b)) };
}
