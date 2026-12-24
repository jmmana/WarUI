import { getValueDay, getValueSeconds } from './time-clock.js';
import { getInstant } from './time-dst.js';
import { getTimeRefusal } from './time-limits.js';
import type { WarDatePicker } from './war-date-picker.js';

/** The start and the end of `start/end`; either may be `''`. */
export function getRangeEnds(value: string): [string, string] {
  const [start = '', end = ''] = value.split('/');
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

/** Whether a disabled day or time lies between two ends. */
function hasDisabledBetween(
  host: WarDatePicker,
  start: string,
  end: string,
): boolean {
  const first = getValueDay(start);
  const last = getValueDay(end);
  const from = getValueSeconds(start)!;
  const length = getDuration(host, start, end)! * 60;
  for (let day = first; day && day < last; day = getShiftedDay(day, 1))
    if (host['findDateProblem'](getShiftedDay(day, 1))) return true;
  // Each step of a quarter of an hour is enough to meet a disabled range.
  for (let at = 900; at < length; at += 900) {
    const moment = from + at;
    const day = first ? getShiftedDay(first, Math.floor(moment / 86_400)) : '';
    if (getTimeRefusal(host, day, moment % 86_400) === 'disabled') return true;
  }
  return false;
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
  return !host.contiguousOnly || !hasDisabledBetween(host, start, end);
}
