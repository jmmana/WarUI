import { DAY_MS, dayWall } from './day-rules.js';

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

// Names published in 2.0.0.
export { getPickedRange as pickRange, getRangeFromWalls as rangeFromWalls } from './range-picking.js';
