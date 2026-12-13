import { describe, expect, it } from 'vitest';
import { gridSortPivotColumns } from './pivot-column-sort.js';

const cols = [
  { key: 'a', total: false, grandTotals: { sales: 5 } },
  { key: 'b', total: false, grandTotals: { sales: -9 } },
  { key: 'Total', total: true, grandTotals: { sales: -4 } },
  { key: 'c', total: false, grandTotals: { sales: 7 } },
];
describe('pivot column sort', () => {
  it('orders by grand total, totals keep position', () =>
    expect(
      gridSortPivotColumns(cols, { by: 'sales', direction: 'desc' }).map(
        (c) => c.key,
      ),
    ).toEqual(['c', 'a', 'Total', 'b']));
  it('absolute orders by magnitude', () =>
    expect(
      gridSortPivotColumns(cols, {
        by: 'sales',
        direction: 'desc',
        absolute: true,
      }).map((c) => c.key),
    ).toEqual(['b', 'c', 'Total', 'a']));
});
