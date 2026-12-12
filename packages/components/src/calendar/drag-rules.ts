import type { EventApi } from './events.js';

/** Drag, drop and resize rules: long-press, overlap, auto-scroll, resources, conversions, groups (CALE-A12). DOM-free. */

export interface CalendarLongPressOptions {
  longPressDelay: number;
  /** Pixels the pointer may move during the hold before the drag start aborts. */
  touchDragTolerance: number;
  vibrate?: boolean;
}

/** Touch long-press gate: a drag starts only after `longPressDelay` without moving beyond the tolerance. */
export class CalendarLongPress {
  private origin: { x: number; y: number; t: number } | null = null;
  private aborted = false;
  lifted = false;

  constructor(
    private readonly options: () => CalendarLongPressOptions,
    private readonly vibrateFn: ((ms: number) => boolean) | null = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function' ? (ms) => navigator.vibrate(ms) : null,
  ) {}

  start(x: number, y: number, now: number): void {
    this.origin = { x, y, t: now };
    this.aborted = false;
    this.lifted = false;
  }

  /** Returns `false` when the move aborted the pending drag start. */
  move(x: number, y: number): boolean {
    if (!this.origin || this.lifted) return true;
    if (Math.hypot(x - this.origin.x, y - this.origin.y) > this.options().touchDragTolerance) this.aborted = true;
    return !this.aborted;
  }

  /** Whether the hold is complete; lifting suppresses page scroll for the rest of the gesture. */
  tryLift(now: number): boolean {
    const o = this.options();
    if (!this.origin || this.aborted || this.lifted || now - this.origin.t < o.longPressDelay) return this.lifted;
    this.lifted = true;
    if (o.vibrate) this.vibrateFn?.(10);
    return true;
  }

  /** True while the page must not scroll (after the lift). */
  get suppressScroll(): boolean {
    return this.lifted;
  }

  end(): void {
    this.origin = null;
    this.lifted = false;
    this.aborted = false;
  }
}

export interface CalendarOverlapRules {
  /** `false` forbids overlapping any other event. */
  eventOverlap: boolean;
  /** Per-event override, read from `extendedProps.overlap`. */
  overlapFn?: ((still: EventApi, moving: EventApi) => boolean) | null;
  blockedRanges?: readonly { start: Date; end: Date }[];
}

const clash = (a: { start: Date; end: Date }, b: { start: Date; end: Date }): boolean => a.start < b.end && b.start < a.end;

/** Whether `moving` may take `range`; reports the first violation. */
export function calendarCheckOverlap(
  moving: EventApi,
  range: { start: Date; end: Date },
  others: readonly EventApi[],
  rules: CalendarOverlapRules,
): { ok: true } | { ok: false; reason: 'blocked' | 'overlap'; with?: string } {
  if (rules.blockedRanges?.some((b) => clash(b, range))) return { ok: false, reason: 'blocked' };
  for (const still of others) {
    if (still.id === moving.id || !clash({ start: still.start, end: still.renderEnd }, range)) continue;
    const display = still.extendedProps.display;
    const own = still.extendedProps.overlap;
    const allowed = rules.overlapFn ? rules.overlapFn(still, moving) : typeof own === 'boolean' ? own : display === 'background' ? true : rules.eventOverlap;
    if (!allowed) return { ok: false, reason: 'overlap', with: still.id };
  }
  return { ok: true };
}

/** Scroll speed (px per frame) for a pointer `distance` px from the edge inside an edge zone of `edge` px. */
export function calendarAutoScrollSpeed(distanceFromEdge: number, edge: number, maxSpeed: number): number {
  if (edge <= 0 || distanceFromEdge >= edge) return 0;
  const depth = (edge - Math.max(0, distanceFromEdge)) / edge;
  return Math.min(maxSpeed, Math.round(maxSpeed * depth * 100) / 100);
}

/** Auto-scroll delta for a pointer in a container rect: negative towards the start, clamped to the content bounds. */
export function calendarAutoScrollDelta(
  pointer: number,
  rect: { start: number; end: number },
  scroll: { position: number; max: number },
  options: { edge: number; maxSpeed: number; active: boolean },
): number {
  if (!options.active) return 0;
  const toStart = calendarAutoScrollSpeed(pointer - rect.start, options.edge, options.maxSpeed);
  const toEnd = calendarAutoScrollSpeed(rect.end - pointer, options.edge, options.maxSpeed);
  const raw = toEnd > 0 ? toEnd : -toStart;
  return Math.max(-scroll.position, Math.min(scroll.max - scroll.position, raw)) || 0;
}

