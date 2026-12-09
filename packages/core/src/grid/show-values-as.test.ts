import { describe, expect, it } from 'vitest';
import { showValuesAs, showValuesSuffix } from './show-values-as.js';

const v = [10, 20, null, 30, 40];

describe('show values as', () => {
  it('computes shares', () => {
    expect(showValuesAs(v, 'percent-of-total')).toEqual([10, 20, null, 30, 40]);
    expect(showValuesAs(v, 'percent-of-max')).toEqual([25, 50, null, 75, 100]);
  });
  it('computes differences against the previous value', () => {
    expect(showValuesAs([10, 15, 12], 'difference-from-previous')).toEqual([
      null,
      5,
      -3,
    ]);
    expect(
      showValuesAs([10, 15, 0, 5], 'percent-difference-from-previous'),
    ).toEqual([null, 50, -100, null]);
  });
  it('computes running totals and ranks', () => {
    expect(showValuesAs(v, 'running-total')).toEqual([10, 30, null, 60, 100]);
    expect(showValuesAs([5, 9, 1], 'rank')).toEqual([2, 1, 3]);
  });
  it('is safe for empty, zero and plain values', () => {
    expect(showValuesAs([0, 0], 'percent-of-total')).toEqual([null, null]);
    expect(showValuesAs([], 'rank')).toEqual([]);
    expect(showValuesAs(v, 'value')).toEqual(v);
    expect(showValuesSuffix('percent-of-max')).toBe('%');
    expect(showValuesSuffix('rank')).toBe('');
  });
});
