import { describe, expect, it } from 'vitest';
import {
  gridMissingTextAlternatives,
  gridPivotSummaryText,
  gridVizTextAlternatives,
} from './pivot-a11y-summary.js';

const input = {
  rowCount: 3,
  columnCount: 4,
  rowFields: ['region'],
  valueLabel: 'Sales',
  grandTotal: 120,
  top: { label: 'North', value: 70 },
};
describe('pivot a11y summary', () => {
  it('describes the pivot', () =>
    expect(gridPivotSummaryText(input)).toBe(
      'Pivot with 3 rows grouped by region and 4 columns. Sales total is 120. Highest: North with 70.',
    ));
  it('localizable', () =>
    expect(
      gridPivotSummaryText(input, {
        summary:
          '{rows} filas por {fields}, {columns} columnas. {value}: {total}.',
      }),
    ).toBe('3 filas por region, 4 columnas. Sales: 120.'));
  it('alternatives for every type', () => {
    expect(gridMissingTextAlternatives(['bar', 'line', 'pie'])).toEqual([]);
    expect(gridMissingTextAlternatives(['radar'])).toEqual(['radar']);
    expect(
      gridVizTextAlternatives.line?.([{ name: 'S', values: [1, 5] }]),
    ).toBe('S trends from 1 to 5');
  });
});
