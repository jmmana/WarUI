/** Calendar-aligned ticks of a time axis. */
import { DAY, getFirstInstant, getInstants, getWallTime } from './time-zone.js';
import type { WarLineChartTimeUnit } from '../line-chart-types.js';

export interface TimeInterval {
  unit: WarLineChartTimeUnit;
  step: number;
}

export interface TimeCalendar {
  zone: string;
  /** 0 is Sunday. */
  weekStart: number;
  /** 1 is January. */
  fiscalYearStart: number;
}

export const TIME_UNITS: readonly WarLineChartTimeUnit[] = [
  'millisecond',
  'second',
  'minute',
  'hour',
  'day',
  'week',
  'month',
  'quarter',
  'year',
];

const LENGTHS: Record<WarLineChartTimeUnit, number> = {
  millisecond: 1,
  second: 1000,
  minute: 60_000,
  hour: 3_600_000,
  day: DAY,
  week: 7 * DAY,
  month: 30.44 * DAY,
  quarter: 91.31 * DAY,
  year: 365.25 * DAY,
};

const STEPS: Record<WarLineChartTimeUnit, number[]> = {
  millisecond: [1, 2, 5, 10, 20, 50, 100, 200, 500],
  second: [1, 2, 5, 10, 15, 30],
  minute: [1, 2, 5, 10, 15, 30],
  hour: [1, 2, 3, 6, 12],
  day: [1, 2],
  week: [1, 2],
  month: [1],
  quarter: [1, 2],
  year: [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000],
};

/** The finest interval whose ticks are no more than `count` over `span`, within the unit limits. */
export function getAutoInterval(
  span: number,
  count: number,
  limits: { unit?: string; min?: string; max?: string },
): TimeInterval {
  const rank = (name: string | undefined, other: number) => {
    const at = TIME_UNITS.indexOf(name as WarLineChartTimeUnit);
    return at < 0 ? other : at;
  };
  const only = rank(limits.unit, -1);
  const from = only < 0 ? rank(limits.min, 0) : only;
  const to = only < 0 ? Math.max(from, rank(limits.max, 8)) : only;
  const fits = (unit: WarLineChartTimeUnit, step: number) =>
    span / (LENGTHS[unit] * step) <= Math.max(1, count);
  for (const unit of TIME_UNITS.slice(from, to + 1))
    for (const step of STEPS[unit]) if (fits(unit, step)) return { unit, step };
  // The coarsest unit allowed, in steps wide enough to fit.
  const unit = TIME_UNITS[to]!;
  const step = Math.ceil(span / (LENGTHS[unit] * Math.max(1, count)));
  return { unit, step: Math.max(1, step) };
}

/** Ticks within one day are spaced on the clock, restarting at each midnight. */
function getClockTicks(
  min: number,
  max: number,
  size: number,
  zone: string,
): number[] {
  const out = new Set<number>();
  // A day each side, for the hours a clock change moves.
  let wall = getWallTime(min, zone) - DAY / 8;
  const end = getWallTime(max, zone) + DAY / 8;
  wall -= (((wall % DAY) + DAY) % DAY) % size;
  while (wall <= end) {
    for (const instant of getInstants(wall, zone))
      if (instant >= min && instant <= max) out.add(instant);
    const midnight = Math.floor(wall / DAY) * DAY + DAY;
    wall = Math.min(wall + size, midnight);
  }
  return [...out].sort((a, b) => a - b);
}

/** The wall date a month index (years × 12 + month) starts on. */
function getMonthWall(index: number): number {
  const date = new Date(0);
  date.setUTCFullYear(Math.floor(index / 12), ((index % 12) + 12) % 12, 1);
  return date.getTime();
}

/** Ticks of a day or longer, as wall dates at midnight. */
function getDateWalls(
  from: number,
  to: number,
  { unit, step }: TimeInterval,
  calendar: TimeCalendar,
): number[] {
  const out: number[] = [];
  if (unit === 'day' || unit === 'week') {
    const size = unit === 'day' ? step : 7 * step;
    // Day 0 was a Thursday.
    const shift = unit === 'day' ? 0 : (calendar.weekStart + 3) % 7;
    const first = Math.floor((from / DAY - shift) / size) * size + shift;
    for (let day = first; day * DAY <= to; day += size) out.push(day * DAY);
    return out;
  }
  const months = step * (unit === 'month' ? 1 : unit === 'quarter' ? 3 : 12);
  const shift = calendar.fiscalYearStart - 1;
  const start = new Date(from);
  const index = start.getUTCFullYear() * 12 + start.getUTCMonth();
  let month = Math.floor((index - shift) / months) * months + shift;
  for (; getMonthWall(month) <= to; month += months)
    out.push(getMonthWall(month));
  return out;
}

/** The instants of the ticks between `min` and `max`, on boundaries of the interval in the zone. */
export function getTimeTicks(
  min: number,
  max: number,
  interval: TimeInterval,
  calendar: TimeCalendar,
): number[] {
  const { unit, step } = interval;
  const { zone } = calendar;
  if (TIME_UNITS.indexOf(unit) < TIME_UNITS.indexOf('day'))
    return getClockTicks(min, max, LENGTHS[unit] * Math.max(1, step), zone);
  const walls = getDateWalls(
    getWallTime(min, zone),
    getWallTime(max, zone),
    { unit, step: Math.max(1, Math.round(step)) },
    calendar,
  );
  return walls
    .map((wall) => getFirstInstant(wall, zone))
    .filter((instant) => instant >= min && instant <= max);
}

/**
 * The interval if its ticks are no more than `count` over `span`; else the
 * finest one from its unit up that is. A step that is not a whole number above
 * zero is read as no step.
 */
export function getCappedInterval(
  interval: TimeInterval,
  span: number,
  count: number,
): TimeInterval {
  const { unit, step } = interval;
  const isValid =
    TIME_UNITS.includes(unit) && Number.isInteger(step) && step > 0;
  if (!isValid) return getAutoInterval(span, count, {});
  // Ticks within a day restart at midnight, so a day holds one at least.
  const isClock = TIME_UNITS.indexOf(unit) < TIME_UNITS.indexOf('day');
  const size = LENGTHS[unit] * step;
  return span / (isClock ? Math.min(size, DAY) : size) <= count
    ? interval
    : getAutoInterval(span, count, { min: unit });
}
