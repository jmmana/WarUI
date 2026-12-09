import { describe, expect, it } from 'vitest';
import { barLayout } from './bar-chart-layout.js';
import { waterfallConnectors, waterfallRole } from './bar-chart-waterfall.js';

const rows = [
  { v: 100 },
  { v: -30 },
  { v: 0, isSubtotal: true },
  { v: 20 },
  { v: 0, isTotal: true },
];
const layout = () =>
  barLayout({
    data: rows,
    keys: ['v'],
    stacks: [undefined],
    horizontal: false,
    width: 400,
    height: 300,
    ratio: 0.8,
    tickCount: 5,
    labelLength: () => 2,
    waterfall: (d) => waterfallRole(d, {}),
  });

describe('waterfall layout', () => {
  it('floats steps and anchors totals at the baseline', () => {
    const { shapes, scale } = layout();
    expect(shapes.map((s) => s.kind)).toEqual([
      'increase',
      'decrease',
      'subtotal',
      'increase',
      'total',
    ]);
    expect(shapes[1]!.y).toBeCloseTo(scale(100));
    expect(shapes[1]!.y + shapes[1]!.height).toBeCloseTo(scale(70));
    expect(shapes[2]!.value).toBe(70);
    expect(shapes[4]!.value).toBe(90);
  });
  it('links the end of each bar to the next', () => {
    const { shapes } = layout();
    expect(waterfallConnectors(shapes, false)).toHaveLength(4);
  });
});
