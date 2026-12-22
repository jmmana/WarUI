import { instantToWall, wallToInstant } from '../datetime/zone.js';
import { DAY_MS, dayStart, MINUTE_MS, weekDayOf } from './civil.js';
import { dayOccurrence, timedOccurrence } from './input.js';
import type { SchedulerOccurrence } from './types.js';

/** How far the user dragged or nudged an event, or its end. */
export interface SchedulerShift {
  days: number;
  minutes: number;
}

/** What limits where time can be booked. Minutes are after midnight. */
export interface SchedulerRules {
  minMinute: number;
  maxMinute: number;
  /** Wall-clock spans nobody can book, with the resource they apply to. */
  blocked: readonly { from: number; to: number; resourceId?: string }[];
  /** Only these days and minutes can be booked, when given. */
  business?: { days: readonly number[]; from: number; to: number };
}

export type SchedulerRefusal = 'blocked' | 'hours' | 'business';

/** The occurrence moved by a shift. It keeps its real length across DST changes. */
export function moveOccurrence(
  item: SchedulerOccurrence,
  shift: SchedulerShift,
  zone: string,
): SchedulerOccurrence {
  const delta = shift.days * DAY_MS + shift.minutes * MINUTE_MS;
  if (!delta) return item;
  if (item.allDay) {
    const days = Math.round((item.endWall - item.startWall) / DAY_MS);
    const start = item.startWall + shift.days * DAY_MS;
    return {
      ...item,
      ...dayOccurrence(item.event, start, days, zone),
      key: item.key,
    };
  }
  const start = wallToInstant(item.startWall + delta, zone);
  const end = start + (item.endMs - item.startMs);
  return {
    ...item,
    ...timedOccurrence(item.event, start, end, zone),
    key: item.key,
  };
}

/** The occurrence with its end moved; it never gets shorter than `step` minutes or one day. */
export function resizeOccurrence(
  item: SchedulerOccurrence,
  shift: SchedulerShift,
  zone: string,
  step: number,
): SchedulerOccurrence {
  if (item.allDay) {
    const length = Math.round((item.endWall - item.startWall) / DAY_MS);
    const days = Math.max(1, length + shift.days);
    const next = dayOccurrence(item.event, item.startWall, days, zone);
    return { ...item, ...next, key: item.key };
  }
  const delta = shift.days * DAY_MS + shift.minutes * MINUTE_MS;
  if (!delta) return item;
  const wall = instantToWall(item.endMs, zone) + delta;
  const end = Math.max(
    wallToInstant(wall, zone),
    item.startMs + step * MINUTE_MS,
  );
  const next = timedOccurrence(item.event, item.startMs, end, zone);
  return { ...item, ...next, key: item.key };
}

/** Whether a wall-clock span leaves the hours of the day it may use. */
function outside(from: number, to: number, low: number, high: number): boolean {
  const day = dayStart(from);
  return (from - day) / MINUTE_MS < low || (to - day) / MINUTE_MS > high;
}

/** Why a span cannot be booked, or `undefined` when it can. All-day spans only meet `blocked`. */
export function refuseSpan(
  span: { startWall: number; endWall: number; allDay: boolean },
  rules: SchedulerRules,
  resourceId?: string,
): SchedulerRefusal | undefined {
  const hit = rules.blocked.some(
    (b) =>
      (b.resourceId === undefined || b.resourceId === resourceId) &&
      span.startWall < b.to &&
      span.endWall > b.from,
  );
  if (hit) return 'blocked';
  if (span.allDay) return undefined;
  const { startWall, endWall } = span;
  if (outside(startWall, endWall, rules.minMinute, rules.maxMinute))
    return 'hours';
  const work = rules.business;
  if (!work) return undefined;
  return !work.days.includes(weekDayOf(startWall)) ||
    outside(startWall, endWall, work.from, work.to)
    ? 'business'
    : undefined;
}

/** Whether a wall-clock time is skipped by a DST change in `zone`. */
export const isSkippedWall = (wall: number, zone: string): boolean =>
  instantToWall(wallToInstant(wall, zone), zone) !== wall;
