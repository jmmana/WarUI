/** The change that each target of a drag stands for, computed as the drop computes it (CALE-A15-F16). */
import { applyDrag } from './edit-math.js';
import type { EventApi } from './events.js';
import type { EditChange } from './extra-options.js';
import type { CalendarAttemptedChange, CalendarRuleGuardHost } from './rule-types.js';
import { dateFromIso } from './selection.js';
import { getWall } from './time-rules.js';

export interface CalendarDragged {
  event: EventApi;
  kind: EditChange['kind'];
}

const DAY = 86_400_000;

/** Days since the epoch of the calendar date, whatever the zone offset. */
export const getDayNumber = (date: Date): number => Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY);
const getMinuteOfDay = (date: Date): number => date.getHours() * 60 + date.getMinutes();

/** The length of a slot, from two rows of the time grid; the cells of one row share their minutes. */
function getSlotMinutes(host: CalendarRuleGuardHost): number {
  const slots = host.root()?.querySelectorAll<HTMLElement>('.war-calendar__slot[data-minutes]') ?? [];
  const first = Number(slots[0]?.dataset['minutes']);
  for (const slot of slots) if (Number(slot.dataset['minutes']) > first) return Number(slot.dataset['minutes']) - first;
  return 30;
}

/** The change a drop makes after moving `days` and `minutes`. */
export function getMovedChange(host: CalendarRuleGuardHost, { event, kind }: CalendarDragged, days: number, minutes: number, isCopy: boolean): CalendarAttemptedChange {
  const step = host.options().snapMinutes ?? getSlotMinutes(host);
  const next = applyDrag({ kind, start: event.start, end: event.end ?? event.renderEnd, days, minutes, step, wholeDays: event.allDay });
  return { kind: isCopy ? 'create' : kind, id: isCopy ? null : event.id, start: next.start, end: next.end, allDay: event.allDay, resourceIds: event.resourceIds };
}

/** The change of dropping so that the moved edge lands on this slot; `null` when the slot is no target. */
export function getCellChange(host: CalendarRuleGuardHost, dragged: CalendarDragged, cell: HTMLElement): CalendarAttemptedChange | null {
  const { event, kind } = dragged;
  const date = dateFromIso(cell.dataset['date']!);
  // Cells are wall clock times of the shown zone, so the event is read as shown too.
  const from = getWall(host, event.start);
  const end = getWall(host, event.end ?? event.renderEnd);
  const edge = kind === 'resize-end' ? end : from;
  const isTimed = !event.allDay && cell.dataset['minutes'] !== undefined;
  const days = kind === 'move' ? getDayNumber(date) - getDayNumber(from) : 0;
  if (kind !== 'move' && (!isTimed || getDayNumber(date) !== getDayNumber(edge))) return null;
  const slot = Number(cell.dataset['minutes']) + (kind === 'resize-end' ? getSlotMinutes(host) : 0);
  if (kind === 'resize-end' && slot <= getMinuteOfDay(from) && getDayNumber(date) === getDayNumber(from)) return null;
  if (kind === 'resize-start' && slot >= getMinuteOfDay(end) && getDayNumber(date) === getDayNumber(end)) return null;
  return getMovedChange(host, dragged, days, isTimed ? slot - getMinuteOfDay(edge) : 0, false);
}

/** A new event of one slot, as a selection starts it. */
export function getNewChange(host: CalendarRuleGuardHost, cell: HTMLElement): CalendarAttemptedChange {
  const day = dateFromIso(cell.dataset['date']!);
  const minutes = cell.dataset['minutes'];
  const isAllDay = minutes === undefined;
  const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, Number(minutes ?? 0));
  const end = isAllDay ? new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1) : new Date(start.getTime() + getSlotMinutes(host) * 60_000);
  return { kind: 'create', id: null, start, end, allDay: isAllDay, resourceIds: [] };
}
