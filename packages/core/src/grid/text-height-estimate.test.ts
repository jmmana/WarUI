import { describe, expect, it } from 'vitest';
import {
  GridTextEstimator,
  gridEstimateTextHeight,
} from './text-height-estimate.js';

const o = { avgCharPx: 10, lineHeight: 20, padding: 8, fontSignature: 'a' };
describe('text height estimate', () => {
  it('single and multi line heights are exact for the fixture', () => {
    expect(gridEstimateTextHeight('short', 200, o)).toBe(28);
    expect(gridEstimateTextHeight('x'.repeat(45), 200, o)).toBe(3 * 20 + 8);
    expect(gridEstimateTextHeight('a\nb', 200, o)).toBe(48);
  });
  it('a new font invalidates cached estimates', () => {
    const e = new GridTextEstimator(o);
    expect(e.estimate('r', 'x'.repeat(40), 200)).toBe(48);
    e.onFontLoaded('b', 20);
    expect(e.estimate('r', 'x'.repeat(40), 200)).toBe(88);
  });
  it('custom renderers fall back to measurement', () => {
    expect(
      new GridTextEstimator(o).estimate('r', 'x', 100, true),
    ).toBeUndefined();
  });
  it('tolerance check', () => {
    expect(new GridTextEstimator(o, 0.1).withinTolerance(105, 100)).toBe(true);
    expect(new GridTextEstimator(o, 0.1).withinTolerance(130, 100)).toBe(false);
  });
});
