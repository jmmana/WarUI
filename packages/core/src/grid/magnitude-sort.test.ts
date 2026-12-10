import { describe, expect, it } from 'vitest';
import { assertMagnitudeSort, sortByMagnitude } from './magnitude-sort.js';

describe('magnitude sort', () => {
  it('orders -8, 4, 10 as 4, -8, 10', () => {
    expect(sortByMagnitude([-8, 4, 10])).toEqual([4, -8, 10]);
    expect(sortByMagnitude([-8, 4, 10], { direction: 'desc' })).toEqual([
      10, -8, 4,
    ]);
  });
  it('keeps the input order for equal magnitudes and treats -0 as 0', () => {
    expect(sortByMagnitude([8, -8, 3])).toEqual([3, 8, -8]);
    expect(sortByMagnitude([-8, 8], { direction: 'desc' })).toEqual([-8, 8]);
    expect(sortByMagnitude([0, -0, 1]).map((v) => Object.is(v, -0))).toEqual([
      false,
      true,
      false,
    ]);
  });
  it('handles BigInt, null and NaN placement', () => {
    expect(sortByMagnitude([-5n, 2n, 9n])).toEqual([2n, -5n, 9n]);
    expect(sortByMagnitude([null, -3, NaN, 1])).toEqual([1, -3, null, NaN]);
    expect(sortByMagnitude([null, -3, 1], { nulls: 'first' })).toEqual([
      null,
      1,
      -3,
    ]);
  });
  it('reports the capability error before sorting', () => {
    expect(() => assertMagnitudeSort({})).toThrow('magnitude');
    expect(() => assertMagnitudeSort({ magnitudeSort: true })).not.toThrow();
  });
});
