import {
  parseIsoTime,
  toIsoTime,
} from '@warlockcode/warui-core/datetime/plain-time';
import type { WarHourCycle } from './time-types.js';

/** The day of a value, `''` when it has none. */
export const getValueDay = (value: string): string =>
  /^\d{4}-\d\d-\d\d/.exec(value)?.[0] ?? '';

/** The seconds since midnight of a value, undefined when it has no time. */
export const getValueSeconds = (value: string): number | undefined =>
  parseIsoTime(value.slice(value.indexOf('T') + 1));

/** A value from its day (may be `''`) and time (may be missing). */
export function formatJoinedValue(
  day: string,
  seconds: number | undefined,
  withSeconds: boolean,
): string {
  if (seconds === undefined) return day;
  const time = toIsoTime(seconds, withSeconds);
  return day ? `${day}T${time}` : time;
}

/** Whether the cycle writes AM and PM. */
export const isTwelveHour = (cycle: WarHourCycle): boolean =>
  cycle === 'h11' || cycle === 'h12';

/** The number the hour column and the input show for an hour of 0 to 23. */
export function getShownHour(hour: number, cycle: WarHourCycle): number {
  if (cycle === 'h23') return hour;
  if (cycle === 'h24') return hour || 24;
  return cycle === 'h11' ? hour % 12 : hour % 12 || 12;
}

/** A number with at least two digits. */
export const formatTwoDigits = (n: number): string =>
  String(n).padStart(2, '0');
