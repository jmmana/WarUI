import { DAY_MS } from '../datetime/period-views.js';
import { partsToWall, wallParts } from '../datetime/zone.js';

export { DAY_MS };
export const MINUTE_MS = 60_000;

/** Midnight of the day that a wall-clock time belongs to. */
export const dayStart = (wall: number): number =>
  Math.floor(wall / DAY_MS) * DAY_MS;

/** Day of the week of a wall-clock time, 0 = Sunday. */
export const weekDayOf = (wall: number): number => new Date(wall).getUTCDay();

/** `YYYY-MM-DD` of a wall-clock time. */
export const toDayKey = (wall: number): string =>
  new Date(wall).toISOString().slice(0, 10);

/** Midnight wall time of `YYYY-MM-DD`; `undefined` when it is not a real date. */
export function fromDayKey(key: string): number | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!match) return undefined;
  const [, year, month, day] = match.map(Number);
  return partsToWall({ year, month, day });
}

/** The same day number `months` later, or the last day of a shorter month. */
export function addMonths(wall: number, months: number): number {
  const p = wallParts(wall);
  const first = partsToWall({ year: p.year, month: 1, day: 1 })!;
  const date = new Date(first);
  date.setUTCMonth(p.month - 1 + months);
  const last = new Date(date.getTime());
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  date.setUTCDate(Math.min(p.day, last.getUTCDate()));
  return date.getTime() + (wall - dayStart(wall));
}

/** Midnight of the first day of the week that holds `wall`. */
export function weekStart(wall: number, firstDay: number): number {
  const day = dayStart(wall);
  return day - ((weekDayOf(day) - firstDay + 7) % 7) * DAY_MS;
}

/** Minutes after midnight of `HH:mm` (`24:00` is allowed); `fallback` when malformed. */
export function parseClock(text: string | undefined, fallback: number): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(text ?? '');
  if (!match) return fallback;
  const minutes = Number(match[1]) * 60 + Number(match[2]);
  return minutes <= 1440 && Number(match[2]) < 60 ? minutes : fallback;
}
