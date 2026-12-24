import { getValueDay, getValueSeconds } from './time-clock.js';
import { getInstant } from './time-dst.js';
import { hasBlockedBetween } from './time-range-blocked.js';
import type { WarDatePicker } from './war-date-picker.js';

/** The start and the end of `start/end`; either may be `''`. */
export function getRangeEnds(value: string): [string, string] {
  const [start = '', end = ''] = (value || '').split('/');
  return [start, end];
}

/** `start/end`, or `''` when there is neither. */
export const getJoinedRange = (start: string, end: string): string =>
  start || end ? `${start}/${end}` : '';

/** The day `count` days after a day. */
export const getShiftedDay = (day: string, count: number): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) + count * 86_400_000)
    .toISOString()
    .slice(0, 10);

/** The moment of a dated value; a time of day is counted from zero. */
function getMoment(host: WarDatePicker, value: string): number {
  if (!getValueDay(value)) return (getValueSeconds(value) ?? NaN) * 1000;
  return Date.parse(getInstant(host, value, undefined) ?? value);
}

/** Minutes really elapsed from start to end, across any change of the clock. */
export function getDuration(
  host: WarDatePicker,
  start: string,
  end: string,
): number | undefined {
  let minutes = (getMoment(host, end) - getMoment(host, start)) / 60_000;
  if (Number.isNaN(minutes)) return undefined;
  if (minutes < 0 && !getValueDay(start) && host.allowOvernight)
    minutes += 1440;
  return minutes;
}

/** Whether an end suits a start: order, duration and, if asked, no gaps. */
export function isRangeValid(
  host: WarDatePicker,
  start: string,
  end: string,
): boolean {
  const minutes = getDuration(host, start, end);
  if (minutes === undefined || minutes < 0) return false;
  if (host.minDuration !== undefined && minutes < host.minDuration)
    return false;
  if (host.maxDuration !== undefined && minutes > host.maxDuration)
    return false;
  if (!host.contiguousOnly) return true;
  // By the clock, not by time elapsed: that is how times are disabled.
  const day = Date.parse(getValueDay(end)) - Date.parse(getValueDay(start));
  let length = getValueSeconds(end)! - getValueSeconds(start)!;
  length += day ? day / 1000 : length < 0 ? 86_400 : 0;
  return !hasBlockedBetween(host, start, length);
}
