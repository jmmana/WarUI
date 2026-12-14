import { describe, expect, it } from 'vitest';
import { gridAbsProductAggregate } from './agg-abs-product.js';

describe('abs and product', () => {
  const v = [-3, 2, -5];
  it('sumAbs / gross', () => {
    expect(gridAbsProductAggregate(v, 'sumAbs')).toBe(10);
    expect(gridAbsProductAggregate(v, 'gross')).toBe(10);
  });
  it('absSum', () => expect(gridAbsProductAggregate(v, 'absSum')).toBe(6));
  it('product handles zero and overflow', () => {
    expect(gridAbsProductAggregate([2, 0, 5], 'product')).toBe(0);
    expect(gridAbsProductAggregate([1e200, 1e200], 'product')).toBeNull();
    expect(gridAbsProductAggregate([null], 'product')).toBeNull();
  });
});
