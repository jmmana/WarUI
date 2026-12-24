import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import './full.js';
import type { WarLineChart } from './war-line-chart.js';
import type { WarLineChartViewportChange } from './line-chart-zoom-types.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

const data = Array.from({ length: 101 }, (_, i) => ({
  category: `c${i}`,
  value: i % 10,
}));
const zoom = { wheel: { speed: 0.2 } };

async function mount(props: object = {}) {
  const chart: WarLineChart = document.createElement('war-line-chart');
  Object.assign(chart, { label: 'Sales', width: 600, data, zoom, ...props });
  const changes: WarLineChartViewportChange[] = [];
  chart.addEventListener('war-viewport-change', (event) =>
    changes.push((event as CustomEvent<WarLineChartViewportChange>).detail),
  );
  document.body.append(chart);
  await settle(chart);
  return { chart, changes };
}

async function settle(chart: WarLineChart) {
  await chart.updateComplete;
  await Promise.resolve();
  await chart.updateComplete;
}

const root = (chart: WarLineChart) => chart.shadowRoot!;
const plot = (chart: WarLineChart) =>
  root(chart).querySelector('svg[part="svg"]')!;
const box = (chart: WarLineChart) =>
  (chart as unknown as { plotBox: { left: number; width: number } }).plotBox;
const button = (chart: WarLineChart) =>
  root(chart).querySelector<HTMLButtonElement>('button.zoom-reset')!;
const labels = (chart: WarLineChart) =>
  [...root(chart).querySelectorAll('.axis-x text')].map((t) => t.textContent);

/** A wheel event at a share of the plot; true when the chart took it. */
function turn(chart: WarLineChart, init: WheelEventInit, share = 0.5) {
  const { left, width } = box(chart);
  const event = new WheelEvent('wheel', {
    bubbles: true,
    cancelable: true,
    composed: true,
    clientX: left + share * width,
    ...init,
  });
  // happy-dom leaves the pointer position out of a wheel event.
  Object.defineProperty(event, 'clientX', { value: left + share * width });
  plot(chart).dispatchEvent(event);
  return event.defaultPrevented;
}

const press = (chart: WarLineChart, key: string) =>
  plot(chart).dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
  );

describe('LINE-A10-F01 mouse wheel zoom', () => {
  it('zooms one notch by the speed factor around the cursor', async () => {
    const { chart, changes } = await mount();
    expect(turn(chart, { deltaY: -100 }, 0.25)).toBe(true);
    await settle(chart);
    const [change] = changes;
    expect(change!.source).toBe('wheel');
    // 101 categories from -0.5 to 100.5; a quarter of the way stays put.
    const width = change!.max - change!.min;
    expect(width).toBeCloseTo(101 * 0.8, 6);
    expect(change!.min + 0.25 * width).toBeCloseTo(-0.5 + 0.25 * 101, 6);
    expect(change!.x[0]).toBe('c5');
    const [from, to] = chart.viewport!.x as [number, number];
    expect(from).toBeCloseTo(change!.min, 9);
    expect(to).toBeCloseTo(change!.max, 9);
    expect(labels(chart)).not.toContain('c0');
  });

  it('keeps the middle with anchor center, and counts lines as pixels', async () => {
    const { chart, changes } = await mount({
      zoom: { ...zoom, anchor: 'center' },
    });
    turn(chart, { deltaY: -3, deltaMode: WheelEvent.DOM_DELTA_LINE }, 0.1);
    expect(changes[0]!.min + changes[0]!.max).toBeCloseTo(100, 6);
    expect(changes[0]!.max - changes[0]!.min).toBeCloseTo(101 * 0.8, 6);
  });

  it('leaves the page scrolling when the window cannot change', async () => {
    const { chart, changes } = await mount();
    expect(turn(chart, { deltaY: 100 })).toBe(false);
    chart.zoom = { wheel: { enabled: false } };
    await settle(chart);
    expect(turn(chart, { deltaY: -100 })).toBe(false);
    chart.zoom = undefined;
    await settle(chart);
    expect(turn(chart, { deltaY: -100 })).toBe(false);
    expect(changes).toEqual([]);
  });

  it('pans with a sideways trackpad and stops at the end', async () => {
    const { chart, changes } = await mount({ viewport: { x: [10, 30] } });
    expect(turn(chart, { deltaX: box(chart).width / 2 })).toBe(true);
    expect([changes[0]!.min, changes[0]!.max]).toEqual([
      expect.closeTo(20, 6),
      expect.closeTo(40, 6),
    ]);
    chart.viewport = { x: [80.5, 100.5] };
    await settle(chart);
    expect(turn(chart, { deltaX: 50 })).toBe(false);
  });
});

