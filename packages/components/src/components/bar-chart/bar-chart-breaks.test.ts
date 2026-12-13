import { describe, expect, it } from 'vitest';
import {
  breakTicks,
  breakUnit,
  normalizeBreaks,
  suggestBreak,
} from './bar-chart-breaks.js';

describe('axis breaks', () => {
  it('sorts and merges overlapping breaks', () => {
    const out = normalizeBreaks(
      [
        { from: 50, to: 90 },
        { from: 10, to: 30 },
        { from: 20, to: 60 },
      ],
      0,
      100,
    );
    expect(out.breaks.map((b) => [b.from, b.to])).toEqual([[10, 90]]);
    expect(out.merged).toBe(true);
  });
  it('maps continuously and collapses removed ranges', () => {
    const unit = breakUnit([{ from: 100, to: 900 }], 20);
    expect(unit(100)).toBe(100);
    expect(unit(900)).toBe(120);
    expect(unit(1000)).toBe(220);
    expect(unit(500)).toBeCloseTo(110, 9);
  });
  it('compress mode is linear at the ratio', () => {
    const unit = breakUnit(
      [{ from: 100, to: 200, mode: 'compress', compressRatio: 0.5 }],
      0,
    );
    expect(unit(150) - unit(100)).toBeCloseTo(25);
    expect(unit(200) - unit(100)).toBeCloseTo(50);
  });
  it('hides ticks inside the break', () => {
    expect(breakTicks([0, 200, 400, 1000], [{ from: 100, to: 900 }])).toEqual([
      0, 1000,
    ]);
  });
  it('suggests a break only for a gap over half of the domain', () => {
    expect(suggestBreak([10, 20, 30, 1000])).toEqual({ from: 30, to: 1000 });
    expect(suggestBreak([10, 20, 30, 40])).toBeUndefined();
  });
});
