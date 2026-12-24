/** Moving a date and reading its weekday: what only a calendar popup needs. */
import { addUnits, dayOfWeek } from './period-calendar.js';
import { parseIsoDate, toIsoDate } from './plain-date.js';
import { wallOfParts } from './plain-date-wall.js';

const wallOf = (iso: string): number => {
  const { year, month, day } = parseIsoDate(iso)!;
  return wallOfParts(year, month, day);
};

const isoOfWall = (wall: number): string => {
  const date = new Date(wall);
  return toIsoDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
};

/**
 * Moves a valid ISO date by days, months or years; a day past the end of the
 * target month is clamped. Gives `''` outside years 1 to 9999.
 */
export function shiftIsoDate(
  iso: string,
  amount: number,
  unit: 'day' | 'week' | 'month' | 'year',
): string {
  return isoOfWall(addUnits(wallOf(iso), amount, unit));
}

/** Day of the week of a valid ISO date, 0 = Sunday. */
export const weekdayOfIso = (iso: string): number => dayOfWeek(wallOf(iso));
