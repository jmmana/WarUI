/** Wall-clock reading of one instant in one zone. Daylight saving comes from `Intl`. */
import {
  inferType,
  parseValue,
} from '@warlockcode/warui-core/datetime/codec';
import {
  instantToWall,
  isValidZone,
  resolveZone,
  wallParts,
} from '@warlockcode/warui-core/datetime/zone';
import type { WarClockHourCycle } from './clock-types.js';

const DAY = 86_400_000;
const HOUR = 3_600_000;
const formatters = new Map<string, Intl.DateTimeFormat>();

export interface ClockOptions {
  timeZone: string;
  localZone: string;
  locale: string;
  hourCycle: WarClockHourCycle | undefined;
  showSeconds: boolean;
}

export interface ClockReading {
  zone: string;
  /** ISO 8601 with the zone's offset, for `datetime`. */
  iso: string;
  parts: Intl.DateTimeFormatPart[];
  text: string;
  hour: number;
  minute: number;
  second: number;
  millisecond: number;
  /** Calendar days ahead (+) or behind (-) the local zone. */
  dayDifference: number;
  /** Hours ahead (+) or behind (-) the local zone. */
  hourDifference: number;
  isNight: boolean;
}

function getFormatter(
  locale: string,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, options);
    formatters.set(key, formatter);
  }
  return formatter;
}

function formatIso(instant: number, wall: number): string {
  const minutes = Math.round((wall - instant) / 60_000);
  const pad = (value: number) => String(Math.trunc(value)).padStart(2, '0');
  const sign = minutes < 0 ? '-' : '+';
  const offset = `${sign}${pad(Math.abs(minutes) / 60)}:${pad(Math.abs(minutes) % 60)}`;
  return `${new Date(wall).toISOString().slice(0, 19)}${offset}`;
}

/** The date of the instant in the zone, such as `Mon, Mar 9`. */
export function formatClockDate(
  instant: number,
  zone: string,
  locale: string,
): string {
  return getFormatter(locale, {
    timeZone: zone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(instant);
}

/** The zone as its long name or its offset from UTC. */
export function formatZoneName(
  instant: number,
  zone: string,
  locale: string,
  style: 'long' | 'shortOffset',
): string {
  const parts = getFormatter(locale, {
    timeZone: zone,
    timeZoneName: style,
  }).formatToParts(instant);
  return parts.find((part) => part.type === 'timeZoneName')?.value ?? '';
}

/** A readable place name from an IANA id: `America/New_York` gives `New York`. */
export function formatZoneCity(zone: string): string {
  return zone.slice(zone.lastIndexOf('/') + 1).replaceAll('_', ' ');
}

/** `tomorrow · +8 hr` against the local zone; empty when both agree. */
export function formatDifference(
  reading: ClockReading,
  locale: string,
): string {
  if (!reading.hourDifference) return '';
  const day = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(
    reading.dayDifference,
    'day',
  );
  const hours = new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: 'hour',
    signDisplay: 'always',
    maximumFractionDigits: 2,
  }).format(reading.hourDifference);
  return `${day} · ${hours}`;
}

/**
 * Epoch ms of a `Date`, a number or ISO text; text without an offset is wall
 * time in the clock's zone. `NaN` when it cannot be read.
 */
export function resolveInstant(
  value: Date | number | string,
  timeZone: string,
): number {
  const raw =
    typeof value === 'string' && /^-?\d+$/.test(value) ? Number(value) : value;
  const parsed = parseValue(raw, inferType(raw) ?? 'iso', {
    zone: resolveZone(timeZone),
    overlap: 'earlier',
    epochUnit: 'ms',
    isoFormat: 'local',
    isoPrecision: 'second',
  });
  return parsed.kind === 'ok' ? parsed.ms : Number.NaN;
}

/** Reads an instant in a zone; `undefined` when a zone does not exist. */
export function getClockReading(
  instant: number,
  options: ClockOptions,
): ClockReading | undefined {
  const zone = resolveZone(options.timeZone);
  const local = resolveZone(options.localZone);
  if (!isValidZone(zone) || !isValidZone(local)) return undefined;
  const wall = instantToWall(instant, zone);
  const localWall = instantToWall(instant, local);
  const { hour, minute, second, millisecond } = wallParts(wall);
  const parts = getFormatter(options.locale, {
    timeZone: zone,
    hour: options.hourCycle === 'h23' ? '2-digit' : 'numeric',
    minute: '2-digit',
    ...(options.showSeconds ? { second: '2-digit' } : {}),
    ...(options.hourCycle ? { hourCycle: options.hourCycle } : {}),
  }).formatToParts(instant);
  return {
    zone,
    iso: formatIso(instant, wall),
    parts,
    text: parts.map((part) => part.value).join(''),
    hour,
    minute,
    second,
    millisecond,
    dayDifference: Math.floor(wall / DAY) - Math.floor(localWall / DAY),
    hourDifference: (wall - localWall) / HOUR,
    isNight: hour < 6 || hour >= 18,
  };
}
