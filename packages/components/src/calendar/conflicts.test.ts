import { describe, expect, it } from 'vitest';
import { calendarFindConflicts, type CalendarSlotEvent } from './conflicts.js';

const H = 3_600_000;
const ev = (id: string, s: number, e: number, resourceId?: string, extra: Partial<CalendarSlotEvent> = {}): CalendarSlotEvent => ({ id, start: s * H, end: e * H, ...(resourceId === undefined ? {} : { resourceId }), ...extra });

describe('per-resource overlap detection (CALE-A15-F01)', () => {
  it('reports overlaps within a resource only', () => {
    const e = [ev('a', 9, 11, 'r1'), ev('b', 10, 12, 'r1'), ev('c', 10, 12, 'r2'), ev('d', 11, 13, 'r1')];
    expect(calendarFindConflicts(e)).toEqual([{ a: 'a', b: 'b', resourceId: 'r1' }, { a: 'b', b: 'd', resourceId: 'r1' }]);
    expect(calendarFindConflicts(e, 'all')).toHaveLength(5);
  });
  it('treats touching events as no conflict', () => {
    expect(calendarFindConflicts([ev('a', 9, 10, 'r'), ev('b', 10, 11, 'r')])).toEqual([]);
  });
});
