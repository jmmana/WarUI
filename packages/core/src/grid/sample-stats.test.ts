import { describe, expect, it } from 'vitest';
import { collectSamples, percentile, summarize } from './sample-stats.js';

const v = [50, 15, 40, 20, 35];

describe('sample stats', () => {
  it('nearest-rank matches the reference vector', () => {
    const s = summarize(v);
    expect(s.p50).toBe(35);
    expect(s.p95).toBe(50);
    expect(s.min).toBe(15);
    expect(s.max).toBe(50);
    expect(s.mean).toBe(32);
    expect(s.count).toBe(5);
  });

  it('linear interpolation matches the reference vector', () => {
    const s = summarize(v, { percentileMethod: 'linear' });
    expect(s.p50).toBe(35);
    expect(s.p95).toBeCloseTo(48);
  });

  it('switching method needs no new samples', () => {
    const a = summarize(v, { percentileMethod: 'nearest-rank' });
    const b = summarize(v, { percentileMethod: 'linear' });
    expect(a.p95).not.toBe(b.p95);
  });

  it('standard deviation uses n - 1', () => {
    expect(summarize([1, 3]).stdDev).toBeCloseTo(Math.SQRT2);
  });

  it('handles one sample and identical samples', () => {
    const one = summarize([7]);
    expect([one.p50, one.p95, one.stdDev]).toEqual([7, 7, 0]);
    const same = summarize([4, 4, 4, 4]);
    expect([same.p50, same.p95, same.stdDev]).toEqual([4, 4, 0]);
  });

  it('excludes warm-up and error samples', () => {
    const s = summarize([
      { durationMs: 1000, warmup: true },
      { durationMs: 5 },
      { durationMs: 9999, status: 'error' },
      { durationMs: 7 },
    ]);
    expect(s.count).toBe(2);
    expect(s.errorCount).toBe(1);
    expect(s.warmupExcluded).toBe(1);
    expect(s.max).toBe(7);
  });

  it('flags low confidence below 20 samples', () => {
    expect(summarize(Array(19).fill(1)).p95LowConfidence).toBe(true);
    expect(summarize(Array(20).fill(1)).p95LowConfidence).toBe(false);
  });

  it('returns empty statistics for no samples', () => {
    const s = summarize([]);
    expect(s.count).toBe(0);
    expect(s.p95).toBeUndefined();
    expect(percentile([], 50)).toBeUndefined();
  });

  it('rejects an unknown method', () => {
    expect(() => summarize([1], { percentileMethod: 'x' as never })).toThrow(
      'percentileMethod',
    );
  });

  it('collectSamples flags warm-up samples and validates counts', () => {
    let t = 0;
    let calls = 0;
    const out = collectSamples(() => void calls++, {
      warmupIterations: 2,
      measuredIterations: 3,
      now: () => (t += 1),
    });
    expect(calls).toBe(5);
    expect(out.filter((s) => s.warmup)).toHaveLength(2);
    expect(summarize(out).count).toBe(3);
    expect(() =>
      collectSamples(() => undefined, { warmupIterations: 21 }),
    ).toThrow();
    expect(() =>
      collectSamples(() => undefined, { measuredIterations: 0 }),
    ).toThrow();
  });

  it('records error iterations', () => {
    const out = collectSamples(
      () => {
        throw new Error('x');
      },
      { measuredIterations: 2 },
    );
    expect(summarize(out).errorCount).toBe(2);
  });
});
