/** LINE-A04-F25: a large thinned series waits for its code instead of writing every row. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import { lineParts, linePartLoaders } from './line-chart-parts.js';
import type { WarLineChart } from './war-line-chart.js';

// The wait is held in the browser only; this run loads lit's server build.
vi.mock('lit', async (original) => ({
  ...(await original<typeof import('lit')>()),
  isServer: false,
}));

const load = linePartLoaders.area;
afterEach(() => {
  linePartLoaders.area = load;
  delete lineParts.area;
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const rows = (length: number) =>
  Array.from({ length }, (_, i) => ({
    category: `${i}`,
    m: (i * 7) % 101,
    lo: -5,
    hi: 120,
  }));

function make(data = rows(6000)): {
  chart: WarLineChart;
  reports: () => number;
} {
  const chart = document.createElement('war-line-chart');
  let count = 0;
  chart.addEventListener('war-render-complete', () => (count += 1));
  Object.assign(chart, {
    label: 'Load',
    width: 420,
    animation: false,
    data,
    series: [
      {
        id: 'm',
        yField: 'm',
        decimation: 'minmax',
        band: { low: 'lo', high: 'hi' },
      },
    ],
  });
  document.body.append(chart);
  return { chart, reports: () => count };
}
const count = (chart: WarLineChart, selector: string) =>
  chart.shadowRoot!.querySelectorAll(selector).length;
const settle = async (chart: WarLineChart) => {
  for (let i = 0; i < 5; i += 1) {
    await chart.updateComplete;
    await new Promise((r) => setTimeout(r, 5));
  }
};

describe('LINE-A04-F25 a large thinned series', () => {
  it('draws nothing until its code arrives, then one page of rows', async () => {
    let arrive = () => {};
    const gate = new Promise<void>((r) => (arrive = r));
    linePartLoaders.area = () => gate.then(load);
    const { chart, reports } = make();
    // `updateComplete` waits for the download, so time passes instead.
    await new Promise((r) => setTimeout(r, 50));
    expect(count(chart, 'tbody tr')).toBe(0);
    expect(count(chart, 'path.line[d]:not([d=""])')).toBe(0);
    expect(reports()).toBe(0);
    arrive();
    await vi.waitFor(() => expect(count(chart, 'path.band')).toBe(1));
    await settle(chart);
    expect(count(chart, 'tbody tr')).toBe(500);
    expect(reports()).toBe(1);
    // The line keeps the extremes of at most 2,000 buckets.
    const line = chart.shadowRoot!.querySelector('path.line')!;
    expect(line.getAttribute('d')!.split('L').length).toBeLessThanOrEqual(4002);
  });

  it('draws a short one at once', async () => {
    linePartLoaders.area = () => new Promise(() => {});
    const { chart } = make(rows(1200));
    await new Promise((r) => setTimeout(r, 50));
    expect(count(chart, 'path.line[d]:not([d=""])')).toBe(1);
    expect(count(chart, 'tbody tr')).toBe(1200);
  });

  it('draws the plain lines and table when its code cannot load', async () => {
    linePartLoaders.area = () => Promise.reject(new Error('offline'));
    const { chart } = make();
    await vi.waitFor(() => expect(count(chart, 'path.line')).toBe(1));
    expect(count(chart, 'tbody tr')).toBe(6000);
  });

  it('writes nothing on the axis for the labels it leaves out', async () => {
    const { chart } = make(rows(1200));
    await chart.updateComplete;
    const axis = chart.shadowRoot!.querySelector('.axis-x')!;
    const labels = axis.querySelectorAll('text').length;
    expect(labels).toBeLessThan(30);
    expect(axis.childNodes.length).toBeLessThan(labels * 4 + 30);
  });
});
