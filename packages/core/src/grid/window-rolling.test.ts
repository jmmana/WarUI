import { describe, expect, it } from 'vitest';
import { affectedWindowRows, rollingWindow } from './window-rolling.js';

const rows = [
  { g: 'a', t: 1, v: 10 },
  { g: 'a', t: 2, v: 20 },
  { g: 'b', t: 1, v: 5 },
  { g: 'a', t: 3, v: 30 },
];
describe('rolling window', () => {
  it('matches reference sums with partitions', () => {
    expect(
      rollingWindow(rows, {
        fn: 'sum',
        field: 'v',
        window: 2,
        partitionBy: 'g',
        orderBy: 't',
      }),
    ).toEqual([10, 30, 5, 50]);
  });
  it('averages without partitions', () => {
    expect(rollingWindow(rows, { fn: 'avg', field: 'v', window: 2 })).toEqual([
      10, 15, 12.5, 17.5,
    ]);
  });
  it('limits recomputation to affected rows', () => {
    expect(affectedWindowRows(1, 3, 10)).toEqual([1, 2, 3]);
    expect(affectedWindowRows(8, 3, 10)).toEqual([8, 9]);
  });
});
