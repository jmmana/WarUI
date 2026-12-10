import { describe, expect, it } from 'vitest';
import { sparklinePath, sparklineSummary } from './sparkline-path.js';

describe('sparkline path', () => {
  it('draws a line scaled to the box', () => {
    expect(sparklinePath([0, 10], { width: 100, height: 20, padding: 0 })).toBe(
      'M0 20L100 0',
    );
    expect(
      sparklinePath([5, 5, 5], { width: 100, height: 20, padding: 0 }),
    ).toBe('M0 10L50 10L100 10');
  });
  it('breaks the line at gaps and draws single points', () => {
    const p = sparklinePath([1, null, 3, 4], {
      width: 30,
      height: 10,
      padding: 0,
    });
    expect(p.startsWith('M0 10h0.01')).toBe(true);
    expect(p).toContain('M20 3.33L30 0');
  });
  it('closes areas and handles empty input', () => {
    expect(
      sparklinePath([0, 1], {
        width: 10,
        height: 10,
        padding: 0,
        type: 'area',
      }).endsWith('Z'),
    ).toBe(true);
    expect(sparklinePath([])).toBe('');
    expect(sparklinePath([null, Number.NaN])).toBe('');
    expect(sparklinePath([4], { width: 10, height: 10 })).toBe('M5 5h0.01');
  });
  it('summarizes for screen readers', () => {
    expect(sparklineSummary([1, 5, 3])).toBe(
      '3 points, rising, from 1 to 3, minimum 1, maximum 5',
    );
    expect(sparklineSummary([])).toBe('No data');
    expect(sparklineSummary([3, 1])).toContain('falling');
  });
});
