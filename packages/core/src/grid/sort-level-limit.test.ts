import { describe, expect, it } from 'vitest';
import { addSortLevel } from './sort-level-limit.js';

const lv = (
  columnId: string,
  direction: 'asc' | 'desc' = 'asc',
  locked = false,
) => ({ columnId, direction, locked });

describe('sort level limit', () => {
  it('rejects a third level and reports why', () => {
    const r = addSortLevel([lv('a'), lv('b')], lv('c'), { max: 2 });
    expect(r.added).toBe(false);
    expect(r.levels.map((l) => l.columnId)).toEqual(['a', 'b']);
    expect(r.limitReached?.message).toBe('Sorting is limited to 2 levels.');
  });
  it('evicts the oldest unlocked level', () => {
    const r = addSortLevel([lv('a', 'asc', true), lv('b'), lv('c')], lv('d'), {
      max: 3,
      policy: 'evict-oldest',
    });
    expect(r.levels.map((l) => l.columnId)).toEqual(['a', 'c', 'd']);
    expect(r.evicted).toBe('b');
    expect(
      addSortLevel([lv('a', 'asc', true)], lv('z'), {
        max: 1,
        policy: 'evict-oldest',
      }).limitReached,
    ).toBeDefined();
  });
  it('updates an existing level without using a slot and honours cap zero', () => {
    const r = addSortLevel([lv('a'), lv('b')], lv('a', 'desc'), { max: 2 });
    expect(r.levels[0]!.direction).toBe('desc');
    expect(r.added).toBe(false);
    expect(r.limitReached).toBeUndefined();
    expect(
      addSortLevel([], lv('a'), { max: 0, policy: 'evict-oldest' }).limitReached
        ?.message,
    ).toContain('0 levels');
  });
});
