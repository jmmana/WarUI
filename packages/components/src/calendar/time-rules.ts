/**
 * Buffers, availability, blackouts, lead time and locked events (CALE-A15-F07, F09, F10, F11, F13).
 * Downloaded with the other rules. Days and minutes are the wall clock the grid shows.
 */
import { businessRanges, type MinuteRange } from './business-hours.js';
import { expandRecurrence, type EventApi, type EventRange } from './events.js';
import type { CalendarResource } from './resources.js';
import type { CalendarAttemptedChange, CalendarRuleGuardHost, CalendarTimeLimits } from './rule-types.js';

const MINUTE = 60_000;
const DAY = 1440;

export interface CalendarBlocked {
  start: Date;
  end: Date;
  label: string;
  resourceIds?: readonly string[];
}

export interface CalendarBroken {
  rule: string;
  params: Record<string, string | number>;
}

/** Whether an event carries `extendedProps.locked`. */
export const isLocked = (event: EventApi): boolean => event.extendedProps['locked'] === true;

const getResources = (host: CalendarRuleGuardHost, ids: readonly string[]): CalendarResource[] => host.resources().filter((r) => ids.includes(r.id));

/** The minutes kept free around an event: its own, then its resource's, then the calendar's. */
export function getBuffers(host: CalendarRuleGuardHost, event: EventApi | null, resourceIds: readonly string[]): { before: number; after: number } {
  const o = host.options();
  const resources = getResources(host, resourceIds);
  const resolve = (key: 'bufferBefore' | 'bufferAfter'): number => {
    const own = Number(event?.extendedProps[key] ?? NaN);
    if (own >= 0) return own;
    const given = resources.flatMap((r) => r[key] ?? []);
    return given.length ? Math.max(...given) : (o[key] ?? 0);
  };
  return { before: resolve('bufferBefore'), after: resolve('bufferAfter') };
}

/** Whether a buffer of one of two events is in the way of the other. */
function getBufferBreak(host: CalendarRuleGuardHost, change: CalendarAttemptedChange, source: EventApi | null): CalendarBroken | null {
  const o = host.options();
  if (o.bufferBefore === null && o.bufferAfter === null && !host.resources().some((r) => r.bufferBefore !== undefined || r.bufferAfter !== undefined)) return null;
  const own = getBuffers(host, source, change.resourceIds);
  const start = change.start.getTime();
  const end = change.end.getTime();
  const range = { start: new Date(start - DAY * MINUTE), end: new Date(end + DAY * MINUTE) };
  for (const other of host.getEvents(range)) {
    if (other.id === change.id) continue;
    if (change.resourceIds.length && other.resourceIds.length && !change.resourceIds.some((id) => other.resourceIds.includes(id))) continue;
    const theirs = getBuffers(host, other, other.resourceIds);
    const from = other.start.getTime();
    const to = other.renderEnd.getTime();
    // Events that overlap are the business of the overlap rule.
    if (start < to && end > from) continue;
    const meets = (a: number, b: number, c: number, d: number): boolean => a < d && b > c;
    const wide = [start - own.before * MINUTE, end + own.after * MINUTE] as const;
    const taken = [from - theirs.before * MINUTE, to + theirs.after * MINUTE] as const;
    const isBroken = o.bufferOverlap ? meets(...wide, from, to) || meets(start, end, ...taken) : meets(...wide, ...taken);
    if (isBroken) return { rule: 'buffer', params: { who: other.title, minutes: start >= to ? theirs.after + (o.bufferOverlap ? 0 : own.before) : own.after + (o.bufferOverlap ? 0 : theirs.before) } };
  }
  return null;
}

/** The availability windows around a day, in minutes from its start; touching ones are one. */
export function getWindows(availability: NonNullable<CalendarResource['availability']>, day: Date): MinuteRange[] {
  const out: [number, number][] = [];
  for (const offset of [-1, 0, 1]) {
    const date = new Date(day.getFullYear(), day.getMonth(), day.getDate() + offset);
    const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const whole = availability.map((w) => ({ daysOfWeek: [...w.daysOfWeek], startTime: w.startTime, endTime: w.endTime > w.startTime ? w.endTime : '24:00' }));
    const past = availability.filter((w) => w.endTime <= w.startTime).map((w) => ({ daysOfWeek: w.daysOfWeek.map((d) => (d + 1) % 7), startTime: '00:00', endTime: w.endTime }));
    for (const [from, to] of businessRanges({ businessHours: [...whole, ...past], businessHoursOverrides: [] }, iso)) out.push([from + offset * DAY, to + offset * DAY]);
  }
  out.sort((a, b) => a[0] - b[0]);
  return out.reduce<[number, number][]>((merged, [from, to]) => {
    const last = merged.at(-1);
    if (last && from <= last[1]) last[1] = Math.max(last[1], to);
    else merged.push([from, to]);
    return merged;
  }, []);
}

/** The wall clock the grid shows for an instant, in the calendar's `timeZone`. */
export const getWall = (host: CalendarRuleGuardHost, date: Date): Date => host.getShown({ start: date, end: date, renderEnd: date } as EventApi).start;

/** Whether two wall clock times fall inside one availability interval. */
export function isAvailable(availability: NonNullable<CalendarResource['availability']>, start: Date, end: Date): boolean {
  const from = start.getHours() * 60 + start.getMinutes();
  const days = Math.round((new Date(end).setHours(0, 0, 0, 0) - new Date(start).setHours(0, 0, 0, 0)) / (DAY * MINUTE));
  const to = days * DAY + end.getHours() * 60 + end.getMinutes();
  return getWindows(availability, start).some(([a, b]) => from >= a && to <= b);
}

