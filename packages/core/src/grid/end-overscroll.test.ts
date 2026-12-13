import { describe, expect, it } from 'vitest';
import { gridEndTarget, gridScrollExtent } from './end-overscroll.js';

describe('end overscroll', () => {
  it('adds the configured gap after the last item', () => {
    const e = gridScrollExtent(
      { width: 1000, height: 3000 },
      { width: 500, height: 400 },
      { overscrollEndY: 120 },
    );
    expect(e.maxY).toBe(3120 - 400);
    expect(e.maxX).toBe(500);
  });
  it('defaults to no gap', () => {
    expect(
      gridScrollExtent(
        { width: 100, height: 100 },
        { width: 50, height: 50 },
        {},
      ).maxY,
    ).toBe(50);
  });
  it('End focuses the last real cell', () => {
    expect(gridEndTarget(500, 8)).toEqual({ row: 499, col: 7 });
  });
});
