import { parseDay, weekDay } from './days.js';

export interface WorkCalendarOptions {
  /** Week days without work, 0 = Sunday. Default Saturday and Sunday. */
  nonWorkingDays?: readonly number[];
  /** Dates (`YYYY-MM-DD`) without work. */
  holidays?: readonly string[];
}

/** Working-day arithmetic. An ordinal counts the working days before a day. */
export interface WorkCalendar {
  isWorking(day: number): boolean;
  /** Working days from 1970-01-01 up to, not including, `day`. */
  ordinal(day: number): number;
  /** The working day with that ordinal. */
  dayAt(ordinal: number): number;
}

/** Number of items of a sorted list that are below `value`. */
function countBelow(sorted: readonly number[], value: number): number {
  let low = 0;
  let high = sorted.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (sorted[middle]! < value) low = middle + 1;
    else high = middle;
  }
  return low;
}

/** Builds a calendar; a week without any working day counts every day as working. */
export function createWorkCalendar(
  options: WorkCalendarOptions = {},
): WorkCalendar {
  let off = new Set(options.nonWorkingDays ?? [0, 6]);
  if ([0, 1, 2, 3, 4, 5, 6].every((day) => off.has(day))) off = new Set();
  // Day 0 is a Thursday: working days among the first n days of each week cycle.
  const prefix = [0];
  for (let i = 0; i < 7; i++)
    prefix.push(prefix[i]! + (off.has(weekDay(i)) ? 0 : 1));
  const perWeek = prefix[7]!;
  const holidays = [
    ...new Set(
      (options.holidays ?? [])
        .map((value) => parseDay(value))
        .filter(
          (day): day is number => day !== undefined && !off.has(weekDay(day)),
        ),
    ),
  ].sort((a, b) => a - b);
  const closed = new Set(holidays);
  const isWorking = (day: number) => !off.has(weekDay(day)) && !closed.has(day);
  const ordinal = (day: number) => {
    const weeks = Math.floor(day / 7);
    return (
      weeks * perWeek + prefix[day - weeks * 7]! - countBelow(holidays, day)
    );
  };
  const dayAt = (target: number) => {
    let low = Math.floor(target / perWeek) * 7 - 7;
    let high = low + 14 + Math.ceil((holidays.length * 7) / perWeek) + 7;
    while (ordinal(low) > target) low -= 7 * (holidays.length + 1);
    while (ordinal(high) <= target) high += 7 * (holidays.length + 1);
    // Last day whose ordinal is still `target`: it is the working one.
    while (low < high) {
      const middle = Math.floor((low + high + 1) / 2);
      if (ordinal(middle) <= target) low = middle;
      else high = middle - 1;
    }
    return low;
  };
  return { isWorking, ordinal, dayAt };
}
