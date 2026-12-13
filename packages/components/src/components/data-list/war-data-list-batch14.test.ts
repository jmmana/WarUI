/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment */
import { describe, expect, it } from 'vitest';
import {
  applyDelta,
  benchmark,
  choosePerfMode,
  coalesceOps,
  compareToBaseline,
  evaluateBudget,
  hydrationMismatch,
  hydrationSignature,
  percentile,
  rowsWithinBudget,
  runInWorker,
  shallowEqual,
  shouldDefer,
  shouldLoadImage,
  ssrWindow,
  WarDataListFrameMeter,
  WarDataListHeightCache,
  WarDataListPool,
  WarDataListScrollVelocity,
} from './perf.js';

const key = (item: { id: number }) => item.id;

describe('perf helpers', () => {
  it('evaluates budgets and percentiles', () => {
    expect(percentile([1, 2, 3, 4, 100], 95)).toBe(100);
    expect(percentile([], 50)).toBe(0);
    const result = evaluateBudget(
      { renderMs: 30, domNodes: 100, fps: 20 },
      { maxRenderMs: 16, maxDomNodes: 200, minFps: 30 },
    );
    expect(result.passed).toBe(false);
    expect(result.violations.map((v) => v.metric)).toEqual(['renderMs', 'fps']);
    expect(evaluateBudget({}, { maxRenderMs: 1 }).passed).toBe(true);
  });
  it('meters frames', () => {
    const meter = new WarDataListFrameMeter(40);
    [0, 16, 32, 48, 148].forEach((t) => meter.tick(t));
    const report = meter.report();
    expect(report.frames).toBe(4);
    expect(report.jankFrames).toBe(1);
    expect(report.fps).toBe(27);
    meter.reset();
    expect(meter.report().fps).toBe(0);
  });
  it('caches heights with an average estimate', () => {
    const cache = new WarDataListHeightCache(40);
    expect(cache.get('a')).toBe(40);
    expect(cache.set('a', 60)).toBe(true);
    expect(cache.set('a', 60.2)).toBe(false);
    expect(cache.set('b', -1)).toBe(false);
    cache.set('b', 20);
    expect(cache.get('c')).toBe(40);
    cache.invalidate('a');
    expect(cache.has('a')).toBe(false);
    cache.invalidate();
    expect(cache.size).toBe(0);
  });
  it('compares shallowly and applies coalesced deltas', () => {
    expect(shallowEqual({ a: 1 }, { a: 1 })).toBe(true);
    expect(shallowEqual({ a: 1 }, { a: 2 })).toBe(false);
    expect(shallowEqual(1, 1)).toBe(true);
    const ops = coalesceOps(
      [
        { op: 'upsert' as const, item: { id: 9, v: 1 } },
        { op: 'upsert' as const, item: { id: 9, v: 2 } },
        { op: 'upsert' as const, item: { id: 8, v: 1 } },
        { op: 'remove' as const, key: 8 },
        { op: 'remove' as const, key: 1 },
      ],
      key,
      new Set([1, 2]),
    );
    expect(ops).toEqual([
      { op: 'upsert', item: { id: 9, v: 2 } },
      { op: 'remove', key: 1 },
    ]);
    const base = [
      { id: 1, v: 0 },
      { id: 2, v: 0 },
    ];
    const result = applyDelta(
      base,
      [
        ...ops,
        { op: 'upsert', item: { id: 2, v: 5 } },
        { op: 'move', key: 2, to: 0 },
      ],
      key,
    );
    expect(result).toMatchObject({ added: 1, updated: 1, removed: 1 });
    expect(result.items.map(key)).toEqual([2, 9]);
    expect(result.items[0]).toEqual({ id: 2, v: 5 });
  });
  it('pools nodes and respects budgets', () => {
    let made = 0;
    const pool = new WarDataListPool(() => ({ n: ++made }), 1);
    const a = pool.acquire();
    const b = pool.acquire();
    pool.release(a);
    pool.release(b);
    expect(pool.available).toBe(1);
    expect(pool.acquire()).toBe(a);
    expect(pool.created).toBe(2);
    expect(rowsWithinBudget(500, 12)).toBe(41);
    expect(rowsWithinBudget(1, 12)).toBe(1);
  });
  it('tracks scroll velocity, device modes and image loading', () => {
    const v = new WarDataListScrollVelocity();
    v.sample(0, 1);
    expect(v.sample(300, 101)).toBe(3);
    expect(shouldDefer(3)).toBe(true);
    expect(shouldDefer(0.5)).toBe(false);
    expect(choosePerfMode({ saveData: true })).toBe('lite');
    expect(choosePerfMode({ deviceMemory: 4 })).toBe('balanced');
    expect(choosePerfMode({ fps: 20 })).toBe('lite');
    expect(choosePerfMode({})).toBe('full');
    expect(shouldLoadImage(900, 50, 600)).toBe(false);
    expect(shouldLoadImage(700, 50, 600)).toBe(true);
  });
  it('supports ssr windows and hydration checks', () => {
    const items = [{ id: 1 }, { id: 2 }, { id: 3 }];
    expect(ssrWindow(items, 2)).toHaveLength(2);
    const server = hydrationSignature(items, key, 2);
    expect(
      hydrationMismatch(server, hydrationSignature(items, key, 2)).mismatch,
    ).toBe(false);
    expect(hydrationMismatch(server, '1|3')).toEqual({
      mismatch: true,
      firstDifference: 1,
    });
  });
  it('benchmarks and compares with a baseline', () => {
    let tick = 0;
    const result = benchmark('x', () => undefined, {
      iterations: 5,
      warmup: 1,
      now: () => (tick += 2),
    });
    expect(result.meanMs).toBe(2);
    expect(result.p95Ms).toBe(2);
    const [row] = compareToBaseline([result], { x: 1 });
    expect(row!.regression).toBe(true);
    expect(compareToBaseline([result], {})[0]!.regression).toBe(false);
  });
  it('runs functions off-thread or falls back', async () => {
    expect(
      await runInWorker((n: number) => n * 2, 21, { useWorker: false }),
    ).toBe(42);
    expect(await runInWorker((n: number) => n + 1, 1)).toBe(2);
    const controller = new AbortController();
    controller.abort();
    await expect(
      runInWorker((n: number) => n, 1, { signal: controller.signal }),
    ).rejects.toThrow();
  });
});

