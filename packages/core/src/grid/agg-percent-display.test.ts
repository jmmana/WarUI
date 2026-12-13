import { describe, expect, it } from 'vitest';
import { gridPercentDisplay } from './agg-percent-display.js';

describe('percent display', () => {
  it('children sum to 100', () => {
    const r = gridPercentDisplay([1, 1, 1], 3, 'percentOfParent');
    expect(r.reduce((a, c) => a + c.display, 0)).toBeCloseTo(100, 5);
  });
  it('keeps raw in title', () =>
    expect(gridPercentDisplay([25], 100, 'percentOfTotal')[0]?.title).toBe(
      'Raw: 25',
    ));
  it('value mode is raw', () =>
    expect(gridPercentDisplay([5], 10, 'value')[0]?.text).toBe('5'));
});
