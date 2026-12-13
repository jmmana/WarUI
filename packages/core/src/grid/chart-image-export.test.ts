import { describe, expect, it } from 'vitest';
import {
  gridChartExportSize,
  gridExportChartSvg,
} from './chart-image-export.js';

const model = {
  version: 1 as const,
  type: 'bar',
  categories: ['a', 'b'],
  series: [{ name: 's', values: [1, 2] }],
  axisTitles: {},
};
describe('chart image export', () => {
  it('applies size and background', () => {
    const svg = gridExportChartSvg(model, {
      format: 'svg',
      width: 200,
      height: 100,
      background: 'var(--war-color-surface)',
    });
    expect(gridChartExportSize(svg)).toEqual({ width: 200, height: 100 });
    expect(svg).toContain('var(--war-color-surface)');
  });
  it('one bar per point', () =>
    expect(
      gridExportChartSvg(model, { format: 'svg' }).match(/<rect x/g),
    ).toHaveLength(2));
});
