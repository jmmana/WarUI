import { describe, expect, it } from 'vitest';
import {
  gridBenchPercentile,
  summarizeGridBenchSamples,
} from './bench-percentiles.js';

const v = [15, 20, 35, 40, 50];
describe('percentiles', () => {
  it('matches reference vectors', () => {
    expect(gridBenchPercentile(v, 50)).toBe(35);
    expect(gridBenchPercentile(v, 40)).toBe(20);
    expect(gridBenchPercentile(v, 50, 'linear')).toBe(35);
    expect(gridBenchPercentile(v, 25, 'linear')).toBe(20);
  });
  it('excludes warm-up and flags low confidence', () => {
    const s = summarizeGridBenchSamples([1000, 1, 2, 3], 1);
    expect(s.count).toBe(3);
    expect(s.p95).toBe(3);
    expect(s.lowConfidenceP95).toBe(true);
    expect(
      summarizeGridBenchSamples(Array.from({ length: 25 }, (_, i) => i))
        .lowConfidenceP95,
    ).toBe(false);
  });
});
