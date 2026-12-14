import { describe, expect, it } from 'vitest';
import { GridChartWizard, gridSuggestChartType } from './chart-wizard.js';

const data = {
  categories: ['a', 'b', 'c'],
  series: [{ name: 's', values: [1, 2, 3] }],
};
describe('chart wizard', () => {
  it('suggests by shape', () => {
    expect(gridSuggestChartType(data)).toBe('pie');
    expect(gridSuggestChartType({ ...data, categoryIsDate: true })).toBe(
      'line',
    );
    expect(
      gridSuggestChartType({
        categories: ['a'],
        series: [
          { name: 'x', values: [1] },
          { name: 'y', values: [1] },
        ],
      }),
    ).toBe('bar');
  });
  it('finish equals preview; cancel leaves nothing', () => {
    const w = new GridChartWizard(data);
    const p = w.choose('bar');
    expect(w.finish()).toEqual(p);
    w.cancel();
    expect(w.created).toBeUndefined();
    expect(w.steps).toEqual([]);
  });
});
