import { describe, expect, it } from 'vitest';
import { gridGetAggregationValue } from './aggregation-value-on-demand.js';

const rows = [
  { a: 1, b: 10 },
  { a: 3, b: 20 },
];
describe('aggregation on demand', () => {
  it('built-in and custom', () => {
    const r = gridGetAggregationValue({
      rows,
      columns: ['a', 'b'],
      fns: { a: 'avg', b: (v) => v.length * 100 },
    });
    expect(r).toEqual({ a: 2, b: 200 });
  });
  it('defaults to sum', () =>
    expect(gridGetAggregationValue({ rows, columns: ['b'], fns: {} })).toEqual({
      b: 30,
    }));
});
