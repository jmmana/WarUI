import { afterEach, describe, expect, it, vi } from 'vitest';
import { all, fire, mount, texts } from './bar-chart-test-kit.js';
import { crunch, runCrunch } from './bar-chart-crunch.js';
import { barAt, channels, paintRects } from './bar-chart-canvas.js';
import {
  benchmarkScenarios,
  chooseMode,
  detect,
  regressions,
} from './bar-chart-perf-rules.js';
import { runBenchmark } from './bar-chart-benchmark.js';

afterEach(() => document.body.replaceChildren());
const events = (target: Element, name: string) => {
  const seen = vi.fn<(detail: unknown) => void>();
  target.addEventListener(name, (e) =>
    seen((e as CustomEvent<unknown>).detail),
  );
  return seen;
};
const tick = () => new Promise((r) => setTimeout(r, 5));
const rows = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ month: `c${i}`, sales: i % 17 }));
const can = { canvas: true, webgl: true };
const forced = { forceCapabilities: can };

describe('large data', () => {
  it('F01 draws on a canvas instead of SVG bars', async () => {
    const chart = await mount({
      performance: { renderMode: 'canvas', ...forced },
    });
    expect(chart.getActiveRenderMode()).toBe('canvas');
    expect(all(chart, '.bar')).toHaveLength(0);
    expect(all(chart, 'canvas.paint')).toHaveLength(1);
  });
  it('F02 picks the mode from the bar count', () => {
    const options = {
      renderMode: 'auto' as const,
      renderModeThresholds: { canvas: 10, webgl: 100 },
    };
    const all_ = { ...detect(), ...can };
    expect(chooseMode(options, 5, all_).mode).toBe('svg');
    expect(chooseMode(options, 50, all_).mode).toBe('canvas');
    expect(chooseMode(options, 500, all_).mode).toBe('webgl');
  });
  it('F03 measures renders against a budget', async () => {
    const chart = await mount({
      performance: { showPerfOverlay: true, budgetMs: -1 },
    });
    expect(chart.getRenderStats()).toMatchObject({ bars: 3, overBudget: true });
    expect(texts(chart, '.perf-overlay')[0]).toContain('3 bars');
  });
  it('F04 finds the bar under a point', async () => {
    const chart = await mount({
      performance: { renderMode: 'canvas', ...forced },
    });
    expect(chart.getBarAtPoint(-1, -1)).toBeUndefined();
    const shape = {
      id: 'a',
      category: 0,
      series: 0,
      datum: {},
      value: 1,
      x: 10,
      y: 10,
      width: 5,
      height: 5,
    };
    expect(barAt([shape], 12, 12, false)?.id).toBe('a');
    expect(barAt([shape], 30, 12, false)).toBeUndefined();
  });
  it('F05 scales the canvas and caps the ratio', async () => {
    const painted = vi.fn();
    const context = {
      setTransform: painted,
      clearRect() {},
      fillRect() {},
      fillStyle: '',
    };
    paintRects(context, [], 2, 10, 10);
    expect(painted).toHaveBeenCalledWith(2, 0, 0, 2, 0, 0);
    const chart = await mount({
      performance: {
        renderMode: 'canvas',
        pixelRatio: 3,
        maxPixelRatio: 2,
        ...forced,
      },
    });
    const canvas = chart.shadowRoot!.querySelector('canvas')!;
    expect(canvas.dataset.ratio).toBe('2');
    expect(canvas.width).toBe(1200);
  });
  it('F06 merges the smallest categories', async () => {
    const chart = await mount({
      pipeline: { topN: { count: 1, otherLabel: 'Rest' } },
    });
    expect(chart.getProcessedData().map((r) => r.category)).toEqual([
      'Feb',
      'Rest',
    ]);
    expect(chart.getProcessedData()[1]!.values).toEqual([100]);
  });
  it('F07 bins raw values', async () => {
    expect(
      crunch({ op: 'bin', values: [1, 2, 3, 9], count: 2 }).values,
    ).toEqual([3, 1]);
    expect(
      crunch({ op: 'bin', values: [1, 2], strategy: 'edges', edges: [0, 5] })
        .values,
    ).toEqual([2]);
    const chart = await mount({
      data: rows(100),
      pipeline: { binning: { count: 4 } },
    });
    expect(all(chart, '.bar')).toHaveLength(4);
  });
  it('F08 keeps minima and maxima when decimating', async () => {
    const result = crunch({
      op: 'decimate',
      values: [5, 100, 1, 5],
      columns: 1,
    });
    expect(result.values).toEqual([100, 1]);
    const chart = await mount({
      data: rows(1000),
      pipeline: { decimation: { enabled: true, minBarWidth: 6 } },
    });
    expect(all(chart, '.bar').length).toBeLessThanOrEqual(100);
  });
  it('F09 lays out only the visible window and scrolls', async () => {
    const chart = await mount({
      data: rows(500),
      pipeline: {
        virtualization: { enabled: true, barBandSize: 60, overscan: 0 },
      },
    });
    expect(all(chart, '.bar')).toHaveLength(10);
    chart.scrollToCategory('c100');
    await chart.updateComplete;
    expect(chart.getProcessedData()[0]!.category).toBe('c100');
  });
  it('F10 culls overlapping labels by priority', async () => {
    const chart = await mount({
      data: rows(100),
      pipeline: { labelCollision: { priority: ['c50'] } },
    });
    const labels = texts(chart, '.category-tick');
    expect(labels.length).toBeLessThan(50);
    expect(labels).toContain('c50');
  });
  it('F11 applies a keyed transaction', async () => {
    const chart = await mount();
    const seen = events(chart, 'war-transaction-applied');
    expect(
      chart.applyTransaction({
        add: [{ month: 'Apr', sales: 1 }],
        update: [{ month: 'Jan', sales: 2 }],
        remove: [{ month: 'Feb' }],
      }),
    ).toEqual({ added: 1, updated: 1, removed: 1 });
    expect(seen).toHaveBeenCalled();
  });
  it('F12 keeps a bounded window by policy', async () => {
    const chart = await mount({
      streaming: { maxPoints: 2, dropPolicy: 'smallest' },
    });
    chart.appendData({ month: 'Apr', sales: 1 });
    expect((chart.data as { month: string }[]).map((d) => d.month)).toEqual([
      'Feb',
      'Mar',
    ]);
  });
  it('F13 stops animating above the bar budget', async () => {
    const chart = await mount({ performance: { animation: { maxBars: 2 } } });
    expect(all(chart, '.bar')[0]!.getAttribute('style')).toContain(
      '--war-bar-motion:none',
    );
  });
  it('F14 batches changes into one render', async () => {
    const chart = await mount();
    const render = vi.spyOn(chart, 'render');
    chart.batchUpdates(() => {
      chart.height = 200;
      chart.grid = true;
    });
    await chart.updateComplete;
    expect(render).toHaveBeenCalledTimes(1);
    chart.performance = { renderScheduling: 'raf' };
    chart.flush();
    expect(chart.isUpdatePending).toBe(false);
  });
  it('F15 reuses the data stage until invalidated', async () => {
    const chart = await mount();
    const before = chart.getPipelineStats();
    chart.grid = true;
    await chart.updateComplete;
    expect(chart.getPipelineStats().misses).toBe(before.misses);
    chart.invalidate();
    await chart.updateComplete;
    expect(chart.getPipelineStats().misses).toBe(before.misses + 1);
  });
  it('F16 offloads to a worker and falls back', async () => {
    const task = { op: 'bin' as const, values: [1, 2], count: 1 };
    expect((await runCrunch(task, {})).values).toEqual([2]);
    const chart = await mount({
      data: rows(50),
      pipeline: {
        binning: { count: 5 },
        worker: { enabled: true, minRows: 10, timeout: 1 },
      },
    });
    const done = events(chart, 'war-worker-task');
    await new Promise((r) => setTimeout(r, 20));
    await chart.updateComplete;
    expect(all(chart, '.bar')).toHaveLength(5);
    done.mockClear();
  });
  it('F17 reports when OffscreenCanvas is missing', async () => {
    const chart = document.createElement('war-bar-chart');
    const fallback = events(chart, 'war-offscreen-fallback');
    Object.assign(chart, {
      data: rows(3),
      categoryKey: 'month',
      valueKey: 'sales',
      performance: {
        renderMode: 'canvas',
        offscreen: { enabled: true },
        forceCapabilities: { canvas: true, offscreen: false },
      },
    });
    document.body.append(chart);
    await chart.updateComplete;
    await tick();
    expect(fallback).toHaveBeenCalledWith({ reason: 'unsupported' });
  });
  it('F18 reports a lost and restored GPU context', async () => {
    expect(channels(`rgb${'(255, 0, 51)'}`)).toEqual([1, 0, 0.2]);
    const chart = await mount({
      performance: { renderMode: 'webgl', ...forced },
    });
    const lost = events(chart, 'war-context-lost');
    const restored = events(chart, 'war-context-restored');
    const canvas = chart.shadowRoot!.querySelector('canvas.webgl')!;
    await fire(
      chart,
      canvas,
      new Event('webglcontextlost', { cancelable: true }),
    );
    await fire(chart, canvas, new Event('webglcontextrestored'));
    await tick();
    expect(lost).toHaveBeenCalled();
    expect(restored).toHaveBeenCalled();
  });
  it('F19 renders in chunks and reports progress', async () => {
    const chart = await mount({
      data: rows(30),
      performance: { progressive: { enabled: true, chunkSize: 10 } },
    });
    const progress = events(chart, 'war-progress');
    await vi.waitFor(() => expect(all(chart, '.bar')).toHaveLength(30));
    expect(progress).toHaveBeenLastCalledWith({ drawn: 30, total: 30 });
  });
  it('F20 summarises and pages the table', async () => {
    const chart = await mount({
      data: rows(30),
      showDataTable: true,
      pipeline: { tablePageSize: 10 },
    });
    expect(texts(chart, '.data-summary')[0]).toContain('30 bars from 0 to 16');
    expect(all(chart, 'tbody tr')).toHaveLength(10);
    const next = all(chart, '.table-pager button')[1]!;
    await fire(chart, next, new MouseEvent('click'));
    expect(texts(chart, 'tbody th')[0]).toBe('c10');
  });
  it('F21 groups by level of detail', async () => {
    const chart = await mount({
      data: rows(300),
      pipeline: { lod: { levels: [1, 10] } },
    });
    expect(all(chart, '.bar')).toHaveLength(30);
    chart.data = rows(20);
    await chart.updateComplete;
    expect(all(chart, '.bar')).toHaveLength(20);
  });
  it('F22 accepts typed columns', async () => {
    const chart = await mount({
      data: {
        values: new Float64Array([3, 4]),
        categoryCodes: new Int32Array([1, 0]),
        categoryDictionary: ['a', 'b'],
      },
    });
    expect(chart.getProcessedData().map((r) => r.category)).toEqual(['b', 'a']);
    expect(chart.getMemoryStats()).toEqual({ records: 2, bytes: 24 });
  });
  it('F23 exports in slices and can be aborted', async () => {
    const chart = await mount({ data: rows(25) });
    const progress = events(chart, 'war-export-progress');
    const csv = await chart.exportDataAsync({ chunkSize: 10 });
    expect(csv.trim().split('\n')).toHaveLength(26);
    expect(progress).toHaveBeenCalledTimes(3);
    await expect(
      chart.exportDataAsync({ signal: AbortSignal.abort() }),
    ).rejects.toThrow();
  });
  it('F24 walks the fallback chain', async () => {
    const chart = document.createElement('war-bar-chart');
    const fell = events(chart, 'war-fallback');
    Object.assign(chart, {
      data: rows(3),
      categoryKey: 'month',
      valueKey: 'sales',
      performance: {
        renderMode: 'webgl',
        forceCapabilities: { webgl: false, canvas: false },
      },
    });
    document.body.append(chart);
    await chart.updateComplete;
    await tick();
    expect(chart.getActiveRenderMode()).toBe('svg');
    expect(chart.getCapabilities().webgl).toBe(false);
    expect(fell).toHaveBeenCalledWith({ from: 'webgl', to: 'svg' });
  });
  it('F25 runs benchmark scenarios', async () => {
    const results = await runBenchmark(['render-100', 'stream-100']);
    expect(results.map((r) => r.id)).toEqual(['render-100', 'stream-100']);
    expect(results[0]!.ms).toBeGreaterThanOrEqual(0);
  });
  it('F26 gates regressions in CI', () => {
    const slow = { ...benchmarkScenarios[0]!, ms: 500, pass: false };
    expect(regressions([slow])).toHaveLength(1);
    expect(regressions([slow], { 'render-100': 600 })).toHaveLength(0);
  });
});
