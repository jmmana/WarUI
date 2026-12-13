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
