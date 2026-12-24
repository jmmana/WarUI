import {
  formatJoinedValue,
  getValueDay,
  getValueSeconds,
} from './time-clock.js';
import { getPrecision } from './time-millis.js';
import {
  getShiftedDay,
  getDuration,
  getRangeEnds,
  isRangeValid,
  getJoinedRange,
} from './time-range-rules.js';
import type { WarDatePicker } from './war-date-picker.js';

export interface ComposedRange {
  value: string;
  /** No end suited the new start, so there is none now. */
  cleared: boolean;
}

/** The end that keeps the minimum length, or the old length, after a start. */
function getShiftedEnd(
  host: WarDatePicker,
  start: string,
  length: number,
): string {
  const day = getValueDay(start);
  const at = getValueSeconds(start)! + (host.minDuration ?? length) * 60;
  if (!day && at >= 86_400 && !host.allowOvernight) return '';
  const next = day ? getShiftedDay(day, Math.floor(at / 86_400)) : '';
  const end = formatJoinedValue(next, at % 86_400, getPrecision(host));
  return isRangeValid(host, start, end) ? end : '';
}

/** A new start: an end that no longer suits it is moved, cleared or swapped. */
function setStart(
  host: WarDatePicker,
  [before, end]: [string, string],
  start: string,
): ComposedRange {
  if (!end || isRangeValid(host, start, end))
    return { value: getJoinedRange(start, end), cleared: false };
  const policy = host.rangeConflict ?? 'shift';
  if (policy === 'swap' && isRangeValid(host, end, start))
    return { value: getJoinedRange(end, start), cleared: false };
  const length = Math.max(0, (before && getDuration(host, before, end)) || 0);
  const next = policy === 'clear' ? '' : getShiftedEnd(host, start, length);
  return { value: getJoinedRange(start, next), cleared: !next };
}

/** A new end: overnight it moves a day on; a day before the start starts over. */
function setEnd(
  host: WarDatePicker,
  start: string,
  end: string,
): ComposedRange {
  const day = getValueDay(end);
  if (day && start && end < start) {
    if (host.allowOvernight && day === getValueDay(start))
      end = `${getShiftedDay(day, 1)}${end.slice(10)}`;
    else if (day < getValueDay(start))
      return host.rangeConflict === 'swap'
        ? { value: getJoinedRange(end, start), cleared: false }
        : { value: getJoinedRange(end, ''), cleared: true };
  }
  return { value: getJoinedRange(start, end), cleared: false };
}

/** The range that results from a value chosen for one of its ends. */
export function getComposedRange(
  host: WarDatePicker,
  value: string,
  endpoint: 'start' | 'end',
  chosen: string,
): ComposedRange {
  const ends = getRangeEnds(value);
  return endpoint === 'start'
    ? setStart(host, ends, chosen)
    : setEnd(host, ends[0], chosen);
}
