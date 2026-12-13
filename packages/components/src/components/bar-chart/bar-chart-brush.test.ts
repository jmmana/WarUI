import { describe, expect, it } from 'vitest';
import { brushRect, brushed, dragLength } from './bar-chart-brush.js';

const plot = { x: 40, y: 10, width: 300, height: 200 };
const bars = [0, 1, 2].map((i) => ({
  x: 50 + i * 100,
  y: 100,
  width: 60,
  height: 100,
  category: i,
}));

describe('brush geometry', () => {
  it('limits the rectangle to the plot and to the mode', () => {
    expect(brushRect({ x: 0, y: 0 }, { x: 500, y: 500 }, plot, 'xy')).toEqual({
      x0: 40,
      y0: 10,
      x1: 340,
      y1: 210,
    });
    expect(brushRect({ x: 200, y: 50 }, { x: 100, y: 90 }, plot, 'x')).toEqual({
      x0: 100,
      x1: 200,
      y0: 10,
      y1: 210,
    });
    expect(brushRect({ x: 200, y: 50 }, { x: 100, y: 90 }, plot, 'y')).toEqual({
      x0: 40,
      x1: 340,
      y0: 50,
      y1: 90,
    });
  });
  it('measures the drag along the brush axis', () => {
    expect(dragLength({ x: 0, y: 0 }, { x: 3, y: 40 }, 'x')).toBe(3);
    expect(dragLength({ x: 0, y: 0 }, { x: 3, y: 40 }, 'y')).toBe(40);
    expect(dragLength({ x: 0, y: 0 }, { x: 3, y: 4 }, 'xy')).toBe(5);
  });
  it('finds the bars it touches and the category range', () => {
    const out = brushed(
      bars,
      brushRect({ x: 100, y: 0 }, { x: 160, y: 0 }, plot, 'x'),
    );
    expect(out.shapes.map((s) => s.category)).toEqual([0, 1]);
    expect(out.range.categories).toEqual([0, 1]);
    expect(
      brushed(bars, { x0: 0, x1: 5, y0: 0, y1: 5 }).range.categories,
    ).toBeUndefined();
    expect(
      brushed(bars, brushRect({ x: 40, y: 10 }, { x: 340, y: 120 }, plot, 'xy'))
        .shapes,
    ).toHaveLength(3);
    expect(
      brushed(bars, brushRect({ x: 40, y: 10 }, { x: 340, y: 50 }, plot, 'xy'))
        .shapes,
    ).toHaveLength(0);
  });
});
