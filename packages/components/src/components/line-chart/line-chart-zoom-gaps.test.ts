import { describe, expect, it } from 'vitest';
import { mountZoom, settle, type ZoomChart } from './__fixtures__/zoom-mount.js';
import { getOverviewPath } from './parts/zoom-navigator.js';

/** A wheel at a point of a drawing measured one to one. */
function applyWheel(chart: ZoomChart, x: number, isCtrl = false): void {
  const svg = chart.shadowRoot!.querySelector('svg[part="svg"]')!;
  const width = Number(svg.getAttribute('viewBox')!.split(' ')[2]);
  svg.getBoundingClientRect = () => new DOMRect(0, 0, width, 300);
  const event = new WheelEvent('wheel', {
    bubbles: true,
    composed: true,
    cancelable: true,
    deltaY: -100,
  });
  Object.defineProperties(event, {
    clientX: { value: x },
    clientY: { value: 100 },
    ctrlKey: { value: isCtrl },
  });
  svg.dispatchEvent(event);
}

const getTicks = (chart: ZoomChart, axis: 'y' | 'y2') =>
  [...chart.shadowRoot!.querySelectorAll(`.axis-${axis} text`)]
    .map((el) => el.textContent)
    .join();

const two = {
  data: Array.from({ length: 11 }, (_, i) => ({
    category: `c${i}`,
    a: i * 10,
    b: i * 1000,
  })),
  series: [
    { id: 'a', yField: 'a' },
    { id: 'b', yField: 'b', axis: 'y2' },
  ],
};

describe('line chart zoom, last gaps', () => {
  it('F11 queues viewport calls made before the first render, in order', async () => {
    const chart = document.createElement('war-line-chart') as ZoomChart;
    const data = Array.from({ length: 101 }, (_, i) => ({
      category: `c${i}`,
      value: i,
    }));
    Object.assign(chart, { label: 'Sales', width: 600, data, zoom: {} });
    chart.setViewport({ x: [10, 50] });
    chart.zoomBy(2);
    chart.panBy(5);
    expect(chart.getViewport()).toBeUndefined();
    document.body.append(chart);
    await settle(chart);
    expect(chart.getViewport()!.x).toEqual([25, 45]);
  });

  it('F21 an open gate lets the wheel zoom the axis under it', async () => {
    const chart = await mountZoom({
      axisHoverMode: true,
      wheel: { activation: 'modifier' },
    });
    const before = chart.getViewport()!;
    applyWheel(chart, 5);
    await settle(chart);
    expect(chart.getViewport()).toEqual(before);
    applyWheel(chart, 5, true);
    await settle(chart);
    expect(chart.getViewport()!.x).toEqual(before.x);
    expect(chart.getViewport()!.y).not.toEqual(before.y);
  });

  it('F06 zooms y2 with y, unless it is not zoomable', async () => {
    const chart = await mountZoom({ mode: 'y' }, two);
    const before = getTicks(chart, 'y2');
    applyWheel(chart, 300);
    await settle(chart);
    expect(getTicks(chart, 'y2')).not.toBe(before);
    await chart.resetZoom();
    await settle(chart);
    expect(getTicks(chart, 'y2')).toBe(before);
    const fixed = await mountZoom(
      { mode: 'y' },
      { ...two, y2Axis: { zoomable: false } },
    );
    const held = getTicks(fixed, 'y2');
    applyWheel(fixed, 300);
    await settle(fixed);
    expect(getTicks(fixed, 'y2')).toBe(held);
  });

  it('F15 F16 reads and writes dates in the zone of the axis', async () => {
    const data = Array.from({ length: 60 }, (_, i) => ({
      category: new Date(Date.UTC(2026, 0, 1 + i, 20)).toISOString(),
      value: i,
    }));
    const chart = await mountZoom(
      { rangeInputs: {}, rangePresets: { items: ['YTD'] } },
      { data, xAxis: { type: 'time', timeZone: 'Asia/Tokyo' } },
    );
    const [from, to] = chart.shadowRoot!.querySelectorAll('input');
    expect(from!.value).toBe('2026-01-02');
    from!.value = '2026-01-15';
    to!.value = '2026-02-15';
    from!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    await settle(chart);
    expect(chart.getViewport()!.x[0]).toBe(Date.UTC(2026, 0, 14, 15));
    expect(to!.value).toBe('2026-02-15');
  });

  it('F17 draws a downsampled line for a million points', () => {
    const values = Array.from({ length: 1_000_000 }, (_, i) => ({
      value: i % 97,
    }));
    const path = getOverviewPath(values, (i) => i / 999_999, 600, 40);
    expect(path.split(/[ML]/).length - 1).toBeLessThanOrEqual(1200);
  });
});
