import { describe, expect, it } from 'vitest';
import { CalendarDragNavigator, CalendarLongPress, calendarConvertAllDay, calendarDragNavigateZone, calendarMiniDrop, calendarResourceDrop, calendarAutoScrollDelta, calendarAutoScrollSpeed, calendarCheckOverlap } from './drag-rules.js';
import type { EventApi } from './events.js';

const ev = (id: string, s: number, e: number, props: Record<string, unknown> = {}): EventApi =>
  ({ id, title: id, start: new Date(2026, 2, 2, s), end: new Date(2026, 2, 2, e), renderEnd: new Date(2026, 2, 2, e), allDay: false, extendedProps: props, resourceIds: [] }) as unknown as EventApi;
const at = (s: number, e: number) => ({ start: new Date(2026, 2, 2, s), end: new Date(2026, 2, 2, e) });

describe('touch long-press (CALE-A12-F09)', () => {
  const make = (vibrate = true) => {
    const calls: number[] = [];
    const lp = new CalendarLongPress(() => ({ longPressDelay: 500, touchDragTolerance: 10, vibrate }), (ms) => (calls.push(ms), true));
    return { lp, calls };
  };
  it('a short press never lifts and a long one does, suppressing scroll', () => {
    const { lp, calls } = make();
    lp.start(0, 0, 1000);
    expect(lp.tryLift(1300)).toBe(false);
    expect(lp.suppressScroll).toBe(false);
    expect(lp.tryLift(1500)).toBe(true);
    expect(lp.suppressScroll).toBe(true);
    expect(calls).toEqual([10]);
    lp.end();
    expect(lp.suppressScroll).toBe(false);
  });
  it('moving beyond the tolerance aborts; vibration is optional', () => {
    const { lp } = make(false);
    lp.start(0, 0, 0);
    expect(lp.move(5, 5)).toBe(true);
    expect(lp.move(30, 0)).toBe(false);
    expect(lp.tryLift(900)).toBe(false);
    const quiet = make(false);
    quiet.lp.start(0, 0, 0);
    quiet.lp.tryLift(600);
    expect(quiet.calls).toEqual([]);
  });
});

describe('overlap and blocked ranges (CALE-A12-F13)', () => {
  const others = [ev('a', 9, 10), ev('bg', 11, 12, { display: 'background' }), ev('solo', 13, 14, { overlap: true })];
  it('blocked ranges and eventOverlap=false reject', () => {
    const m = ev('m', 9, 10);
    expect(calendarCheckOverlap(m, at(15, 16), others, { eventOverlap: false, blockedRanges: [at(15, 17)] })).toEqual({ ok: false, reason: 'blocked' });
    expect(calendarCheckOverlap(m, at(9, 10), [others[0] as EventApi, ev('x', 9, 10)], { eventOverlap: false })).toEqual({ ok: false, reason: 'overlap', with: 'a' });
    expect(calendarCheckOverlap(m, at(9, 10), others, { eventOverlap: true })).toEqual({ ok: true });
  });
  it('the function decides, and backgrounds and per-event flags are honoured', () => {
    const m = ev('m', 1, 2);
    const seen: string[] = [];
    expect(calendarCheckOverlap(m, at(9, 10), others, { eventOverlap: true, overlapFn: (still, moving) => (seen.push(`${still.id}>${moving.id}`), false) }).ok).toBe(false);
    expect(seen).toEqual(['a>m']);
    expect(calendarCheckOverlap(m, at(11, 12), others, { eventOverlap: false }).ok).toBe(true);
    expect(calendarCheckOverlap(m, at(13, 14), others, { eventOverlap: false }).ok).toBe(true);
  });
});

describe('auto-scroll (CALE-A12-F17)', () => {
  it('speed grows monotonically with depth and is capped', () => {
    const speeds = [60, 45, 30, 15, 0].map((d) => calendarAutoScrollSpeed(d, 50, 20));
    expect(speeds).toEqual([0, 2, 8, 14, 20]);
    expect(calendarAutoScrollSpeed(-30, 50, 20)).toBe(20);
  });
  it('scrolls only while active and stops at the bounds', () => {
    const rect = { start: 0, end: 500 };
    expect(calendarAutoScrollDelta(495, rect, { position: 0, max: 100 }, { edge: 50, maxSpeed: 20, active: false })).toBe(0);
    expect(calendarAutoScrollDelta(495, rect, { position: 0, max: 100 }, { edge: 50, maxSpeed: 20, active: true })).toBe(18);
    expect(calendarAutoScrollDelta(495, rect, { position: 95, max: 100 }, { edge: 50, maxSpeed: 20, active: true })).toBe(5);
    expect(calendarAutoScrollDelta(2, rect, { position: 0, max: 100 }, { edge: 50, maxSpeed: 20, active: true })).toBe(0);
    expect(calendarAutoScrollDelta(2, rect, { position: 30, max: 100 }, { edge: 50, maxSpeed: 20, active: true })).toBe(-19.2);
  });
});

