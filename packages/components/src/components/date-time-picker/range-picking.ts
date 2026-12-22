import { isoDay } from './day-rules.js';
import { type WarDateTimePickerRange, type WarDateTimePickerRangeViolation, type RangeRules, rangeViolation } from './range-selection.js';

/**
 * The next range after picking a day: the first pick starts it, the second closes it.
 * An earlier second pick swaps the ends. A pick that breaks a rule leaves the range as it was.
 */
export function getPickedRange(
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

/** The range between two days, earliest first. */
export function getRangeFromWalls(a: number, b: number): WarDateTimePickerRange {
  return { start: isoDay(Math.min(a, b)), end: isoDay(Math.max(a, b)) };
}
