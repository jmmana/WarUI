import { describe, expect, it } from 'vitest';
import {
  gridCrosshair,
  gridNavigatorZoom,
  gridRestoreAnnotated,
  gridSerializeAnnotated,
} from './chart-analysis-tools.js';

const model = {
  version: 1 as const,
  type: 'line',
  categories: ['a', 'b', 'c', 'd'],
  series: [{ name: 's', values: [1, 2, 3, 4] }],
  axisTitles: {},
};
describe('chart analysis tools', () => {
  it('annotations round trip', () => {
    const c = { model, annotations: [{ id: '1', index: 2, text: 'peak' }] };
    expect(gridRestoreAnnotated(gridSerializeAnnotated(c))).toEqual(c);
  });
  it('crosshair nearest point', () =>
    expect(gridCrosshair(model, 0.7)).toEqual({
      index: 2,
      category: 'c',
      values: { s: 3 },
    }));
  it('navigator zooms and returns', () => {
    const z = gridNavigatorZoom(model, { from: 1, to: 2 });
    expect(z.categories).toEqual(['b', 'c']);
    expect(gridNavigatorZoom(z, null)).toBe(z);
    expect(gridNavigatorZoom(model, null)).toBe(model);
  });
});
