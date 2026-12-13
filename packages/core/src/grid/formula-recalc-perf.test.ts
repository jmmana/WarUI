import { describe, expect, it } from 'vitest';
import { formulaTemplateKey, recalcInChunks } from './formula-recalc-perf.js';

describe('recalc performance helpers', () => {
  it('shares templates across relative formulas', () => {
    expect(formulaTemplateKey('=A1*2', 1, 2)).toBe(
      formulaTemplateKey('=A2*2', 2, 2),
    );
    expect(formulaTemplateKey('=A1*2', 1, 2)).not.toBe(
      formulaTemplateKey('=B1*2', 1, 2),
    );
  });
  it('processes in chunks with progress', async () => {
    const progress: number[] = [];
    let n = 0;
    const r = await recalcInChunks(Array.from({ length: 10 }), () => n++, {
      chunkSize: 4,
      yieldFn: () => Promise.resolve(),
      onProgress: (d) => progress.push(d),
    });
    expect(r).toEqual({ done: 10, cancelled: false });
    expect(progress).toEqual([4, 8, 10]);
    expect(n).toBe(10);
  });
  it('cancels consistently', async () => {
    let calls = 0;
    const r = await recalcInChunks([1, 2, 3, 4], () => undefined, {
      chunkSize: 2,
      yieldFn: () => Promise.resolve(),
      cancelled: () => calls++ >= 1,
    });
    expect(r).toEqual({ done: 2, cancelled: true });
  });
});
