import { afterEach, describe, expect, it, vi } from 'vitest';
import { mount } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());

const big = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    category: `c${i}`,
    datum: {},
    values: [i],
  }));
/** Fills the export rows without drawing that many bars. */
const load = async (n: number, exportOptions: object) => {
  const chart = await mount({ exportOptions });
  (chart as unknown as { allRows: unknown[] }).allRows = big(n);
  return chart;
};

describe('large exports', () => {
  it('assembles the same CSV from chunks and reports progress', async () => {
    const chart = await load(2500, { chunkSize: 400 });
    const events: {
      loaded: number;
      total: number;
      phase: string;
      exportId: string;
    }[] = [];
    chart.addEventListener('war-export-progress', (e) => {
      events.push((e as CustomEvent<(typeof events)[number]>).detail);
    });
    const { exportId, result } = chart.startExport();
    const blob = await result;
    expect(await blob.text()).toBe(chart.toCSV());
    expect(events.at(-1)).toMatchObject({
      phase: 'done',
      loaded: 2500,
      total: 2500,
      exportId,
    });
    expect(events.some((e) => e.phase === 'assembling')).toBe(true);
    expect(events.every((e) => e.total === 2500)).toBe(true);
    expect(events.map((e) => e.loaded)).toEqual(
      [...events.map((e) => e.loaded)].sort((a, b) => a - b),
    );
  });
  it('cancel aborts quickly, fires export-cancel and frees the entry', async () => {
    const chart = await load(200000, { chunkSize: 200 });
    const cancelled = vi.fn();
    chart.addEventListener('war-export-cancel', (e) => {
      cancelled((e as CustomEvent<{ exportId: string }>).detail.exportId);
    });
    const started = performance.now();
    const { exportId, result } = chart.startExport();
    setTimeout(() => chart.cancelExport(exportId), 0);
    await expect(result).rejects.toMatchObject({ name: 'AbortError' });
    expect(performance.now() - started).toBeLessThan(200 + 2000);
    expect(cancelled).toHaveBeenCalledWith(exportId);
    expect(chart.cancelExport(exportId)).toBe(false);
  });
  it('useWorker falls back to chunked main-thread work when workers cannot start', async () => {
    const chart = await load(300, {
      useWorker: true,
      chunkSize: 100,
      workerUrl: '/missing-worker.js',
    });
    const blob = await chart.startExport().result;
    expect(await blob.text()).toBe(chart.toCSV());
  });
  it('yields to the event loop between chunks', async () => {
    const chart = await load(200000, { chunkSize: 500 });
    let ticks = 0;
    const timer = setInterval(() => ticks++, 0);
    await chart.startExport().result;
    clearInterval(timer);
    expect(ticks).toBeGreaterThan(0);
  });
});
