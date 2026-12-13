import { describe, expect, it } from 'vitest';
import { gridDistinctAggregate } from './agg-distinct-mode-unique.js';

describe('distinct aggregates', () => {
  it('distinct count ignores dupes and nulls by default', () => {
    expect(gridDistinctAggregate(['a', 'a', 'b', null], 'distinctCount')).toBe(
      2,
    );
    expect(
      gridDistinctAggregate(['a', null], 'distinctCount', {
        includeNulls: true,
      }),
    ).toBe(2);
  });
  it('mode ties break to first seen', () =>
    expect(gridDistinctAggregate(['x', 'y', 'y', 'x'], 'mode')).toBe('x'));
  it('unique blank when differing', () => {
    expect(gridDistinctAggregate(['a', 'a'], 'unique')).toBe('a');
    expect(gridDistinctAggregate(['a', 'b'], 'unique')).toBe('');
  });
});
