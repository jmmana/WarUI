import { describe, expect, it } from 'vitest';
import {
  calendarClampPaneWidth,
  calendarColumnGroups,
  calendarEventsByResource,
  calendarFilterResources,
  calendarGroupResources,
  calendarMoveEventResource,
  calendarOverlapAllowed,
  calendarParseViewState,
  calendarResourceOps,
  calendarResourceRows,
  calendarRowHeight,
  calendarSerializeViewState,
  calendarSortResources,
  calendarStackLanes,
  calendarTimelineTiers,
  calendarUtilisation,
  calendarVisibleWindow,
  type CalendarResource,
} from './resources.js';

const t = (h: number, m = 0) => new Date(2026, 2, 11, h, m);
const tree: CalendarResource[] = [
  { id: 'a', title: 'Site A', group: 'North' },
  { id: 'a1', title: 'Room 10', parentId: 'a', group: 'North' },
  { id: 'a2', title: 'Room 2', parentId: 'a', group: 'North' },
  { id: 'b', title: 'Site B', group: 'South' },
];

describe('resource hierarchy, grouping, sorting, filtering (CALE-A06-F09..F13)', () => {
  it('flattens with depth and hides collapsed descendants', () => {
    expect(calendarResourceRows(tree).map((r) => [r.resource.id, r.depth])).toEqual([['a', 0], ['a1', 1], ['a2', 1], ['b', 0]]);
    expect(calendarResourceRows(tree, new Set(['a'])).map((r) => r.resource.id)).toEqual(['a', 'b']);
  });
  it('survives cycles and unknown parents', () => {
    const odd = [{ id: 'x', title: 'X', parentId: 'y' }, { id: 'y', title: 'Y', parentId: 'x' }, { id: 'z', title: 'Z', parentId: 'nope' }];
    expect(calendarResourceRows(odd).map((r) => r.resource.id)).toEqual(['z']);
  });
  it('groups by field in first-seen order', () => {
    expect(calendarGroupResources(tree).map((g) => [g.key, g.resources.length])).toEqual([['North', 3], ['South', 1]]);
  });
  it('sorts naturally and respects order', () => {
    expect(calendarSortResources([tree[1]!, tree[2]!]).map((r) => r.id)).toEqual(['a2', 'a1']);
    expect(calendarSortResources([{ id: 'p', title: 'A', order: 2 }, { id: 'q', title: 'B', order: 1 }]).map((r) => r.id)).toEqual(['q', 'p']);
  });
  it('filters by title keeping ancestors', () => {
    expect(calendarFilterResources(tree, 'room 2').map((r) => r.id)).toEqual(['a', 'a2']);
    expect(calendarFilterResources(tree, '').length).toBe(4);
  });
});

