import { getValueDay, getValueSeconds } from './time-clock.js';
import { isRefusedByCallback, parseBound } from './time-limits.js';
import type { WarDatePicker } from './war-date-picker.js';

const DAY = 86_400;

/** What is known after one start: the days looked at, and the first block. */
interface Scan {
  key: unknown[];
  /** Days after the day of the start still to look at. */
  next: number;
  /** Seconds from midnight of the first day. */
  first?: number;
}

const scans = new WeakMap<WarDatePicker, Scan>();

/** Forgets what was found: what is disabled may have changed. */
export function handleBlockedReset(host: WarDatePicker): void {
  scans.delete(host);
}

/** The seconds between two times the picker can tell apart. */
function getGrain(host: WarDatePicker): number {
  if (host.showSeconds) return host.secondStep || 1;
  if (host.showMinutes === false) return (host.hourStep || 1) * 3600;
  return (host.minuteStep || 1) * 60;
}

/** The first time of a day, after `from`, that `isTimeDisabled` refuses. */
function getRefused(
  host: WarDatePicker,
  day: string,
  from: number,
  to: number,
): number | undefined {
  if (!host.isTimeDisabled) return undefined;
  const grain = getGrain(host);
  // A later day is looked at from its midnight.
  const next = from < 0 ? 0 : (Math.floor(from / grain) + 1) * grain;
  for (let at = next; at < to; at += grain)
    if (isRefusedByCallback(host, day, at)) return at;
  return undefined;
}

/** The first blocked moment of the day `index` days after the start. */
function getDayBlock(
  host: WarDatePicker,
  startDay: string,
  from: number,
  index: number,
): number | undefined {
  const base = index * DAY;
  const day = startDay
    ? new Date(Date.parse(`${startDay}T00:00:00Z`) + base * 1000)
        .toISOString()
        .slice(0, 10)
    : '';
  if (day && index && host['findDateProblem'](day)) return base;
  // The edges of `disabledTimes` say it all: nothing is sampled.
  const found = host.disabledTimes
    .map(({ from: a, to: b }) => [parseBound(a), parseBound(b)])
    .filter(([a, b]) => a !== undefined && b !== undefined && a < b)
    .filter(([, b]) => base + b! > from)
    .map(([a]) => Math.max(base + a!, from));
  const best = Math.min(...found, base + DAY);
  const refused = getRefused(host, day, from - base, best - base);
  const first = refused === undefined ? best : base + refused;
  return first < base + DAY ? first : undefined;
}

/** What is known about one start, kept while the rules stay the same. */
function getScan(host: WarDatePicker, start: string): Scan {
  const key = [
    start,
    host.disabledTimes,
    host.isTimeDisabled,
    host.disabledDates,
    host.isDateDisabled,
    getGrain(host),
  ];
  let scan = scans.get(host);
  if (!scan || key.some((part, at) => part !== scan!.key[at]))
    scans.set(host, (scan = { key, next: 0 }));
  return scan;
}

/**
 * Whether a disabled day or time lies between a start and `length` seconds
 * later. Each day is looked at once for one start.
 */
export function hasBlockedBetween(
  host: WarDatePicker,
  start: string,
  length: number,
): boolean {
  const from = getValueSeconds(start)!;
  const end = from + length;
  const scan = getScan(host, start);
  while (scan.first === undefined && scan.next * DAY < end) {
    const found = getDayBlock(host, getValueDay(start), from, scan.next++);
    if (found !== undefined) scan.first = found;
  }
  return scan.first !== undefined && scan.first < end;
}
