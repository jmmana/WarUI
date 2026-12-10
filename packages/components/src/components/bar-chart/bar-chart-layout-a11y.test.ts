import { describe, expect, it } from 'vitest';
import {
  buildDataTable,
  describeLayout,
  navigate,
} from './bar-chart-layout-a11y.js';

const input = {
  layout: 'stacked',
  categories: ['Q1', 'Q2'],
  series: [
    { label: 'A', stack: 's1' },
    { label: 'B', stack: 's1' },
    { label: 'C', stack: 's2' },
  ],
  cells: [
    { category: 0, series: 0, value: 1 },
    { category: 0, series: 1, value: 3 },
    { category: 1, series: 2, value: 4 },
  ],
};
describe('layout a11y', () => {
  it('describes the layout', () => {
    expect(describeLayout(input)).toBe(
      'stacked bar chart, 2 stack groups, 2 categories',
    );
  });
  it('totals, shares and running totals', () => {
    expect(buildDataTable(input).rows[0]).toEqual(['Q1', 1, 3, 0, 4]);
    expect(
      buildDataTable({ ...input, layout: 'percent' }).rows[0]!.at(-1),
    ).toBe('25% / 75% / 0%');
    expect(
      buildDataTable({ ...input, layout: 'waterfall' }).rows[1]!.at(-1),
    ).toBe(8);
  });
  it('jumps with Home and End', () => {
    expect(navigate('End', 0, 5)).toBe(4);
    expect(navigate('Home', 3, 5)).toBe(0);
    expect(navigate('x', 3, 5)).toBeUndefined();
  });
});
