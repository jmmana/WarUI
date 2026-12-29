import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import './full.js';
import type { WarLineChart } from './war-line-chart.js';
import type {
  WarLineChartViewportChange,
  WarLineChartZoom,
} from './line-chart-zoom-types.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

const data = Array.from({ length: 101 }, (_, i) => ({
  category: `c${i}`,
  value: i % 10,
}));
const MIDDLE = { x: [39.5, 59.5] as [number, number] };

async function mount(zoom: WarLineChartZoom = {}, props: object = {}) {
  const chart: WarLineChart = document.createElement('war-line-chart');
  Object.assign(chart, { label: 'Sales', width: 600, data, zoom, ...props });
  const changes: WarLineChartViewportChange[] = [];
  const limits: string[] = [];
  chart.addEventListener('war-viewport-change', (event) =>
    changes.push((event as CustomEvent<WarLineChartViewportChange>).detail),
  );
  chart.addEventListener('war-zoom-limit', (event) => {
    limits.push((event as CustomEvent<{ limit: string }>).detail.limit);
  });
  document.body.append(chart);
  await settle(chart);
  return { chart, changes, limits };
}

async function settle(chart: WarLineChart) {
  await chart.updateComplete;
  await Promise.resolve();
  await chart.updateComplete;
}

const root = (chart: WarLineChart) => chart.shadowRoot!;
const plot = (chart: WarLineChart) =>
  root(chart).querySelector('svg[part="svg"]')!;
const live = (chart: WarLineChart) =>
  root(chart).querySelector('.zoom-live')!.textContent;
const active = (chart: WarLineChart) =>
  (chart as unknown as { active?: number }).active;

/** Presses a key on the plot; true when the chart took it. */
async function press(
  chart: WarLineChart,
  key: string,
  init: KeyboardEventInit = {},
) {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  plot(chart).dispatchEvent(event);
  await settle(chart);
  return event.defaultPrevented;
}

/** A value without the last digits the arithmetic of the window leaves. */
const round = (value: number) => Math.round(value * 1e6) / 1e6;

/** Start and width of the window. */
const span = (chart: WarLineChart) => {
  const [from, to] = chart.viewport!.x as [number, number];
  return [round(from), round(to - from)];
};

