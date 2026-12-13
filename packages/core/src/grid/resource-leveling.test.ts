import { describe, expect, it } from 'vitest';
import { levelGridResources } from './resource-leveling.js';

describe('resource leveling', () => {
  it('pushes overlapping tasks of one resource', () => {
    const r = levelGridResources([
      { id: 'a', resource: 'ana', start: 0, duration: 3 },
      { id: 'b', resource: 'ana', start: 1, duration: 2 },
      { id: 'c', resource: 'bob', start: 1, duration: 2 },
    ]);
    expect(r.map((t) => [t.id, t.start])).toEqual([
      ['a', 0],
      ['b', 3],
      ['c', 1],
    ]);
  });
  it('skips non working days', () => {
    expect(
      levelGridResources(
        [{ id: 'a', resource: 'r', start: 2, duration: 1 }],
        [2, 3],
      )[0]?.start,
    ).toBe(4);
  });
});
