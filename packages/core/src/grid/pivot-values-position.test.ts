import { describe, expect, it } from 'vitest';
import {
  gridMeasureRowLabels,
  gridMeasuresOnRows,
  gridValuesPositionState,
} from './pivot-values-position.js';

const rows = [
  { g: 'N', s: 10, c: 4 },
  { g: 'N', s: 5, c: 1 },
  { g: 'S', s: 7, c: 2 },
];
const measures = [
  { field: 's', label: 'Sales' },
  { field: 'c', label: 'Cost' },
];
describe('measures on rows', () => {
  it('one row per measure per group, totals correct', () => {
    const r = gridMeasuresOnRows(rows, 'g', measures);
    expect(r.map((x) => `${x.group}:${x.measure}=${x.value}`)).toEqual([
      'N:Sales=15',
      'N:Cost=5',
      'S:Sales=7',
      'S:Cost=2',
      'Total:Sales=22',
      'Total:Cost=7',
    ]);
  });
  it('labels and state', () => {
    expect(
      gridMeasureRowLabels(gridMeasuresOnRows(rows, 'g', measures))[0],
    ).toBe('N - Sales');
    expect(gridValuesPositionState('rows', 1)).toContain('"rows"');
  });
});
