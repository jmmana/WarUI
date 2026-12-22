import { instantToWall, partsToWall, wallToInstant } from '../datetime/zone.js';
import { DAY_MS, dayStart, fromDayKey, toDayKey } from './civil.js';
import type { SchedulerOccurrence, WarSchedulerEvent } from './types.js';

const WALL =
  /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?$/;

/** True for a date-time string without `Z` or offset. */
export const isWallText = (value: unknown): value is string =>
  typeof value === 'string' && WALL.test(value);

/** Wall-clock milliseconds of an ISO string without zone, or `undefined`. */
function parseWall(text: string): number | undefined {
  const m = WALL.exec(text);
  if (!m) return undefined;
  const [, year, month, day, hour = 0, minute = 0, second = 0] = m.map(
    (part) => (part === undefined ? undefined : Number(part)),
  );
  return partsToWall({ year, month, day, hour, minute, second });
}

/** The instant of a given value; wall-clock strings are read in `zone`. */
export function toInstant(value: unknown, zone: string): number | undefined {
  if (value instanceof Date) return finite(value.getTime());
  if (typeof value === 'number') return finite(value);
  if (typeof value !== 'string') return undefined;
  const wall = parseWall(value);
  if (wall !== undefined) return wallToInstant(wall, zone);
  return finite(Date.parse(value));
}

const finite = (n: number): number | undefined =>
  Number.isFinite(n) ? n : undefined;

/** The civil day of an all-day value: the text's date, or the day in `zone`. */
export function toCivilDay(value: unknown, zone: string): number | undefined {
  if (typeof value === 'string' && value.length === 10)
    return fromDayKey(value);
  const instant = toInstant(value, zone);
  return instant === undefined
    ? undefined
    : dayStart(instantToWall(instant, zone));
}

/** Wall-clock end of a timed span; a repeated hour never makes it end first. */
export function wallEnd(
  startWall: number,
  startMs: number,
  endMs: number,
  zone: string,
): number {
  const end = instantToWall(endMs, zone);
  return end > startWall || endMs <= startMs
    ? end
    : startWall + (endMs - startMs);
}

/** One occurrence of a timed event. */
export function timedOccurrence(
  event: WarSchedulerEvent,
  startMs: number,
  endMs: number,
  zone: string,
): SchedulerOccurrence {
  const startWall = instantToWall(startMs, zone);
  const end = wallEnd(startWall, startMs, endMs, zone);
  const key = event.id;
  return { event, key, allDay: false, startMs, endMs, startWall, endWall: end };
}

/** One occurrence of an all-day event, from its first day and number of days. */
export function dayOccurrence(
  event: WarSchedulerEvent,
  startWall: number,
  days: number,
  zone: string,
): SchedulerOccurrence {
  const endWall = startWall + days * DAY_MS;
  const startMs = wallToInstant(startWall, zone);
  const endMs = wallToInstant(endWall, zone);
  const key = event.id;
  return { event, key, allDay: true, startMs, endMs, startWall, endWall };
}

/** The first (or only) occurrence of an event as shown in `zone`; `undefined` if unreadable. */
export function toOccurrence(
  event: WarSchedulerEvent,
  zone: string,
): SchedulerOccurrence | undefined {
  const own = event.timeZone || zone;
  if (event.allDay) {
    const first = toCivilDay(event.start, own);
    if (first === undefined) return undefined;
    const last = toCivilDay(event.end ?? event.start, own) ?? first;
    const days = Math.max(1, (last - first) / DAY_MS + 1);
    return dayOccurrence(event, first, days, zone);
  }
  const start = toInstant(event.start, own);
  if (start === undefined) return undefined;
  const end = toInstant(event.end, own) ?? start + 30 * 60_000;
  return timedOccurrence(event, start, Math.max(start, end), zone);
}

/** An instant written like `like` was: a wall string in `zone`, or ISO UTC. */
export function writeInstant(
  instant: number,
  like: unknown,
  zone: string,
): string {
  const iso = (ms: number) => new Date(ms).toISOString().slice(0, 19);
  return isWallText(like)
    ? iso(instantToWall(instant, zone))
    : `${iso(instant)}Z`;
}

/** The `start` and `end` to store for new instants of an event. */
export function writeTimes(
  event: WarSchedulerEvent,
  startMs: number,
  endMs: number,
  zone: string,
): { start: string; end: string } {
  const own = event.timeZone || zone;
  return {
    start: writeInstant(startMs, event.start, own),
    end: writeInstant(endMs, event.start, own),
  };
}

/** The `start` and `end` to store for an all-day span given in wall time. */
export function writeDays(
  startWall: number,
  endWall: number,
): { start: string; end: string } {
  return { start: toDayKey(startWall), end: toDayKey(endWall - DAY_MS) };
}
