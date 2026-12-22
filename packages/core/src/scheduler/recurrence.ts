import { instantToWall, wallToInstant } from '../datetime/zone.js';
import {
  addMonths,
  DAY_MS,
  dayStart,
  fromDayKey,
  toDayKey,
  weekDayOf,
  weekStart,
} from './civil.js';
import { dayOccurrence, timedOccurrence, toOccurrence } from './input.js';
import type {
  SchedulerOccurrence,
  WarSchedulerEvent,
  WarSchedulerRecurrence,
} from './types.js';

/** Upper bound of periods walked for one event and range. */
const LIMIT = 20_000;
const PERIOD_DAYS = { daily: 1, weekly: 7, monthly: 31 } as const;

/** Wall starts of period number `n`, in order; a month without the day has none. */
function periodStarts(
  rule: WarSchedulerRecurrence,
  first: number,
  n: number,
): number[] {
  const step = n * Math.max(1, Math.floor(rule.interval ?? 1));
  if (rule.frequency === 'daily') return [first + step * DAY_MS];
  if (rule.frequency === 'monthly') {
    const next = addMonths(first, step);
    const same = new Date(next).getUTCDate() === new Date(first).getUTCDate();
    return same ? [next] : [];
  }
  const time = first - dayStart(first);
  const monday = weekStart(first, 1) + step * 7 * DAY_MS;
  const days = rule.weekDays?.length ? rule.weekDays : [weekDayOf(first)];
  return [...new Set(days.map((d) => (d + 6) % 7))]
    .sort((a, b) => a - b)
    .map((offset) => monday + offset * DAY_MS + time)
    .filter((wall) => wall >= first);
}

/** The period to start from: without `count`, the past does not need walking. */
function firstPeriod(
  rule: WarSchedulerRecurrence,
  first: number,
  from: number,
): number {
  if (rule.count !== undefined) return 0;
  const length =
    PERIOD_DAYS[rule.frequency] * Math.max(1, rule.interval ?? 1) * DAY_MS;
  return Math.max(0, Math.floor((from - first) / length) - 1);
}

/**
 * Wall-clock starts, in the event's zone, of a repeat rule whose first start is
 * `first`, from `from` (included) to `to` (excluded). `count` includes excluded
 * dates; a monthly rule skips months that lack the day.
 */
export function recurrenceStarts(
  rule: WarSchedulerRecurrence,
  first: number,
  from: number,
  to: number,
): number[] {
  const until = rule.until === undefined ? undefined : fromDayKey(rule.until);
  const last = until === undefined ? to : Math.min(to, until + DAY_MS);
  const skipped = new Set(rule.exceptions);
  const starts: number[] = [];
  let seen = 0;
  const begin = firstPeriod(rule, first, from);
  for (let n = begin; n < begin + LIMIT; n++) {
    for (const wall of periodStarts(rule, first, n)) {
      if (wall >= last || seen++ >= (rule.count ?? Infinity)) return starts;
      if (wall >= from && !skipped.has(toDayKey(wall))) starts.push(wall);
    }
  }
  return starts;
}

/** The occurrences of a repeated event that touch `[fromWall, toWall)` of the shown `zone`. */
export function expandRecurrence(
  event: WarSchedulerEvent,
  zone: string,
  fromWall: number,
  toWall: number,
): SchedulerOccurrence[] {
  const base = toOccurrence(event, zone);
  if (!base || !event.recurrence) return base ? [base] : [];
  const own = base.allDay ? zone : event.timeZone || zone;
  const first = base.allDay
    ? base.startWall
    : instantToWall(base.startMs, own);
  const length = base.endMs - base.startMs;
  const days = Math.round((base.endWall - base.startWall) / DAY_MS);
  // Two days of margin cover the distance between any two zones.
  const margin = Math.max(length, 0) + 2 * DAY_MS;
  return recurrenceStarts(
    event.recurrence,
    first,
    fromWall - margin,
    toWall + 2 * DAY_MS,
  )
    .map((wall) => {
      const start = wall === first ? base.startMs : wallToInstant(wall, own);
      const one = base.allDay
        ? dayOccurrence(event, wall, days, zone)
        : timedOccurrence(event, start, start + length, zone);
      const occurrence = toDayKey(wall);
      return { ...one, occurrence, key: `${event.id}@${occurrence}` };
    })
    .filter((one) => one.startWall < toWall && one.endWall > fromWall);
}
