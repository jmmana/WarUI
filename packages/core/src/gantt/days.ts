import { DAY_MS } from '../datetime/period-views.js';
import { partsToWall, wallParts } from '../datetime/zone.js';

/** Day number (days since 1970-01-01) of `YYYY-MM-DD` or a `Date`; `undefined` when invalid. */
export function parseDay(value: unknown): number | undefined {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return undefined;
    return dayOf(value.getFullYear(), value.getMonth() + 1, value.getDate());
  }
  if (typeof value !== 'string') return undefined;
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/.exec(value);
  if (!match) return undefined;
  return dayOf(Number(match[1]), Number(match[2]), Number(match[3]));
}

/** Day number of a year, month (1 to 12) and day; `undefined` when it is not a real date. */
export function dayOf(
  year: number,
  month: number,
  day: number,
): number | undefined {
  const wall = partsToWall({ year, month, day });
  return wall === undefined ? undefined : Math.floor(wall / DAY_MS);
}

/** `YYYY-MM-DD` of a day number. */
export function dayKey(day: number): string {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

/** Day of the week of a day number, 0 = Sunday. */
export function weekDay(day: number): number {
  return (((day + 4) % 7) + 7) % 7;
}

/** First day of the week that holds `day`. */
export function weekStartDay(day: number, firstDay: number): number {
  return day - ((weekDay(day) - firstDay + 7) % 7);
}

/** First day of the month (`months` = 1) or quarter (`months` = 3) `step` periods after the one of `day`. */
export function periodStart(day: number, months: number, step = 0): number {
  const { year, month } = wallParts(day * DAY_MS);
  const index = Math.floor((year * 12 + month - 1) / months) + step;
  const total = index * months;
  return dayOf(Math.floor(total / 12), (total % 12) + 1, 1)!;
}