describe('lanes, utilisation, windows, moves (CALE-A06-F05, F06, F15, F16, F20, F23)', () => {
  const ev = (id: string, s: Date, e: Date, resourceIds?: string[]) => ({ id, start: s, end: e, ...(resourceIds ? { resourceIds } : {}) });
  it('stacks overlapping events into lanes and sizes the row', () => {
    const { lanes, count } = calendarStackLanes([ev('1', t(9), t(11)), ev('2', t(10), t(12)), ev('3', t(11), t(12))]);
    expect(count).toBe(2);
    expect(lanes.get('3')).toBe(0);
    expect(calendarRowHeight(2)).toBe(64);
    expect(calendarRowHeight(0)).toBe(36);
  });
  it('lists multi-resource events under each resource', () => {
    const map = calendarEventsByResource([ev('1', t(9), t(10), ['a', 'b']), ev('2', t(9), t(10))]);
    expect([...map.keys()]).toEqual(['a', 'b', '']);
    expect(map.get('b')?.[0]?.id).toBe('1');
  });
  it('merges overlaps when computing utilisation', () => {
    const range = { start: t(8), end: t(18) };
    const u = calendarUtilisation([ev('1', t(9), t(11)), ev('2', t(10), t(12))], range, 600);
    expect(u.bookedMinutes).toBe(180);
    expect(u.ratio).toBeCloseTo(0.3);
    expect(calendarUtilisation([ev('1', t(8), t(18))], range, 300).overbooked).toBe(true);
  });
  it('computes the visible row window with overscan', () => {
    expect(calendarVisibleWindow(100, 200, 50, 100, 1)).toEqual({ start: 1, end: 7, offset: 50 });
    expect(calendarVisibleWindow(0, 200, 50, 3, 5)).toEqual({ start: 0, end: 3, offset: 0 });
  });
  it('moves and dedupes resource ids', () => {
    expect(calendarMoveEventResource(['a', 'b'], 'a', 'c')).toEqual(['c', 'b']);
    expect(calendarMoveEventResource(['a', 'b'], 'a', 'b')).toEqual(['b']);
  });
  it('enforces overlap policies', () => {
    const existing = [ev('1', t(9), t(10))];
    expect(calendarOverlapAllowed(ev('n', t(9, 30), t(10, 30)), existing, { allowOverlap: false })).toBe(false);
    expect(calendarOverlapAllowed(ev('n', t(10), t(11)), existing, { allowOverlap: false })).toBe(true);
    expect(calendarOverlapAllowed(ev('n', t(9, 30), t(10, 30)), existing, { allowOverlap: false, maxConcurrent: 2 })).toBe(true);
  });
});

describe('columns, pane, tiers, state, CRUD (CALE-A06-F03, F08, F11, F22, F25)', () => {
  it('orders columns date-first or resource-first', () => {
    expect(calendarColumnGroups(['d1', 'd2'], ['r1', 'r2'], 'date-first').map((c) => c.date + c.resourceId)).toEqual(['d1r1', 'd1r2', 'd2r1', 'd2r2']);
    expect(calendarColumnGroups(['d1', 'd2'], ['r1', 'r2'], 'resource-first').map((c) => c.date + c.resourceId)).toEqual(['d1r1', 'd2r1', 'd1r2', 'd2r2']);
  });
  it('clamps the pane width', () => {
    expect(calendarClampPaneWidth(10)).toBe(120);
    expect(calendarClampPaneWidth(900)).toBe(480);
    expect(calendarClampPaneWidth(Number.NaN)).toBe(120);
  });
  it('builds two header tiers per zoom', () => {
    const range = { start: new Date(2026, 2, 9), end: new Date(2026, 2, 16) };
    const [top, bottom] = calendarTimelineTiers(range, 'week', 'en-US');
    expect(top?.unit).toBe('week');
    expect(bottom?.cells).toHaveLength(7);
    expect(calendarTimelineTiers({ start: t(0), end: t(6) }, 'day')[1]?.cells).toHaveLength(6);
    expect(calendarTimelineTiers({ start: new Date(2026, 0, 1), end: new Date(2026, 3, 1) }, 'month')[0]?.cells).toHaveLength(3);
  });
  it('round-trips view state and repairs bad input', () => {
    const state = { collapsed: ['a'], query: 'room', paneWidth: 300, zoom: 'day' as const, scrollTop: 40 };
    expect(calendarParseViewState(calendarSerializeViewState(state))).toEqual(state);
    expect(calendarParseViewState('{bad').zoom).toBe('week');
    expect(calendarParseViewState('{"paneWidth":9999,"zoom":"x"}')).toMatchObject({ paneWidth: 480, zoom: 'week' });
  });
  it('adds, updates and removes resources with descendants', () => {
    expect(calendarResourceOps.add(tree, { id: 'a', title: 'dup' })).toHaveLength(4);
    expect(calendarResourceOps.update(tree, 'b', { title: 'Site C' }).find((r) => r.id === 'b')?.title).toBe('Site C');
    expect(calendarResourceOps.remove(tree, 'a').map((r) => r.id)).toEqual(['b']);
  });
});
