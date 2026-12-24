import { getPrecision } from './time-millis.js';
import { offsetAt, wallToInstant } from '@warlockcode/warui-core/datetime/zone';
import {
  formatJoinedValue,
  getValueDay,
  getValueSeconds,
} from './time-clock.js';
import { formatIsoDay } from './time-today.js';
import { getZone } from './time-zone.js';
import type { WarDatePicker } from './war-date-picker.js';

const DAY = 86_400_000;

/** A time of one day of `timeZone`: its wall clock and the instants it names. */
interface ZonedTime {
  zone: string;
  wall: number;
  /** None in a DST gap, two in an overlap, earlier first. */
  instants: number[];
}

/** Undefined unless there is a `timeZone`, a day and a time. */
export function getZonedTime(
  host: WarDatePicker,
  day: string,
  seconds: number | undefined,
): ZonedTime | undefined {
  if (!host.timeZone || !day || seconds === undefined) return undefined;
  const zone = getZone(host);
  const wall = Date.parse(`${day}T00:00:00Z`) + Math.round(seconds * 1000);
  const offsets = new Set(
    [wall - DAY, wall + DAY].map((at) => offsetAt(at, zone)),
  );
  const instants = [...offsets]
    .filter((offset) => offsetAt(wall - offset, zone) === offset)
    .map((offset) => wall - offset)
    .sort((a, b) => a - b);
  return { zone, wall, instants };
}

/** Whether `dstGapPolicy="disable"` refuses a time the clock skips. */
export function isRefusedByGap(
  host: WarDatePicker,
  day: string,
  seconds: number,
): boolean {
  if (host.dstGapPolicy !== 'disable') return false;
  return getZonedTime(host, day, seconds)?.instants.length === 0;
}

/** A time the clock skips, moved by the length of the gap as `dstGapPolicy` says. */
export function getShiftedValue(host: WarDatePicker, value: string): string {
  const day = getValueDay(value);
  const time = getZonedTime(host, day, getValueSeconds(value));
  if (!time || time.instants.length || host.dstGapPolicy === 'disable')
    return value;
  const gap =
    offsetAt(time.wall + DAY, time.zone) - offsetAt(time.wall - DAY, time.zone);
  const moved = new Date(
    time.wall + (host.dstGapPolicy === 'backward' ? -gap : gap),
  );
  const seconds =
    moved.getUTCHours() * 3600 +
    moved.getUTCMinutes() * 60 +
    moved.getUTCSeconds() +
    moved.getUTCMilliseconds() / 1000;
  const local = new Date(
    moved.getUTCFullYear(),
    moved.getUTCMonth(),
    moved.getUTCDate(),
  );
  return formatJoinedValue(formatIsoDay(local), seconds, getPrecision(host));
}

/** The value as a moment, `…Z`; `overlap` picks one of a repeated time. */
export function getInstant(
  host: WarDatePicker,
  value: string,
  overlap: 'earlier' | 'later' | undefined,
): string | undefined {
  const time = getZonedTime(host, getValueDay(value), getValueSeconds(value));
  if (!time) return undefined;
  const side =
    overlap ?? (host.dstOverlapPolicy === 'later' ? 'later' : 'earlier');
  return new Date(wallToInstant(time.wall, time.zone, side)).toISOString();
}
