import { describe, expect, it } from 'vitest';
import {
  GridPivotChartLink,
  gridPivotChartModel,
} from './pivot-linked-charts.js';

const rows = [
  { path: ['N'], value: 30 },
  { path: ['N', 'a'], value: 10 },
  { path: ['N', 'b'], value: 20 },
  { path: ['S'], value: 5, collapsed: true },
  { path: [], value: 35, total: true },
];
describe('linked pivot charts', () => {
  it('model matches level and totals', () => {
    expect(gridPivotChartModel(rows, { levels: 2 }).categories).toEqual([
      'N / a',
      'N / b',
      'S',
    ]);
    expect(
      gridPivotChartModel(rows, { levels: 1, includeTotals: true }).categories,
    ).toEqual(['N', 'S', 'Total']);
  });
  it('debounces and unlinks', () => {
    const l = new GridPivotChartLink(rows, { levels: 1 });
    l.onRecompute([{ path: ['N'], value: 1 }]);
    l.onRecompute([{ path: ['N'], value: 2 }]);
    l.flush();
    expect(l.updates).toBe(1);
    expect(l.model.series[0]?.values).toEqual([2]);
    l.unlinkChart();
    l.onRecompute([{ path: ['N'], value: 9 }]);
    l.flush();
    expect(l.updates).toBe(1);
  });
});