describe('LINE-A10-F08 keyboard zoom and pan', () => {
  it('zooms in with + and out with - around the middle', async () => {
    const { chart, changes } = await mount({}, { viewport: MIDDLE });
    expect(await press(chart, '+', { shiftKey: true })).toBe(true);
    expect(span(chart)).toEqual([42, 15]);
    expect(changes[0]!.source).toBe('keyboard');
    await press(chart, '-');
    expect(span(chart)).toEqual([39.5, 20]);
    await press(chart, '=');
    await press(chart, '_', { shiftKey: true });
    expect(span(chart)).toEqual([39.5, 20]);
  });

  it('pans with Shift and an arrow and leaves the plain arrows to the point', async () => {
    const { chart } = await mount({}, { viewport: MIDDLE });
    await press(chart, 'ArrowRight', { shiftKey: true });
    expect(span(chart)).toEqual([41.5, 20]);
    await press(chart, 'ArrowLeft', { shiftKey: true });
    expect(span(chart)).toEqual([39.5, 20]);
    await press(chart, 'ArrowRight');
    expect(active(chart)).toBeDefined();
  });

  it('pans with the arrows in pan mode, five times as far with Shift', async () => {
    const keyboard = { arrows: 'pan' as const };
    const { chart } = await mount({ keyboard }, { viewport: MIDDLE });
    await press(chart, 'ArrowRight');
    expect(span(chart)).toEqual([41.5, 20]);
    await press(chart, 'ArrowRight', { shiftKey: true });
    expect(span(chart)).toEqual([51.5, 20]);
    await press(chart, 'Home');
    expect(span(chart)).toEqual([-0.5, 20]);
    await press(chart, 'End');
    expect(span(chart)).toEqual([80.5, 20]);
    expect(active(chart)).toBeUndefined();
  });

  it('follows the reading order right to left', async () => {
    const { chart } = await mount(
      {},
      { viewport: MIDDLE, style: 'direction: rtl' },
    );
    await press(chart, 'ArrowRight', { shiftKey: true });
    expect(span(chart)).toEqual([37.5, 20]);
  });

  it('takes its own bindings and leaves modified keys alone', async () => {
    const keyboard = { bindings: { zoomIn: ['i'] }, zoomStep: 0.5 };
    const { chart, changes } = await mount({ keyboard }, { viewport: MIDDLE });
    expect(await press(chart, '+')).toBe(false);
    expect(await press(chart, 'i', { ctrlKey: true })).toBe(false);
    expect(await press(chart, 'i')).toBe(true);
    expect(span(chart)).toEqual([44.5, 10]);
    await press(chart, '-');
    // At most one change a frame: the second one follows with the next.
    await new Promise((done) => requestAnimationFrame(done));
    expect(changes).toHaveLength(2);
  });

  it('drops the repeats of a held key that come too fast', async () => {
    const { chart, changes } = await mount({}, { viewport: MIDDLE });
    await press(chart, '+');
    expect(await press(chart, '+', { repeat: true })).toBe(true);
    expect(changes).toHaveLength(1);
  });

  it('describes its keys on the plot, and stops when turned off', async () => {
    const { chart } = await mount();
    const svg = plot(chart);
    expect(svg.getAttribute('role')).toBe('application');
    expect(svg.getAttribute('aria-roledescription')).toBe(
      'interactive line chart',
    );
    const id = svg.getAttribute('aria-describedby')!;
    expect(root(chart).querySelector(`[id="${id}"]`)!.textContent).toBe(
      'Keys: + zooms in, - zooms out, Shift+ArrowLeft and Shift+ArrowRight pan, 0 resets.',
    );
    chart.zoom = { keyboard: { enabled: false } };
    await settle(chart);
    expect(svg.getAttribute('role')).toBe('group');
    expect(svg.hasAttribute('aria-describedby')).toBe(false);
    expect(svg.hasAttribute('aria-roledescription')).toBe(false);
    expect(await press(chart, '+')).toBe(false);
  });

  it('says the range in the text of the app', async () => {
    const zoom = { ariaLabelViewport: 'From {from} until {to}' };
    const { chart } = await mount(zoom, { viewport: MIDDLE });
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    await press(chart, '+');
    vi.advanceTimersByTime(500);
    expect(live(chart)).toBe('From c42 until c57');
  });
});

describe('LINE-A10-F07 zoom limits and bounds', () => {
  it('reports the narrowest range once and says it', async () => {
    const { chart, limits } = await mount(
      { minRange: 12 },
      { viewport: MIDDLE },
    );
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    await press(chart, '+');
    expect(limits).toEqual([]);
    await press(chart, '+');
    await press(chart, '+');
    expect(span(chart)[1]).toBe(12);
    expect(limits).toEqual(['min']);
    vi.advanceTimersByTime(500);
    expect(live(chart)).toMatch(/^Maximum zoom reached\. Showing c/);
  });

  it('reports the widest range', async () => {
    const { chart, limits } = await mount(
      { maxRange: 25 },
      { viewport: MIDDLE },
    );
    await press(chart, '-');
    await press(chart, '-');
    expect(span(chart)[1]).toBe(25);
    expect(limits).toEqual(['max']);
  });

  it('stops a pan at the bounds', async () => {
    const viewport = { ...MIDDLE, bounds: [30, 62] as [number, number] };
    const { chart, limits } = await mount(
      { keyboard: { panStep: 1 } },
      { viewport },
    );
    await press(chart, 'ArrowRight', { shiftKey: true });
    expect(span(chart)).toEqual([42, 20]);
    expect(await press(chart, 'ArrowRight', { shiftKey: true })).toBe(true);
    expect(span(chart)).toEqual([42, 20]);
    expect(limits).toEqual([]);
  });

  it('holds one width when minRange is wider than the data', async () => {
    const { chart, changes, limits } = await mount({ minRange: 500 });
    await press(chart, '+');
    await press(chart, '-');
    expect(changes).toEqual([]);
    expect(limits).toEqual([]);
  });
});
