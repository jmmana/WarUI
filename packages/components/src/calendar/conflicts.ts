/** Pure conflict, capacity, constraint and availability rules (A15). Times are epoch milliseconds. */

export interface CalendarSlotEvent {
  id: string;
  start: number;
  end: number;
  resourceId?: string;
  /** Capacity consumption; defaults to 1. */
  load?: number;
  locked?: boolean;
  location?: string;
  bufferBefore?: number;
  bufferAfter?: number;
  status?: 'busy' | 'tentative' | 'free' | 'out-of-office';
}

export interface CalendarConflictPair {
  a: string;
  b: string;
  resourceId?: string;
}

export type CalendarConflictScope = 'resource' | 'all';

const overlaps = (a: { start: number; end: number }, b: { start: number; end: number }): boolean => a.start < b.end && b.start < a.end;

/** Overlapping pairs; with `resource` scope only events of the same resource conflict. */
export function calendarFindConflicts(events: readonly CalendarSlotEvent[], scope: CalendarConflictScope = 'resource'): CalendarConflictPair[] {
  const out: CalendarConflictPair[] = [];
  for (let i = 0; i < events.length; i++)
    for (let j = i + 1; j < events.length; j++) {
      const a = events[i]!;
      const b = events[j]!;
      if (scope === 'resource' && a.resourceId !== b.resourceId) continue;
      if (!overlaps(a, b)) continue;
      out.push(scope === 'resource' && a.resourceId !== undefined ? { a: a.id, b: b.id, resourceId: a.resourceId } : { a: a.id, b: b.id });
    }
  return out;
}

export type CalendarOverlapMode = 'allow' | 'deny';

export interface CalendarChangeCheck {
  ok: boolean;
  /** Ids of events that block the change. */
  conflicts: string[];
  /** True when the change is rejected and the UI must revert it. */
  revert: boolean;
}

/** Validates a create, drag or resize before it is applied. A resource-level mode overrides the global one. */
export function calendarCheckChange(events: readonly CalendarSlotEvent[], proposed: CalendarSlotEvent, globalMode: CalendarOverlapMode = 'deny', resourceModes: Readonly<Record<string, CalendarOverlapMode>> = {}): CalendarChangeCheck {
  const mode = (proposed.resourceId !== undefined ? resourceModes[proposed.resourceId] : undefined) ?? globalMode;
  if (mode === 'allow') return { ok: true, conflicts: [], revert: false };
  const conflicts = events.filter((e) => e.id !== proposed.id && e.resourceId === proposed.resourceId && overlaps(e, proposed)).map((e) => e.id);
  return { ok: conflicts.length === 0, conflicts, revert: conflicts.length > 0 };
}

export interface CalendarConflictIndicator {
  count: number;
  classNames: string[];
  tooltip: string;
}

/** Per-event indicator data: class names and a tooltip naming the conflicting events. */
export function calendarConflictIndicators(events: readonly CalendarSlotEvent[], style: 'stripe' | 'badge' | 'outline' = 'stripe', scope: CalendarConflictScope = 'resource'): Map<string, CalendarConflictIndicator> {
  const partners = new Map<string, string[]>();
  for (const p of calendarFindConflicts(events, scope)) {
    partners.set(p.a, [...(partners.get(p.a) ?? []), p.b]);
    partners.set(p.b, [...(partners.get(p.b) ?? []), p.a]);
  }
  const out = new Map<string, CalendarConflictIndicator>();
  for (const [id, list] of partners) out.set(id, { count: list.length, classNames: ['war-calendar__event--conflict', `war-calendar__event--conflict-${style}`], tooltip: `Conflicts with ${list.join(', ')}` });
  return out;
}

export type CalendarRejectionReason = 'overlap' | 'capacity' | 'availability' | 'blackout' | 'locked' | 'duration' | 'dependency' | 'custom';

const DEFAULT_MESSAGES: Readonly<Record<CalendarRejectionReason, string>> = {
  overlap: 'This time overlaps another event.',
  capacity: 'The resource is at capacity.',
  availability: 'The resource is not available at this time.',
  blackout: 'This period is blocked.',
  locked: 'This event is locked.',
  duration: 'The duration is not allowed.',
  dependency: 'A dependency would be violated.',
  custom: 'The change was rejected.',
};

export interface CalendarRejectionFeedback {
  message: string;
  mode: 'toast' | 'inline' | 'none';
  duration: number;
}

/** Message, delivery mode and duration for a rejected change; custom messages and a formatter take precedence. */
export function calendarRejectionFeedback(reason: CalendarRejectionReason, options: { mode?: 'toast' | 'inline' | 'none'; duration?: number; messages?: Partial<Record<CalendarRejectionReason, string>>; format?: (reason: CalendarRejectionReason, message: string) => string } = {}): CalendarRejectionFeedback {
  const base = options.messages?.[reason] ?? DEFAULT_MESSAGES[reason];
  return { message: options.format ? options.format(reason, base) : base, mode: options.mode ?? 'toast', duration: options.duration ?? 4000 };
}

export interface CalendarResourceLoad {
  /** Highest concurrent load inside the range. */
  peak: number;
  capacity: number;
  exceeded: boolean;
  /** Start of the first moment at which the capacity is exceeded. */
  exceededAt?: number;
}

/** Sweep-line load of a resource over `[start, end)`; `weighted` uses `event.load` (default 1) instead of counting events. */
export function calendarResourceLoad(events: readonly CalendarSlotEvent[], resourceId: string, capacity: number, start: number, end: number, weighted = false): CalendarResourceLoad {
  const points: { t: number; d: number }[] = [];
  for (const e of events) {
    if (e.resourceId !== resourceId || !overlaps(e, { start, end })) continue;
    const w = weighted ? (e.load ?? 1) : 1;
    points.push({ t: Math.max(e.start, start), d: w }, { t: Math.min(e.end, end), d: -w });
  }
  points.sort((a, b) => a.t - b.t || a.d - b.d);
  let cur = 0;
  let peak = 0;
  let exceededAt: number | undefined;
  for (const p of points) {
    cur += p.d;
    if (cur > peak) peak = cur;
    if (cur > capacity && exceededAt === undefined) exceededAt = p.t;
  }
  return exceededAt === undefined ? { peak, capacity, exceeded: false } : { peak, capacity, exceeded: true, exceededAt };
}

/** Whether adding `proposed` keeps the resource within capacity. */
export function calendarFitsCapacity(events: readonly CalendarSlotEvent[], proposed: CalendarSlotEvent, capacity: number, weighted = false): boolean {
  const others = events.filter((e) => e.id !== proposed.id);
  return !calendarResourceLoad([...others, proposed], proposed.resourceId ?? '', capacity, proposed.start, proposed.end, weighted).exceeded;
}
