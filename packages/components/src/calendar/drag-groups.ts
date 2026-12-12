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
