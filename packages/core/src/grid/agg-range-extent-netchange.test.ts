import { describe, expect, it } from 'vitest';
import {
  gridExtentAggregate,
  gridNetChangeAggregate,
  gridRangeAggregate,
} from './agg-range-extent-netchange.js';

describe('range aggregates', () => {
  it('range and extent', () => {
    expect(gridRangeAggregate([3, 9, 1])).toBe(8);
    expect(gridExtentAggregate([3, 9, 1])).toEqual([1, 9]);
    expect(gridRangeAggregate([])).toBeNull();
  });
  it('net change ignores display order', () => {
    const rows = [
      { d: 3, v: 30 },
      { d: 1, v: 10 },
      { d: 2, v: 25 },
    ];
    expect(gridNetChangeAggregate(rows, 'v', 'd')).toBe(20);
  });
});
