/** The zoom code held back or lost: what shows meanwhile. */
import { afterEach, describe, expect, it } from 'vitest';
import './war-line-chart.js';
import { linePartLoaders } from './line-chart-parts.js';
import type { WarLineChart } from './war-line-chart.js';

const load = linePartLoaders.zoom;
afterEach(() => {
  linePartLoaders.zoom = load;
  document.body.replaceChildren();
});

const data = Array.from({ length: 50 }, (_, i) => ({
  category: `c${i}`,
  value: i,
}));

function mount() {
  const chart: WarLineChart = document.createElement('war-line-chart');
  Object.assign(chart, { label: 'Sales', width: 600, data, zoom: {} });
  chart.viewport = { x: [10, 20] };
  document.body.append(chart);
  return chart;
}

const lines = (chart: WarLineChart) =>
  chart.shadowRoot!.querySelectorAll('path.line');
const labels = (chart: WarLineChart) =>
  chart.shadowRoot!.querySelectorAll('.axis-x text');

describe('zoom code on demand', () => {
  it('draws no line before its window is known, and keeps resetZoom', async () => {
    let release = () => {};
    const gate = new Promise<void>((done) => (release = done));
    linePartLoaders.zoom = () => gate.then(load);
    const chart = mount();
    // The data code arrives on its own.
    await new Promise((done) => setTimeout(done, 100));
    expect(lines(chart)).toHaveLength(0);
    expect(labels(chart).length).toBeGreaterThan(0);
    const reset = chart.resetZoom();
    release();
    await reset;
    await chart.updateComplete;
    expect(lines(chart)).toHaveLength(1);
    expect(labels(chart)).toHaveLength(11);
  });

  it('draws all the data when its code fails', async () => {
    linePartLoaders.zoom = () => Promise.reject(new Error('offline'));
    const chart = mount();
    await new Promise((done) => setTimeout(done, 100));
    await chart.updateComplete;
    expect(lines(chart)).toHaveLength(1);
  });
});
