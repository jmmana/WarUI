import { describe, expect, it } from 'vitest';
import { gridPivotWithTotals } from './pivot-totals.js';

const rows = [
  { r: 'N', city: 'a', v: 10 },
  { r: 'N', city: 'b', v: 20 },
  { r: 'S', city: 'c', v: 5 },
];
const val = { field: 'v', aggFunc: 'sum' };
describe('pivot totals', () => {
  it('subtotals only for non-leaf and grand total equals full set', () => {
    const t = gridPivotWithTotals(rows, ['r', 'city'], val);
    expect(t.map((x) => x.rowType)).toEqual([
      'data',
      'data',
      'subtotal',
      'data',
      'subtotal',
      'total',
    ]);
    expect(t.at(-1)?.value).toBe(35);
  });
  it('position moves without changing values', () => {
    const top = gridPivotWithTotals(rows, ['r', 'city'], val, {
      position: 'top',
    });
    expect(top[0]?.rowType).toBe('total');
    expect(top[0]?.value).toBe(35);
    expect(top[1]?.rowType).toBe('subtotal');
  });
  it('respects filters', () =>
    expect(
      gridPivotWithTotals(
        rows.filter((r) => r.r === 'N'),
        ['r', 'city'],
        val,
      ).at(-1)?.value,
    ).toBe(30));
});
