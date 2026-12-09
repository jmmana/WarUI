import { describe, expect, it } from 'vitest';
import { cellsToClear, fillSeries } from './fill-series.js';

describe('fill series', () => {
  it('continues numbers with the seed step', () => {
    expect(fillSeries([1], 3)).toEqual([2, 3, 4]);
    expect(fillSeries([2, 4], 3)).toEqual([6, 8, 10]);
    expect(fillSeries([0.1, 0.2], 2)).toEqual([0.3, 0.4]);
    expect(fillSeries([5, 4], 2, 'series', true)).toEqual([6, 7]);
  });
  it('counts text with numbers and keeps padding', () => {
    expect(fillSeries(['Item 1'], 2)).toEqual(['Item 2', 'Item 3']);
    expect(fillSeries(['A-009'], 2)).toEqual(['A-010', 'A-011']);
    expect(fillSeries(['Item 3'], 2, 'series', true)).toEqual([
      'Item 2',
      'Item 1',
    ]);
  });
  it('cycles months and weekdays', () => {
    expect(fillSeries(['Nov'], 3)).toEqual(['Dec', 'Jan', 'Feb']);
    expect(fillSeries(['mon'], 2, 'series', true)).toEqual(['Sun', 'Sat']);
  });
  it('copies in copy mode and for plain text', () => {
    expect(fillSeries([1, 2], 5, 'copy')).toEqual([1, 2, 1, 2, 1]);
    expect(fillSeries(['a', 'b'], 3)).toEqual(['a', 'b', 'a']);
    expect(fillSeries([], 3)).toEqual([]);
    expect(fillSeries([1], 0)).toEqual([]);
  });
  it('reports cells to clear when dragging back', () => {
    expect(cellsToClear(5, 3)).toEqual([3, 4]);
    expect(cellsToClear(5, 5)).toEqual([]);
    expect(cellsToClear(3, 0)).toEqual([0, 1, 2]);
  });
});
