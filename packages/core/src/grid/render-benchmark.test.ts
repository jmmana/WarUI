import { describe, expect, it } from 'vitest';
import {
  GRID_BENCH_HARNESS_VERSION,
  gridBenchRegression,
  gridRunRenderBenchmark,
  gridSeededRandom,
} from './render-benchmark.js';

const env = { userAgent: 'test', cores: 4 };
describe('render benchmark', () => {
  it('is deterministic per seed', () => {
    const s = { id: 'scroll-100k', seed: 7, rows: 1000, columns: 10 };
    expect(gridRunRenderBenchmark(s, env).checksum).toBe(
      gridRunRenderBenchmark(s, env).checksum,
    );
    expect(gridRunRenderBenchmark({ ...s, seed: 8 }, env).checksum).not.toBe(
      gridRunRenderBenchmark(s, env).checksum,
    );
  });
  it('includes environment and version', () => {
    const r = gridRunRenderBenchmark(
      { id: 'x', seed: 1, rows: 1, columns: 1 },
      env,
    );
    expect(r.harnessVersion).toBe(GRID_BENCH_HARNESS_VERSION);
    expect(r.environment.cores).toBe(4);
  });
  it('compares against a baseline', () => {
    expect(gridBenchRegression(100, 120, 10)).toEqual({
      regressed: true,
      deltaPct: 20,
    });
    expect(gridBenchRegression(100, 105, 10).regressed).toBe(false);
  });
  it('prng is in range', () => {
    const r = gridSeededRandom(3);
    for (let i = 0; i < 100; i++) expect(r()).toBeLessThan(1);
  });
});