describe('drag across resources (CALE-A12-F18)', () => {
  const multi = { ...ev('m', 9, 10), resourceIds: ['r1', 'r2'] } as EventApi;
  it('reports old and new resource and moves only the dragged instance', () => {
    const r = calendarResourceDrop(multi, 'r1', 'r3', { eventResourceEditable: true });
    expect(r).toEqual({ ok: true, resourceIds: ['r2', 'r3'], oldResource: 'r1', newResource: 'r3' });
  });
  it('time-only when not editable, and constraints reject targets', () => {
    expect(calendarResourceDrop(multi, 'r1', 'r3', { eventResourceEditable: false }).ok).toBe(false);
    const c = calendarResourceDrop(multi, 'r1', 'r3', { eventResourceEditable: true, resourceConstraint: (id) => id !== 'r3' });
    expect(c.ok).toBe(false);
    expect(c.resourceIds).toEqual(['r1', 'r2']);
    expect(calendarResourceDrop(multi, 'r1', 'r1', { eventResourceEditable: false }).ok).toBe(true);
  });
});

describe('all-day conversion (CALE-A12-F19)', () => {
  const opts = { allDayMaintainDuration: false, defaultTimedEventDuration: 60, defaultAllDayEventDuration: 1 };
  const allDay = { start: new Date(2026, 2, 2), renderEnd: new Date(2026, 2, 4), allDay: true };
  const timed = { start: new Date(2026, 2, 2, 9), renderEnd: new Date(2026, 2, 2, 12), allDay: false };
  it('all-day to timed uses the default duration unless maintained', () => {
    const drop = { start: new Date(2026, 2, 5, 14), allDay: false };
    const a = calendarConvertAllDay(allDay, drop, opts);
    expect([a.allDay, a.allDayChanged, a.end.getHours()]).toEqual([false, true, 15]);
    const b = calendarConvertAllDay(allDay, drop, { ...opts, allDayMaintainDuration: true });
    expect(b.end.getTime() - b.start.getTime()).toBe(2 * 86_400_000);
  });
  it('timed to all-day spans the start day or the kept duration', () => {
    const drop = { start: new Date(2026, 2, 5, 14), allDay: true };
    const a = calendarConvertAllDay(timed, drop, opts);
    expect([a.start.getDate(), a.end.getDate(), a.allDayChanged]).toEqual([5, 6, true]);
    expect(calendarConvertAllDay(timed, drop, { ...opts, allDayMaintainDuration: true }).end.getDate()).toBe(6);
    expect(calendarConvertAllDay(timed, { start: new Date(2026, 2, 5, 10), allDay: false }, opts).allDayChanged).toBe(false);
  });
});

describe('drag across ranges and views (CALE-A12-F20)', () => {
  it('zones map to prev and next, mirrored in RTL', () => {
    const rect = { left: 0, right: 500 };
    expect(calendarDragNavigateZone(10, rect, 40)).toBe('prev');
    expect(calendarDragNavigateZone(490, rect, 40)).toBe('next');
    expect(calendarDragNavigateZone(250, rect, 40)).toBeNull();
    expect(calendarDragNavigateZone(10, rect, 40, true)).toBe('next');
  });
  it('repeats at the delay interval while held and resets on leaving', () => {
    const n = new CalendarDragNavigator(600);
    expect(n.tick('next', 0)).toBeNull();
    expect(n.tick('next', 500)).toBeNull();
    expect(n.tick('next', 650)).toBe('next');
    expect(n.tick('next', 900)).toBeNull();
    expect(n.tick('next', 1300)).toBe('next');
    expect(n.tick(null, 1400)).toBeNull();
    expect(n.tick('prev', 1500)).toBeNull();
  });
  it('a mini-calendar drop keeps time of day and duration', () => {
    const r = calendarMiniDrop(ev('a', 9, 11), new Date(2026, 5, 20));
    expect([r.start.getDate(), r.start.getHours(), r.end.getHours()]).toEqual([20, 9, 11]);
  });
});
