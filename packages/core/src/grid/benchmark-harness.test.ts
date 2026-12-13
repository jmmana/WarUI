import { describe, expect, it } from 'vitest';
import {
  isGridBenchRegression,
  runGridBenchmark,
} from './benchmark-harness.js';

describe('benchmark harness', () => {
  it('takes the median using the injected clock', () => {
    let t = 0;
    const steps = [1, 9, 3, 100, 2];
    let i = 0;
    const now = () =>
      i++ % 2 === 0 ? t : (t += steps[Math.floor(i / 2) - 1] ?? 0);
    const r = runGridBenchmark('x', () => undefined, 5, now);
    expect(r.medianMs).toBe(3);
  });
  it('detects regressions', () => {
    expect(
      isGridBenchRegression(
        { name: 'a', medianMs: 13, runs: 1 },
        { name: 'a', medianMs: 10, runs: 1 },
      ),
    ).toBe(true);
    expect(
      isGridBenchRegression(
        { name: 'a', medianMs: 11, runs: 1 },
        { name: 'a', medianMs: 10, runs: 1 },
      ),
    ).toBe(false);
  });
});
