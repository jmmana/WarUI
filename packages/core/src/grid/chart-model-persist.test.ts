import { describe, expect, it } from 'vitest';
import {
  gridGetChartModels,
  gridRestoreCharts,
} from './chart-model-persist.js';

const chart = {
  id: 'c1',
  model: {
    version: 1 as const,
    type: 'bar',
    categories: ['a'],
    series: [{ name: 's', values: [1] }],
    axisTitles: {},
  },
  columns: ['region', 'sales'],
};
describe('chart model persist', () => {
  it('round trips', () =>
    expect(
      gridRestoreCharts(gridGetChartModels([chart]), ['region', 'sales'])
        .charts,
    ).toEqual([chart]));
  it('missing columns warn', () => {
    const r = gridRestoreCharts(gridGetChartModels([chart]), ['region']);
    expect(r.warnings).toEqual(['Chart c1: missing columns sales']);
    expect(r.charts[0]?.columns).toEqual(['region']);
  });
});
