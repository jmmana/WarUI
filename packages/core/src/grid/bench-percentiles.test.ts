import { describe, expect, it } from 'vitest';
import { percentile, summarize } from './bench-percentiles.js';

const v = [15, 20, 35, 40, 50];
describe('percentiles', () => {
  it('matches reference vectors', () => {
    expect(percentile(v, 50)).toBe(35);
    expect(percentile(v, 40)).toBe(20);
    expect(percentile(v, 50, 'linear')).toBe(35);
    expect(percentile(v, 25, 'linear')).toBe(20);
  });
  it('excludes warm-up and flags low confidence', () => {
    const s = summarize([1000, 1, 2, 3], 1);
    expect(s.count).toBe(3);
    expect(s.p95).toBe(3);
    expect(s.lowConfidenceP95).toBe(true);
    expect(
      summarize(Array.from({ length: 25 }, (_, i) => i)).lowConfidenceP95,
    ).toBe(false);
  });
});
