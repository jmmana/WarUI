import { describe, expect, it } from 'vitest';
import {
  gridCombineRanges,
  gridCreateRangeChart,
  gridInferCategoryColumn,
} from './range-charts.js';

const sel = {
  columns: ['name', 'q1', 'q2'],
  rows: [
    { name: 'A', q1: 1, q2: 2 },
    { name: 'B', q1: 3, q2: 4 },
  ],
};
describe('range charts', () => {
  it('infers first non-numeric category', () =>
    expect(gridInferCategoryColumn(sel)).toBe('name'));
  it('series names from headers', () => {
    const r = gridCreateRangeChart(sel, {
      type: 'bar',
      headers: { q1: 'Quarter 1' },
    });
    expect(r.model?.series.map((s) => s.name)).toEqual(['Quarter 1', 'q2']);
    expect(r.model?.categories).toEqual(['A', 'B']);
  });
  it('pie keeps first series with notice', () => {
    const r = gridCreateRangeChart(sel, { type: 'pie' });
    expect(r.model?.series).toHaveLength(1);
    expect(r.notice).toContain('first series');
  });
  it('combines compatible ranges only', () => {
    const merged = gridCombineRanges([sel, sel]);
    expect('rows' in merged ? merged.rows.length : 0).toBe(4);
    expect(
      gridCombineRanges([sel, { columns: ['x'], rows: [] }]),
    ).toHaveProperty('error');
  });
});