describe('war-data-list performance component', () => {
  it('applies delta ops once, reports metrics and checks hydration', async () => {
    await import('./war-data-list.js');
    const list = document.createElement(
      'war-data-list',
    ) as unknown as import('./war-data-list.js').WarDataList;
    list.itemKey = 'id';
    list.textField = 'name';
    list.items = [
      { id: 1, name: 'A' },
      { id: 2, name: 'B' },
    ];
    list.perfOverlay = true;
    list.profile = true;
    document.body.append(list);
    await list.updateComplete;
    const result = list.applyOps([
      { op: 'upsert', item: { id: 3, name: 'C' } },
      { op: 'upsert', item: { id: 1, name: 'A2' } },
      { op: 'remove', key: 2 },
    ]);
    expect(result).toEqual({ added: 1, updated: 1, removed: 1 });
    await list.updateComplete;
    expect(list.items.map((i) => (i as { id: number }).id)).toEqual([1, 3]);
    expect(list.getPerfMetrics().domNodes).toBeGreaterThan(0);
    expect(list.shadowRoot!.querySelector('.perf-overlay')).not.toBeNull();
    expect(list.getHydrationSignature(2)).toBe('1|3');
    expect(list.checkHydration('1|4', 2)).toEqual({
      mismatch: true,
      firstDifference: 1,
    });
    list.perfBudget = { maxDomNodes: 1 };
    expect(list.checkPerfBudget().passed).toBe(false);
    list.performanceMode = 'lite';
    expect(list.getPerfSettings().animations).toBe(false);
    expect(await list.runOffThread((n: number) => n + 1, 1)).toBe(2);
    document.body.replaceChildren();
  });
});
