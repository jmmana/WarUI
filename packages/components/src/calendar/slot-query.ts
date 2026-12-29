/** The free slots of a duration that pass every rule (CALE-A15-F19). Downloaded on first use. */
import { calendarWallToInstants } from './availability.js';
import type { EventApi } from './events.js';
import type { CalendarRuleConnection } from './rule-connection.js';
import type { CalendarRuleGuard } from './rule-guard.js';
import type { CalendarAttemptedChange, CalendarRuleGuardHost, CalendarSlot, CalendarSlotQuery } from './rule-types.js';
import { isDateDisabled } from './selection.js';
import { createTurns } from './slice-turn.js';
import { getWall } from './time-rules.js';

const DEFAULT_LIMIT = 100;

/** Whether an event already takes the time of a resource that is not set up to be shared. */
function isTaken(host: CalendarRuleGuardHost, change: CalendarAttemptedChange): boolean {
  const resource = host.resources().find((r) => r.id === change.resourceIds[0]);
  if (resource?.capacity !== undefined || resource?.eventOverlap === true) return false;
  return host.getEvents({ start: change.start, end: change.end }).some(
    (e) => e.id !== change.id && e.start < change.end && e.renderEnd > change.start && (!resource || !e.resourceIds.length || e.resourceIds.includes(resource.id)),
  );
}

/** Whether a slot can be booked, or the event moved there. */
async function isFree(host: CalendarRuleGuardHost, guard: CalendarRuleGuard, change: CalendarAttemptedChange, event: EventApi | null): Promise<boolean> {
  const o = host.options();
  if (isDateDisabled(o, change.start) || isDateDisabled(o, new Date(change.end.getTime() - 1))) return false;
  if (isTaken(host, change) || guard.getReasons(change, event).length) return false;
  if (!event || !o.eventAllow) return true;
  try {
    return (await o.eventAllow({ id: event.id, start: change.start, end: change.end, previousStart: event.start, previousEnd: event.end, kind: 'move', copy: false })) !== false;
  } catch {
    return false;
  }
}

/** The instant a wall clock time of the grid stands for; `null` when the clocks skip it that day. */
function getInstant(zone: string, day: Date, minutes: number): Date | null {
  if (zone === 'local') {
    const local = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, minutes);
    return local.getHours() * 60 + local.getMinutes() === minutes ? local : null;
  }
  const wall = new Date(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate(), 0, minutes)).toISOString().slice(0, 16);
  return calendarWallToInstants(wall, zone)[0] ?? null;
}

/** The start times of the range, aligned on `step` minutes from each midnight the grid shows. */
function* getStarts(host: CalendarRuleGuardHost, { range, duration }: CalendarSlotQuery, step: number): Generator<{ start: Date; end: Date }> {
  const { start: from, end: until } = range;
  const zone = host.options().timeZone ?? 'local';
  const first = getWall(host, from);
  const last = getWall(host, until);
  for (let day = new Date(first.getFullYear(), first.getMonth(), first.getDate()); day <= last; day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)) {
    for (let minutes = 0; minutes < 1440; minutes += step) {
      const start = getInstant(zone, day, minutes);
      if (!start || start < from) continue;
      const end = new Date(start.getTime() + duration * 60_000);
      if (end <= until) yield { start, end };
    }
  }
}

/** The free slots, by start and then resource. */
export async function getFreeSlots(rules: CalendarRuleConnection, query: CalendarSlotQuery): Promise<CalendarSlot[]> {
  const { host } = rules;
  const step = query.step ?? query.duration;
  if (!(query.duration > 0) || !(step > 0)) throw new RangeError('WarCalendar: the duration and the step of a slot query must be positive minutes.');
  const guard = await rules.getGuard();
  const event = query.eventId === undefined ? null : host.getEvent(query.eventId);
  if (query.eventId !== undefined && !event) return [];
  const ids = query.resourceIds ?? host.resources().map((r) => r.id);
  const limit = query.limit ?? DEFAULT_LIMIT;
  const out: CalendarSlot[] = [];
  const pause = createTurns();
  for (const { start, end } of getStarts(host, query, step)) {
    for (const id of ids.length ? ids : [null]) {
      const turn = pause();
      if (turn) await turn;
      const change: CalendarAttemptedChange = { kind: event ? 'move' : 'create', id: event?.id ?? null, start, end, allDay: false, resourceIds: id === null ? [] : [id] };
      if (await isFree(host, guard, change, event)) out.push({ start: new Date(start), end: new Date(end), resourceId: id });
      if (out.length >= limit) return out;
    }
  }
  return out;
}