describe('viewport', () => {
  it('shows category keys in full and cuts the rest', async () => {
    const { chart } = await mount({ viewport: { x: ['c20', 'c29'] } });
    expect(labels(chart)).toHaveLength(10);
    expect(labels(chart)[0]).toBe('c20');
    const path = root(chart).querySelector('g.series path.line')!;
    // The ten in view and one neighbour on each side.
    expect(path.getAttribute('d')!.match(/[ML]/g)).toHaveLength(12);
    expect(path.closest('g.series')!.getAttribute('clip-path')).toMatch(/zoom/);
    // The table keeps all the data.
    expect(root(chart).querySelectorAll('table tbody tr')).toHaveLength(101);
  });

  it('draws the whole axis as without a zoom', async () => {
    const plain = await mount({ zoom: undefined });
    const before = plot(plain.chart).innerHTML.replaceAll(/war-[\w-]+/g, '');
    document.body.replaceChildren();
    const { chart } = await mount({ viewport: {} });
    expect(plot(chart).innerHTML.replaceAll(/war-[\w-]+/g, '')).toBe(before);
  });

  it('thins a decimated line over the window', async () => {
    const many = Array.from({ length: 20_000 }, (_, i) => ({
      category: `${i}`,
      value: i % 7,
    }));
    const { chart } = await mount({
      data: many,
      series: [{ yField: 'value', decimation: 'minmax' }],
    });
    const count = () =>
      root(chart)
        .querySelector('g.series path.line')!
        .getAttribute('d')!
        .match(/[ML]/g)!.length;
    const whole = count();
    chart.viewport = { x: [100, 199] };
    await settle(chart);
    // Every one of the 100 values in view, and the two neighbours.
    expect(whole).toBeLessThan(20_000);
    expect(count()).toBe(102);
  });

  it('moves the window when the keys pick a point outside it', async () => {
    const { chart, changes } = await mount({ viewport: { x: [10, 20] } });
    press(chart, 'End');
    await settle(chart);
    expect(changes.at(-1)).toMatchObject({ source: 'keyboard', max: 100 });
    expect(labels(chart)).toContain('c100');
  });

  it('works on a time axis, in milliseconds', async () => {
    const day = 86_400_000;
    const start = Date.parse('2026-01-01T00:00:00Z');
    const rows = Array.from({ length: 11 }, (_, i) => ({
      category: new Date(start + i * day).toISOString(),
      value: i,
    }));
    const { chart, changes } = await mount({
      data: rows,
      xAxis: { type: 'time', timeZone: 'UTC' },
    });
    turn(chart, { deltaY: -100 }, 0);
    expect(changes[0]!.min).toBe(start);
    expect(changes[0]!.max).toBeCloseTo(start + 8 * day, -3);
  });
});

describe('LINE-A10-F03 reset zoom', () => {
  it('offers the button only when the window differs, and restores', async () => {
    const initial = { x: [10, 90] as const };
    const { chart, changes } = await mount({ viewport: initial });
    const resets = vi.fn();
    chart.addEventListener('war-zoom-reset', resets);
    expect(button(chart).hidden).toBe(true);
    turn(chart, { deltaY: -100 });
    await settle(chart);
    expect(button(chart).hidden).toBe(false);
    expect(button(chart).textContent).toBe('Reset zoom');
    button(chart).click();
    await settle(chart);
    expect(chart.viewport).toBe(initial);
    expect(changes.at(-1)!.source).toBe('reset');
    await chart.resetZoom();
    expect(resets).toHaveBeenCalledTimes(1);
    expect(button(chart).hidden).toBe(true);
  });

  it('shows all the data with resetTarget full', async () => {
    const { chart } = await mount({
      viewport: { x: [10, 20] },
      zoom: { resetTarget: 'full' },
    });
    await chart.resetZoom();
    await settle(chart);
    expect(labels(chart)).toContain('c0');
  });

  it('resets with 0, Escape and a double click, which can be turned off', async () => {
    const { chart } = await mount();
    const dblclick = () =>
      plot(chart).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    for (const reset of [
      () => press(chart, '0'),
      () => press(chart, 'Escape'),
      dblclick,
    ]) {
      turn(chart, { deltaY: -100 });
      await settle(chart);
      reset();
      expect(chart.viewport).toBeUndefined();
    }
    chart.zoom = { resetOnDoubleClick: false, resetButton: false };
    await settle(chart);
    turn(chart, { deltaY: -100 });
    await settle(chart);
    dblclick();
    expect(chart.viewport).toBeDefined();
    expect(button(chart).hidden).toBe(true);
  });

  it('says the window once it settles', async () => {
    const { chart } = await mount();
    vi.useFakeTimers();
    const said = () => root(chart).querySelector('.zoom-live')!.textContent;
    turn(chart, { deltaY: -100 });
    turn(chart, { deltaY: -100 });
    vi.advanceTimersByTime(499);
    expect(said()).toBe('');
    vi.advanceTimersByTime(1);
    expect(said()).toMatch(/^Showing c\d+ to c\d+$/);
    press(chart, '0');
    vi.advanceTimersByTime(500);
    expect(said()).toBe('Showing full range');
  });
});

describe('LINE-A10 fixes', () => {
  it('keeps the reset target when the app hands back a copy', async () => {
    const { chart } = await mount({ viewport: { x: [10, 90] } });
    turn(chart, { deltaY: -100 });
    await settle(chart);
    chart.viewport = structuredClone(chart.viewport);
    await settle(chart);
    expect(button(chart).hidden).toBe(false);
    await chart.resetZoom();
    expect(chart.viewport).toEqual({ x: [10, 90] });
  });

  it('ignores the keys while the zoom is disabled', async () => {
    const { chart } = await mount({ viewport: { x: [10, 90] } });
    turn(chart, { deltaY: -100 });
    await settle(chart);
    const zoomed = chart.viewport;
    chart.zoom = { enabled: false };
    await settle(chart);
    press(chart, '0');
    press(chart, 'Escape');
    expect(chart.viewport).toBe(zoomed);
  });

  it('says the window a reset restores, not "full range"', async () => {
    const { chart } = await mount({ viewport: { x: ['c10', 'c20'] } });
    vi.useFakeTimers();
    turn(chart, { deltaY: -100 });
    await chart.resetZoom();
    vi.advanceTimersByTime(500);
    expect(root(chart).querySelector('.zoom-live')!.textContent).toBe(
      'Showing c10 to c20',
    );
  });

  it('says nothing once the chart is removed', async () => {
    const { chart } = await mount();
    vi.useFakeTimers();
    turn(chart, { deltaY: -100 });
    const live = root(chart).querySelector('.zoom-live')!;
    chart.remove();
    vi.advanceTimersByTime(500);
    expect(live.textContent).toBe('');
  });
});
