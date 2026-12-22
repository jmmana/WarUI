import { addMonths, DAY_MS, dayStart, weekDayOf, weekStart } from './civil.js';
import type { WarSchedulerView } from './types.js';

export interface SchedulerRangeOptions {
  /** 0 = Sunday. */
  firstDay: number;
  /** Days shown in the work week. */
  workDays?: readonly number[];
  agendaDays?: number;
}

export interface SchedulerRange {
  /** Midnight of each shown day, in order. */
  days: number[];
  /** Midnight of the first shown day. */
  start: number;
  /** Midnight after the last shown day. */
  end: number;
}

const span = (from: number, count: number): number[] =>
  Array.from({ length: count }, (_, i) => from + i * DAY_MS);

const toRange = (days: number[]): SchedulerRange => ({
  days,
  start: days[0]!,
  end: days.at(-1)! + DAY_MS,
});

/** The whole weeks that cover the month of `date`. */
function monthDays(date: number, firstDay: number): number[] {
  const first = dayStart(date) - (new Date(date).getUTCDate() - 1) * DAY_MS;
  const from = weekStart(first, firstDay);
  const last = addMonths(first, 1) - DAY_MS;
  const to = weekStart(last, firstDay) + 7 * DAY_MS;
  return span(from, (to - from) / DAY_MS);
}

/** The days a view shows around a date (a wall-clock time). */
export function visibleRange(
  view: WarSchedulerView,
  date: number,
  options: SchedulerRangeOptions,
): SchedulerRange {
  const day = dayStart(date);
  if (view === 'day') return toRange([day]);
  if (view === 'month') return toRange(monthDays(day, options.firstDay));
  if (view === 'agenda') return toRange(span(day, options.agendaDays ?? 30));
  const week = span(weekStart(day, options.firstDay), 7);
  if (view === 'week') return toRange(week);
  const work = options.workDays?.length ? options.workDays : [1, 2, 3, 4, 5];
  return toRange(week.filter((d) => work.includes(weekDayOf(d))));
}

/** The date one period before (-1) or after (1) in a view. */
export function stepDate(
  view: WarSchedulerView,
  date: number,
  direction: 1 | -1,
  agendaDays = 30,
): number {
  if (view === 'month') return addMonths(date, direction);
  const days = view === 'day' ? 1 : view === 'agenda' ? agendaDays : 7;
  return date + direction * days * DAY_MS;
}
