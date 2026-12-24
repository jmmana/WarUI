import { periodStart, weekStartDay } from './days.js';

export type GanttScale = 'day' | 'week' | 'month' | 'quarter';

export const GANTT_SCALES: readonly GanttScale[] = [
  'day',
  'week',
  'month',
  'quarter',
];

/** Pixels of one day at zoom 1. */
export const DAY_WIDTH: Readonly<Record<GanttScale, number>> = {
  day: 32,
  week: 10,
  month: 3.6,
  quarter: 1.4,
};

export interface GanttTick {
  /** First day of the period. */
  start: number;
  /** Day after the period. */
  end: number;
}

/** The next period boundary of a scale. */
function periodOf(
  unit: GanttScale | 'year',
  day: number,
  firstDay: number,
): GanttTick {
  if (unit === 'day') return { start: day, end: day + 1 };
  if (unit === 'week') {
    const start = weekStartDay(day, firstDay);
    return { start, end: start + 7 };
  }
  const months = unit === 'month' ? 1 : unit === 'quarter' ? 3 : 12;
  return { start: periodStart(day, months), end: periodStart(day, months, 1) };
}

/** The periods of a unit that touch the days `from` (included) to `to` (not included). */
export function ticks(
  unit: GanttScale | 'year',
  from: number,
  to: number,
  firstDay = 1,
): GanttTick[] {
  const list: GanttTick[] = [];
  let tick = periodOf(unit, from, firstDay);
  while (tick.start < to) {
    list.push(tick);
    tick = periodOf(unit, tick.end, firstDay);
  }
  return list;
}

/** The unit of the header row above a scale. */
export function upperUnit(scale: GanttScale): 'month' | 'year' {
  return scale === 'day' || scale === 'week' ? 'month' : 'year';
}

/** Days shown: the project with one period before and two after, and no less than `minDays`. */
export function timelineRange(
  scale: GanttScale,
  first: number,
  last: number,
  minDays: number,
  firstDay = 1,
): GanttTick {
  const head = periodOf(scale, first, firstDay);
  const start = periodOf(scale, head.start - 1, firstDay).start;
  let end = periodOf(scale, last, firstDay).end;
  end = periodOf(scale, end, firstDay).end;
  end = periodOf(scale, end, firstDay).end;
  end = Math.max(end, start + Math.ceil(minDays));
  return { start, end: periodOf(scale, end - 1, firstDay).end };
}

/** The finest scale and the zoom that show `days` days in `width` pixels. */
export function fitScale(
  days: number,
  width: number,
): { scale: GanttScale; zoom: number } {
  const perDay = width / Math.max(1, days);
  const scale =
    GANTT_SCALES.find((item) => perDay >= DAY_WIDTH[item] * 0.6) ?? 'quarter';
  return { scale, zoom: clampZoom(perDay / DAY_WIDTH[scale]) };
}

/** Keeps a zoom factor in its range. */
export function clampZoom(zoom: number): number {
  return Math.max(0.2, Math.min(4, Number(zoom) || 1));
}