/** The first resource of the change that is not available for all of it. */
export function getAway(host: CalendarRuleGuardHost, change: Pick<CalendarAttemptedChange, 'start' | 'end' | 'resourceIds'>): CalendarResource | null {
  const start = getWall(host, change.start);
  const end = getWall(host, change.end);
  return getResources(host, change.resourceIds).find((r) => r.availability && !isAvailable(r.availability, start, end)) ?? null;
}

/** The blackouts inside a range, recurring ones expanded. */
export function getBlackouts(host: CalendarRuleGuardHost, range: EventRange): CalendarBlocked[] {
  return (host.options().blackouts ?? []).flatMap((blackout) => {
    const start = new Date(blackout.start);
    const end = new Date(blackout.end);
    const whole = { id: 'blackout', start, end, renderEnd: end, allDay: false, recurrence: blackout.recurrence, extendedProps: {} } as unknown as EventApi;
    const found = blackout.recurrence ? expandRecurrence(whole, range) : [whole];
    return found
      .filter((one) => one.start < range.end && one.renderEnd > range.start)
      .map((one) => ({ start: one.start, end: one.renderEnd, label: blackout.label ?? 'Unavailable', ...(blackout.resourceIds ? { resourceIds: blackout.resourceIds } : {}) }));
  });
}

/** The duration and lead-time limits of a change: the strictest of its resources, over the calendar's. */
export function getLimits(host: CalendarRuleGuardHost, resourceIds: readonly string[]): { [key in keyof CalendarTimeLimits]-?: number | null } {
  const o = host.options();
  const own = getResources(host, resourceIds).flatMap((r) => r.rules ?? []);
  const resolve = (key: keyof CalendarTimeLimits, general: number | null, pick: (...values: number[]) => number): number | null => {
    const given = own.flatMap((rules) => rules[key] ?? []);
    return given.length ? pick(...given) : general;
  };
  const limits = {
    minDuration: resolve('minDuration', o.eventMinDuration, Math.max),
    maxDuration: resolve('maxDuration', o.eventMaxDuration, Math.min),
    minNotice: resolve('minNotice', o.minNotice, Math.max),
    maxHorizon: resolve('maxHorizon', o.maxHorizon, Math.min),
  };
  if (limits.minDuration !== null && limits.maxDuration !== null && limits.minDuration > limits.maxDuration)
    console.error('WarCalendar: the minimum duration is longer than the maximum.');
  return limits;
}

/** `90 minutes`, `24 hours`, `60 days`. */
export function formatLength(minutes: number): string {
  if (minutes >= 2 * DAY && minutes % DAY === 0) return `${minutes / DAY} days`;
  return minutes >= 120 && minutes % 60 === 0 ? `${minutes / 60} hours` : `${minutes} minutes`;
}

/** The time rules a change breaks, in the order they are told. */
export function getTimeBreaks(host: CalendarRuleGuardHost, change: CalendarAttemptedChange, source: EventApi | null): CalendarBroken[] {
  const o = host.options();
  const broken: CalendarBroken[] = [];
  const hit = getBlackouts(host, change).find((b) => !b.resourceIds || b.resourceIds.some((id) => change.resourceIds.includes(id)));
  if (hit) broken.push({ rule: 'blackout', params: { label: hit.label } });
  const away = o.availabilityConstraint === 'shade' || change.allDay ? null : getAway(host, change);
  if (away) broken.push({ rule: 'availability', params: { who: away.title } });
  const buffer = getBufferBreak(host, change, source);
  if (buffer) broken.push(buffer);
  const limits = getLimits(host, change.resourceIds);
  const length = (change.end.getTime() - change.start.getTime()) / MINUTE;
  const add = (rule: string, minutes: number): void => void broken.push({ rule, params: { minutes, limit: formatLength(minutes) } });
  if (!change.allDay && limits.minDuration !== null && length < limits.minDuration) add('min-duration', limits.minDuration);
  if (!change.allDay && limits.maxDuration !== null && length > limits.maxDuration) add('max-duration', limits.maxDuration);
  // A resize of the end leaves the start where it was booked.
  if (change.kind !== 'resize-end') {
    const ahead = (change.start.getTime() - Date.now()) / MINUTE;
    if (limits.minNotice !== null && ahead < limits.minNotice) add('min-notice', limits.minNotice);
    if (limits.maxHorizon !== null && ahead > limits.maxHorizon) add('max-horizon', limits.maxHorizon);
  }
  return broken;
}

/**
 * Stops a resize at its duration limit and returns the limit. The dates are moved in place because
 * the calendar applies the very objects it asked about.
 */
export function applyClamp(host: CalendarRuleGuardHost, change: CalendarAttemptedChange): number | null {
  if (!host.options().clampDuration || change.allDay || (change.kind !== 'resize-start' && change.kind !== 'resize-end')) return null;
  const { minDuration, maxDuration } = getLimits(host, change.resourceIds);
  const length = (change.end.getTime() - change.start.getTime()) / MINUTE;
  const limit = minDuration !== null && length < minDuration ? minDuration : maxDuration !== null && length > maxDuration ? maxDuration : null;
  if (limit === null) return null;
  if (change.kind === 'resize-end') change.end.setTime(change.start.getTime() + limit * MINUTE);
  else change.start.setTime(change.end.getTime() - limit * MINUTE);
  return limit;
}
