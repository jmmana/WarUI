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
