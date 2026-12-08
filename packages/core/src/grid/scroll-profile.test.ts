import { describe, expect, it } from 'vitest';
import {
  buildFrameHistogram,
  computeScrollPosition,
  createScrollProfiler,
  type ScrollProfilerOptions,
} from './scroll-profile.js';

function harness(extra: Partial<ScrollProfilerOptions> = {}) {
  let time = 0;
  const queue: (() => void)[] = [];
  const positions: { top: number; left: number }[] = [];
  const profiler = createScrollProfiler({
    driver: {
      maxTop: 1000,
      maxLeft: 500,
      setScroll: (top, left) => positions.push({ top, left }),
    },
    now: () => time,
    requestFrame: (cb) => queue.push(cb),
    cancelFrame: () => undefined,
    isHidden: () => false,
    longTaskObserver: null,
    durationMs: 1000,
    ...extra,
  });
  const pump = async (step = 16, hook?: () => void) => {
    const p = profiler.run();
    let finished = false;
    void p.then(() => (finished = true));
    for (let i = 0; i < 5000; i++) {
      await Promise.resolve();
      const cb = queue.shift();
      if (cb) {
        time += step;
        hook?.();
        cb();
      } else if (finished) break;
    }
    return p;
  };
  return { profiler, pump, positions, setTime: (t: number) => (time = t) };
}

describe('scroll script', () => {
  const base = { pixelsPerSecond: 100, maxTop: 150, maxLeft: 80 };
  it('is deterministic and reverses at the end', () => {
    const at = (ms: number) =>
      computeScrollPosition({ ...base, pattern: 'vertical', elapsedMs: ms });
    expect(at(1000).top).toBe(100);
    expect(at(2000).top).toBe(100);
    expect(at(1500).top).toBe(150);
    expect(at(1000)).toEqual(at(1000));
  });
  it('horizontal and diagonal move the right axes', () => {
    const h = computeScrollPosition({
      ...base,
      pattern: 'horizontal',
      elapsedMs: 500,
    });
    expect(h).toEqual({ top: 0, left: 50 });
    const d = computeScrollPosition({
      ...base,
      pattern: 'diagonal',
      elapsedMs: 500,
    });
    expect(d).toEqual({ top: 50, left: 50 });
  });
  it('jump stays in bounds', () => {
    for (let ms = 0; ms < 5000; ms += 250) {
      const p = computeScrollPosition({
        ...base,
        pattern: 'jump',
        elapsedMs: ms,
      });
      expect(p.top).toBeGreaterThanOrEqual(0);
      expect(p.top).toBeLessThanOrEqual(150);
    }
  });
});

describe('histogram', () => {
  it('bins sum to the total frames', () => {
    const frames = [1, 5, 16, 17, 33, 40, 200, 1000, 0];
    const bins = buildFrameHistogram(frames, 16.7);
    expect(bins.reduce((a, b) => a + b.count, 0)).toBe(frames.length);
  });
});

describe('profiler', () => {
  it('reports p50, p95, over-budget and refresh rate', async () => {
    const h = harness();
    const r = await h.pump(16);
    expect(r.status).toBe('complete');
    expect(r.valid).toBe(true);
    expect(r.p50).toBe(16);
    expect(r.p95).toBe(16);
    expect(r.percentOverBudget).toBe(0);
    expect(r.refreshRateHz).toBe(63);
    expect(r.refreshMismatch).toBe(false);
    expect(r.scripted).toBe(true);
    expect(r.histogram.reduce((a, b) => a + b.count, 0)).toBe(r.frameCount);
  });
  it('counts frames over budget and flags a refresh mismatch', async () => {
    const h = harness({ frameBudgetMs: 1000 / 120 });
    const r = await h.pump(16);
    expect(r.percentOverBudget).toBe(100);
    expect(r.refreshMismatch).toBe(true);
  });
  it('marks long tasks unavailable without an observer', async () => {
    const r = await harness().pump();
    expect(r.longTaskAvailable).toBe(false);
    expect(r.longTaskCount).toBeNull();
  });
  it('counts only long tasks over 50 ms', async () => {
    let cb: (d: number) => void = () => undefined;
    const h = harness({
      longTaskObserver: {
        start: (c) => (cb = c),
        stop: () => undefined,
      },
    });
    const r = await h.pump(16, () => undefined);
    cb(60);
    expect(r.longTaskAvailable).toBe(true);
    expect(r.longTaskCount).toBe(0);
  });
  it('collects long tasks during the run', async () => {
    let cb: (d: number) => void = () => undefined;
    let n = 0;
    const h = harness({
      longTaskObserver: { start: (c) => (cb = c), stop: () => undefined },
    });
    const r = await h.pump(16, () => {
      if (n++ === 3) {
        cb(80);
        cb(10);
      }
    });
    expect(r.longTaskSamples).toEqual([80]);
  });
  it('marks a run in a background tab invalid', async () => {
    let hiddenNow = false;
    let n = 0;
    const h = harness({ isHidden: () => hiddenNow });
    const r = await h.pump(16, () => {
      if (n++ === 5) hiddenNow = true;
    });
    expect(r.valid).toBe(false);
    expect(r.invalidReason).toBe('hidden-tab');
  });
  it('cancels under reduced motion without confirmation', async () => {
    const h = harness({ prefersReducedMotion: () => true });
    const r = await h.pump();
    expect(r.status).toBe('cancelled');
    expect(h.positions).toHaveLength(0);
  });
  it('runs under reduced motion after confirmation', async () => {
    const h = harness({
      prefersReducedMotion: () => true,
      confirmReducedMotion: () => Promise.resolve(true),
    });
    const r = await h.pump();
    expect(r.status).toBe('complete');
    expect(h.positions.length).toBeGreaterThan(0);
  });
  it('stops early and keeps samples', async () => {
    const h = harness({ durationMs: 100000 });
    let n = 0;
    const r = await h.pump(16, () => {
      if (n++ === 10) h.profiler.stop();
    });
    expect(r.status).toBe('stopped');
    expect(r.frameCount).toBeGreaterThan(0);
  });
  it('reverses when the end is reached before the duration elapses', async () => {
    const h = harness({
      speedRowsPerSecond: 1000,
      durationMs: 2000,
    });
    await h.pump(100);
    const tops = h.positions.map((p) => p.top);
    expect(Math.max(...tops)).toBeLessThanOrEqual(1000);
    expect(tops.some((t, i) => i > 0 && t < (tops[i - 1] as number))).toBe(
      true,
    );
  });
});
