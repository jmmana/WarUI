import { describe, expect, it } from 'vitest';
import { calendarRejectionFeedback, calendarConflictIndicators, calendarCheckChange, calendarFindConflicts, type CalendarSlotEvent } from './conflicts.js';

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

describe('double-booking prevention (CALE-A15-F02)', () => {
  const e = [ev('a', 9, 11, 'r1'), ev('b', 9, 11, 'r2')];
  it('rejects overlapping creates and moves but ignores the event itself', () => {
    expect(calendarCheckChange(e, ev('n', 10, 12, 'r1'))).toEqual({ ok: false, conflicts: ['a'], revert: true });
    expect(calendarCheckChange(e, ev('a', 10, 12, 'r1')).ok).toBe(true);
    expect(calendarCheckChange(e, ev('n', 11, 12, 'r1')).ok).toBe(true);
  });
  it('lets a resource override the global mode', () => {
    expect(calendarCheckChange(e, ev('n', 10, 12, 'r1'), 'deny', { r1: 'allow' }).ok).toBe(true);
    expect(calendarCheckChange(e, ev('n', 10, 12, 'r2'), 'allow', { r2: 'deny' }).ok).toBe(false);
  });
});

describe('visual conflict indicators (CALE-A15-F03)', () => {
  it('flags conflicting events with classes and a tooltip', () => {
    const m = calendarConflictIndicators([ev('a', 9, 11, 'r'), ev('b', 10, 12, 'r'), ev('c', 13, 14, 'r')], 'badge');
    expect(m.get('a')).toEqual({ count: 1, classNames: ['war-calendar__event--conflict', 'war-calendar__event--conflict-badge'], tooltip: 'Conflicts with b' });
    expect(m.has('c')).toBe(false);
  });
});

describe('rejection feedback (CALE-A15-F04)', () => {
  it('uses default, custom and formatted messages', () => {
    expect(calendarRejectionFeedback('overlap')).toEqual({ message: 'This time overlaps another event.', mode: 'toast', duration: 4000 });
    expect(calendarRejectionFeedback('capacity', { messages: { capacity: 'Full' }, mode: 'inline', duration: 1000 })).toEqual({ message: 'Full', mode: 'inline', duration: 1000 });
    expect(calendarRejectionFeedback('locked', { format: (r, m) => `[${r}] ${m}` }).message).toBe('[locked] This event is locked.');
  });
});
