import { calendarApplyScopedEdit, type CalendarEditScope, type CalendarScopedEditResult } from './recurrence-ui.js';
import type { EventApi } from './events.js';
import type { CalendarSeries } from './rrule.js';

/** External, outgoing, cross-calendar and group drags, plus recurring drag scope (CALE-A12-F21..F25). DOM-free. */

export interface CalendarExternalEventData {
  title: string;
  duration?: number;
  [key: string]: unknown;
}

export type CalendarExternalEventSource = CalendarExternalEventData | ((element: Element) => CalendarExternalEventData | null | undefined);

export type CalendarDropAccept = string | ((element: Element) => boolean);

/** Whether a dragged external element is accepted by `dropAccept` (a selector or a function). */
export function calendarDropAccepts(element: Element, accept: CalendarDropAccept | null | undefined): boolean {
  if (accept === null || accept === undefined) return true;
  return typeof accept === 'string' ? element.matches(accept) : accept(element);
}

export interface CalendarExternalDropResult {
  accepted: boolean;
  /** The event data created from the element, or `null` when `eventData` is missing. */
  created: CalendarExternalEventData | null;
  /** Order in which the callbacks ran. */
  order: ('drop' | 'eventReceive')[];
}

/**
 * Drops an external element on a date. `drop` always fires for an accepted element; `eventReceive`
 * fires after it only when event data exists, and gets `revert()` to undo the creation.
 */
export function calendarExternalDrop(
  element: Element,
  date: Date,
  options: {
    eventData?: CalendarExternalEventSource | null;
    dropAccept?: CalendarDropAccept | null;
    onDrop?: (info: { element: Element; date: Date }) => void;
    onReceive?: (info: { event: CalendarExternalEventData & { start: Date }; revert: () => void }) => void;
    create: (event: CalendarExternalEventData & { start: Date }) => () => void;
  },
): CalendarExternalDropResult {
  const order: ('drop' | 'eventReceive')[] = [];
  if (!calendarDropAccepts(element, options.dropAccept)) return { accepted: false, created: null, order };
  options.onDrop?.({ element, date });
  order.push('drop');
  const data = typeof options.eventData === 'function' ? options.eventData(element) : options.eventData;
  if (!data) return { accepted: true, created: null, order };
  const event = { ...data, start: date };
  const remove = options.create(event);
  options.onReceive?.({ event, revert: remove });
  order.push('eventReceive');
  return { accepted: true, created: data, order };
}

export interface CalendarDragOutOptions {
  /** Whether the drop target accepts the event. */
  targetAccepts: boolean;
  removeOnDropOut: boolean;
  /** Put a JSON payload on the native `DataTransfer`. */
  dragOutData: boolean;
}

export interface CalendarDragOutResult {
  /** `eventDragOut` fires only for an accepted target. */
  fire: boolean;
  remove: boolean;
  revert: boolean;
  dataTransfer: Record<string, string>;
}

export function calendarDragOut(event: Pick<EventApi, 'id' | 'title' | 'start' | 'end' | 'extendedProps'>, target: 'outside' | 'target', options: CalendarDragOutOptions): CalendarDragOutResult {
  const accepted = target === 'target' && options.targetAccepts;
  const payload = JSON.stringify({ id: event.id, title: event.title, start: event.start.toISOString(), end: event.end?.toISOString() ?? null, extendedProps: event.extendedProps });
  return {
    fire: accepted,
    remove: accepted && options.removeOnDropOut,
    revert: !accepted || !options.removeOnDropOut,
    dataTransfer: accepted && options.dragOutData ? { 'application/json': payload, 'text/plain': event.title } : {},
  };
}

export interface CalendarCrossDropInput<E> {
  event: E;
  mode: 'move' | 'copy';
  source: { dragGroup: string | null; remove: (event: E) => void; add?: (event: E) => void };
  target: { dragGroup: string | null; validate: (event: E) => boolean; add: (event: E) => void; remove?: (event: E) => void; accept?: ((event: E) => boolean) | null };
}

/** Moves or copies an event between calendars of the same drag group; the target validates. Returns an undo or `null` when refused. */
export function calendarCrossDrop<E>(input: CalendarCrossDropInput<E>): (() => void) | null {
  const { source, target, event, mode } = input;
  if (source.dragGroup === null || source.dragGroup !== target.dragGroup) return null;
  if ((target.accept && !target.accept(event)) || !target.validate(event)) return null;
  target.add(event);
  if (mode === 'move') source.remove(event);
  let undone = false;
  return () => {
    if (undone) return;
    undone = true;
    target.remove?.(event);
    if (mode === 'move') source.add?.(event);
  };
}

export interface CalendarGroupChange {
  id: string;
  start: Date;
  end: Date;
  previousStart: Date;
  previousEnd: Date;
}

export interface CalendarGroupDropResult {
  /** The changes that apply; fired once as `eventsDrop`. */
  changes: CalendarGroupChange[];
  rejected: { id: string; reason: string }[];
  /** Single revert for the whole group. */
  revert: () => void;
}

/**
 * Moves every selected event by the same delta (ms). In `all` mode one violation rejects the group;
 * in `partial` mode only valid members move and the rest are reported.
 */
export function calendarGroupDrop(
  events: readonly Pick<EventApi, 'id' | 'start' | 'renderEnd'>[],
  deltaMs: number,
  options: { mode: 'all' | 'partial'; validate: (change: CalendarGroupChange) => string | null; apply: (change: CalendarGroupChange) => void; undo: (change: CalendarGroupChange) => void },
  resize: 'none' | 'end' = 'none',
): CalendarGroupDropResult {
  const proposed: CalendarGroupChange[] = events.map((e) => ({
    id: e.id,
    previousStart: e.start,
    previousEnd: e.renderEnd,
    start: resize === 'end' ? e.start : new Date(e.start.getTime() + deltaMs),
    end: new Date(e.renderEnd.getTime() + deltaMs),
  }));
  const rejected: { id: string; reason: string }[] = [];
  const valid: CalendarGroupChange[] = [];
  for (const c of proposed) {
    const reason = options.validate(c);
    if (reason === null) valid.push(c);
    else rejected.push({ id: c.id, reason });
  }
  if (options.mode === 'all' && rejected.length > 0) return { changes: [], rejected, revert: () => undefined };
  for (const c of valid) options.apply(c);
  let reverted = false;
  return {
    changes: valid,
    rejected,
    revert: () => {
      if (reverted) return;
      reverted = true;
      for (const c of valid) options.undo(c);
    },
  };
}

export interface CalendarRecurringDragResult extends CalendarScopedEditResult {
  /** Exception dates added to the series for the `this` scope. */
  exceptionDates: Date[];
}

/**
 * Drag of one occurrence with a scope: `this` adds an exception date and a standalone override
 * event, `following` ends the series and starts a new one, `all` shifts the series. `null` (a
 * cancelled prompt) changes nothing.
 */
export function calendarRecurringDrag(series: CalendarSeries, originalStart: Date, scope: CalendarEditScope | null, deltaMs: number): CalendarRecurringDragResult | null {
  const result = calendarApplyScopedEdit(series, originalStart, scope, { start: new Date(originalStart.getTime() + deltaMs) });
  if (!result) return null;
  return { ...result, exceptionDates: result.scope === 'this' ? [originalStart] : [] };
}
