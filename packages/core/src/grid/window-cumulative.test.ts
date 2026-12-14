import { describe, expect, it } from 'vitest';
import { cumulativeColumn } from './window-cumulative.js';

const rows = [
  { g: 'a', t: 2, v: 20, m: 1 },
  { g: 'a', t: 1, v: 10, m: 1 },
  { g: 'b', t: 1, v: 5, m: 1 },
  { g: 'a', t: 3, v: 30, m: 2 },
];
describe('cumulative column', () => {
  it('sums per partition in the chosen order, not display order', () => {
    expect(
      cumulativeColumn(rows, {
        fn: 'sum',
        field: 'v',
        partitionBy: 'g',
        orderBy: 't',
      }),
    ).toEqual([30, 10, 5, 60]);
  });
  it('resets on a change', () => {
    expect(
      cumulativeColumn(rows, {
        fn: 'sum',
        field: 'v',
        partitionBy: 'g',
        orderBy: 't',
        resetOn: 'm',
      }),
    ).toEqual([30, 10, 5, 30]);
  });
  it('supports count and max', () => {
    expect(
      cumulativeColumn(rows, { fn: 'count', field: 'v', orderBy: 't' })[3],
    ).toBe(4);
    expect(
      cumulativeColumn(rows, { fn: 'max', field: 'v', orderBy: 't' })[3],
    ).toBe(30);
  });
});
