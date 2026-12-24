import { partsToWall, wallParts } from '../datetime/zone.js';
import {
  DAY_MS,
  fromDayKey,
  toDayKey,
  weekDayOf,
  weekStart,
} from '../scheduler/civil.js';

/** Day number (days since 1970-01-01) of `YYYY-MM-DD` or a `Date`; `undefined` when invalid. */
export function parseDay(value: unknown): number | undefined {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return undefined;
    return dayOf(value.getFullYear(), value.getMonth() + 1, value.getDate());
  }
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}($|T)/.test(value))
    return undefined;
  const wall = fromDayKey(value.slice(0, 10));
  return wall === undefined ? undefined : wall / DAY_MS;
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
export const dayKey = (day: number): string => toDayKey(day * DAY_MS);

/** Day of the week of a day number, 0 = Sunday. */
export const weekDay = (day: number): number => weekDayOf(day * DAY_MS);

/** First day of the week that holds `day`. */
export const weekStartDay = (day: number, firstDay: number): number =>
  weekStart(day * DAY_MS, firstDay) / DAY_MS;

/** First day of the month (`months` = 1) or quarter (`months` = 3) `step` periods after the one of `day`. */
export function periodStart(day: number, months: number, step = 0): number {
  const { year, month } = wallParts(day * DAY_MS);
  const index = Math.floor((year * 12 + month - 1) / months) + step;
  const total = index * months;
  return dayOf(Math.floor(total / 12), (total % 12) + 1, 1)!;
}