export interface CalendarResourceDropOptions {
  eventResourceEditable: boolean;
  /** Resources an event may sit on; `null` allows all. */
  resourceConstraint?: ((resourceId: string, event: EventApi) => boolean) | null;
}

export interface CalendarResourceDropResult {
  ok: boolean;
  resourceIds: string[];
  oldResource: string | null;
  newResource: string | null;
}

/** Moves one instance of a multi-resource event: only the dragged resource changes. */
export function calendarResourceDrop(event: EventApi, fromResource: string | null, toResource: string | null, options: CalendarResourceDropOptions): CalendarResourceDropResult {
  const current = [...event.resourceIds];
  const unchanged = { ok: true, resourceIds: current, oldResource: null, newResource: null };
  if (fromResource === toResource || toResource === null) return unchanged;
  if (!options.eventResourceEditable) return { ...unchanged, ok: fromResource === toResource };
  if (options.resourceConstraint && !options.resourceConstraint(toResource, event)) return { ok: false, resourceIds: current, oldResource: fromResource, newResource: toResource };
  const next = current.filter((r) => r !== fromResource);
  if (!next.includes(toResource)) next.push(toResource);
  return { ok: true, resourceIds: next, oldResource: fromResource, newResource: toResource };
}

export interface CalendarAllDayConversionOptions {
  allDayMaintainDuration: boolean;
  /** Minutes. */
  defaultTimedEventDuration: number;
  /** Days. */
  defaultAllDayEventDuration: number;
}

export interface CalendarAllDayConversion {
  start: Date;
  end: Date;
  allDay: boolean;
  allDayChanged: boolean;
}

const startOfDay = (d: Date): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number): Date => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, d.getHours(), d.getMinutes());

/**
 * Result of dropping an event on an all-day or timed target. Converting to timed uses
 * `defaultTimedEventDuration` unless the duration is kept; converting to all-day spans the start
 * day, or the days of the old duration when kept. `start` is the drop point.
 */
export function calendarConvertAllDay(
  event: Pick<EventApi, 'start' | 'renderEnd' | 'allDay'>,
  drop: { start: Date; allDay: boolean },
  options: CalendarAllDayConversionOptions,
): CalendarAllDayConversion {
  const changed = event.allDay !== drop.allDay;
  const duration = event.renderEnd.getTime() - event.start.getTime();
  if (!changed) return { start: drop.start, end: new Date(drop.start.getTime() + duration), allDay: drop.allDay, allDayChanged: false };
  if (drop.allDay) {
    const days = options.allDayMaintainDuration ? Math.max(1, Math.ceil(duration / 86_400_000)) : Math.max(1, options.defaultAllDayEventDuration);
    const start = startOfDay(drop.start);
    return { start, end: addDays(start, days), allDay: true, allDayChanged: true };
  }
  const minutes = options.allDayMaintainDuration && duration > 0 ? duration / 60_000 : options.defaultTimedEventDuration;
  return { start: drop.start, end: new Date(drop.start.getTime() + minutes * 60_000), allDay: false, allDayChanged: true };
}

/** Which way a drag navigates when the pointer sits in an edge zone of a rect (`null` outside the zones). */
export function calendarDragNavigateZone(pointerX: number, rect: { left: number; right: number }, zoneSize: number, rtl = false): 'prev' | 'next' | null {
  if (pointerX - rect.left <= zoneSize) return rtl ? 'next' : 'prev';
  if (rect.right - pointerX <= zoneSize) return rtl ? 'prev' : 'next';
  return null;
}

/**
 * Repeating navigation while a drag is held in a zone: `tick(now)` returns the direction each time
 * `delay` ms passed since the zone was entered or the last navigation.
 */
export class CalendarDragNavigator {
  private zone: 'prev' | 'next' | null = null;
  private since = 0;

  constructor(private readonly delay: number) {}

  tick(zone: 'prev' | 'next' | null, now: number): 'prev' | 'next' | null {
    if (zone !== this.zone) {
      this.zone = zone;
      this.since = now;
      return null;
    }
    if (!zone || now - this.since < this.delay) return null;
    this.since = now;
    return zone;
  }
}

/** Dropping on a mini calendar day keeps the time of day and the duration. */
export function calendarMiniDrop(event: Pick<EventApi, 'start' | 'renderEnd'>, day: Date): { start: Date; end: Date } {
  const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), event.start.getHours(), event.start.getMinutes(), event.start.getSeconds());
  return { start, end: new Date(start.getTime() + (event.renderEnd.getTime() - event.start.getTime())) };
}
