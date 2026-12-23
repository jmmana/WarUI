import { describe, expect, it, vi } from 'vitest';
import {
  changedPreviewCells,
  cellStateKey,
  createCellRenderer,
  createDeferredMount,
  createDisabledCache,
  createFormatterPool,
  createFrameCoalescer,
  createLocaleState,
  createRangeDisposer,
  createRangeMetrics,
  createWindowLoader,
  firstOverBudget,
  hydrationTargets,
  isPureRenderer,
  monthOffset,
  prewarmRange,
  rangeBundleCost,
  rangePackChunk,
  rangeSizeBadge,
  runRangeBenchmark,
  scrollAnchorDelta,
  transitionProps,
  visibleMonthWindow,
} from './exports.js';

describe('range size and loading', () => {
  it('describes sizes against a budget', () => {
    expect(rangeSizeBadge(2048, 4096)).toBe('2.0 KB within budget');
    expect(rangeSizeBadge(5000, 4096)).toContain('over');
    const cost = rangeBundleCost({ a: 100, b: 300 }, ['a', 'b', 'c']);
    expect(cost.total).toBe(400);
    expect(cost.parts[0]).toEqual({ name: 'b', share: 0.75 });
    expect(rangeBundleCost({}, ['a']).parts[0]!.share).toBe(0);
    expect(
      firstOverBudget(
        [
          { version: '1', bytes: 10 },
          { version: '2', bytes: 99 },
        ],
        50,
      ),
    ).toBe('2');
    expect(rangePackChunk('locale', 'ES')).toBe('locale-es.js');
  });

  it('keeps the fallback locale while a pack loads or fails', async () => {
    const ok = createLocaleState('en', () => Promise.resolve());
    const pending = ok.request('es');
    expect(ok.state.loading).toBe(true);
    await pending;
    expect(ok.state).toEqual({ active: 'es', loading: false });
    const bad = createLocaleState('en', () => Promise.reject(new Error('x')));
    await bad.request('fr');
    expect(bad.state.active).toBe('en');
  });

  it('mounts content once and loads windows without stale results', async () => {
    const mount = createDeferredMount(() => ({}));
    expect(mount.mounted).toBe(false);
    expect(mount.open()).toBe(mount.open());
    expect(mount.creations).toBe(1);
    const loader = createWindowLoader((key, signal) =>
      key === 'fail'
        ? Promise.reject(new Error('x'))
        : new Promise<string>((resolve) =>
            setTimeout(
              () => resolve(signal.aborted ? 'late' : key),
              key === 'slow' ? 10 : 0,
            ),
          ),
    );
    const slow = loader.load('slow');
    const fast = loader.load('fast');
    expect(await fast).toBe('fast');
    expect(await slow).toBeUndefined();
    expect(await loader.load('fail')).toBeUndefined();
  });
});

describe('range rendering helpers', () => {
  it('skips cell renders with equal state', () => {
    expect(cellStateKey({ selected: true, today: true })).toBe('100010');
    const render = vi.fn((date: string, key: string) => `${date}:${key}`);
    const renderer = createCellRenderer(render);
    renderer.update('2026-01-01', { selected: true });
    renderer.update('2026-01-01', { selected: true });
    renderer.update('2026-01-01', {});
    expect(renderer.renders('2026-01-01')).toBe(2);
    expect(renderer.total()).toBe(2);
    renderer.reset();
    expect(renderer.total()).toBe(0);
    const always = createCellRenderer(render, false);
    always.update('d', {});
    always.update('d', {});
    expect(always.renders('d')).toBe(2);
    expect(isPureRenderer(() => 'x')).toBe(true);
    expect(isPureRenderer(() => String(Math.random()))).toBe(false);
  });

  it('lists the preview cells that changed', () => {
    const dates = ['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04'];
    expect(
      changedPreviewCells(dates, '2026-01-01', '2026-01-02', '2026-01-04'),
    ).toEqual(['2026-01-03', '2026-01-04']);
    expect(
      changedPreviewCells(dates, '2026-01-01', undefined, undefined),
    ).toEqual([]);
  });

  it('coalesces events into one call per frame', () => {
    const calls: number[] = [];
    let flush: (() => void) | undefined;
    const send = createFrameCoalescer<number>(
      (value) => calls.push(value),
      (callback) => (flush = callback),
    );
    send(1);
    send(2);
    send(3);
    flush?.();
    expect(calls).toEqual([3]);
  });

  it('computes the month window, offsets and scroll correction', () => {
    expect(visibleMonthWindow(300, 400, 100, 1, 20)).toEqual({
      first: 2,
      last: 7,
      placeholdersBefore: 2,
      placeholdersAfter: 12,
    });
    expect(visibleMonthWindow(0, 100, 100, 0, 3).first).toBe(0);
    expect(monthOffset(3, { 1: 50 }, 100)).toBe(250);
    expect(scrollAnchorDelta(100, 130)).toBe(30);
  });

  it('caches disabled checks, formatters and animation props', () => {
    const cache = createDisabledCache((iso) => iso.endsWith('01'));
    expect(cache.check('2026-01-01')).toBe(true);
    cache.check('2026-01-01');
    expect(cache.evaluations).toBe(1);
    const pool = createFormatterPool();
    expect(pool.get('en')).toBe(pool.get('en'));
    pool.get('es', { month: 'long' });
    expect(pool.size).toBe(2);
    expect(transitionProps(true)).toEqual([]);
    expect(transitionProps(false)).toEqual(['transform', 'opacity']);
  });
});

describe('range timing and teardown', () => {
  it('runs warm-up tasks only while time remains', () => {
    const tasks = [vi.fn(), vi.fn(), vi.fn()];
    let remaining = 12;
    const done = prewarmRange(tasks, () => (remaining -= 5) + 5, 5);
    expect(done).toBeGreaterThan(0);
    expect(done).toBeLessThanOrEqual(3);
  });

  it('measures and benchmarks with an injected clock', () => {
    let time = 0;
    const metrics = createRangeMetrics(() => (time += 10));
    metrics.mark('start');
    expect(metrics.measure('render', 'start')).toBe(10);
    expect(metrics.measures).toHaveLength(1);
    let step = 0;
    const result = runRangeBenchmark(
      () => undefined,
      3,
      () => [0, 5, 5, 20, 20, 21][step++]!,
    );
    expect(result).toEqual({ iterations: 3, min: 1, max: 15, median: 5 });
  });

  it('finds hydration targets and tracks leaked listeners', () => {
    expect(
      hydrationTargets(
        '<b data-date="2026-01-01"></b><i data-date="2026-01-02">',
      ),
    ).toEqual(['2026-01-01', '2026-01-02']);
    const disposer = createRangeDisposer();
    const target = new EventTarget();
    let hits = 0;
    const off = disposer.add(target, 'x', () => hits++);
    disposer.add(target, 'y', () => hits++);
    target.dispatchEvent(new Event('x'));
    off();
    target.dispatchEvent(new Event('x'));
    expect(hits).toBe(1);
    expect(disposer.leaked).toBe(1);
    disposer.disposeAll();
    expect(disposer.leaked).toBe(0);
  });
});
