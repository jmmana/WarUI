import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import './full.js';
import type { WarLineChart } from './war-line-chart.js';
import type { WarLineChartZoom } from './line-chart-zoom-types.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

const data = Array.from({ length: 101 }, (_, i) => ({
  category: `c${i}`,
  value: i % 10,
}));
const MIDDLE = { x: [39.5, 59.5] as [number, number] };
const EVENTS = ['pan-start', 'pan', 'pan-end', 'box-zoom', 'zoom-limit'];

async function mount(zoom: WarLineChartZoom, props: object = {}) {
  const chart: WarLineChart = document.createElement('war-line-chart');
  Object.assign(chart, { label: 'Sales', width: 600, data, zoom, ...props });
  const log: string[] = [];
  const details: Record<string, unknown> = {};
  for (const name of EVENTS)
    chart.addEventListener(`war-${name}`, (event) => {
      log.push(name);
      details[name] = (event as CustomEvent<unknown>).detail;
    });
  document.body.append(chart);
  await settle(chart);
  return { chart, log, details };
}

async function settle(chart: WarLineChart) {
  await chart.updateComplete;
  await Promise.resolve();
  await chart.updateComplete;
}

const root = (chart: WarLineChart) => chart.shadowRoot!;
const plot = (chart: WarLineChart) =>
  root(chart).querySelector<SVGSVGElement>('svg[part="svg"]')!;
const box = (chart: WarLineChart) =>
  (chart as unknown as { plotBox: { left: number; width: number } }).plotBox;
const band = (chart: WarLineChart) => root(chart).querySelector('.zoom-box');

/** A value without the last digits the arithmetic of the window leaves. */
const round = (value: number) => Math.round(value * 1e6) / 1e6;

/** Start and width of the window. */
const span = (chart: WarLineChart) => {
  const [from, to] = chart.viewport!.x as [number, number];
  return [round(from), round(to - from)];
};

/** A mouse event at a share of the plot; true when its default was prevented. */
function point(
  chart: WarLineChart,
  type: string,
  share: number,
  init: PointerEventInit = {},
) {
  const { left, width } = box(chart);
  const event = new PointerEvent(type, {
    pointerId: 1,
    pointerType: 'mouse',
    button: type === 'pointermove' ? -1 : 0,
    buttons: type === 'pointerup' || type === 'click' ? 0 : 1,
    clientX: left + share * width,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  plot(chart).dispatchEvent(event);
  return event.defaultPrevented;
}

/** Press, move and release between two shares of the plot. */
async function drag(
  chart: WarLineChart,
  from: number,
  to: number,
  init: PointerEventInit = {},
) {
  point(chart, 'pointerdown', from, init);
  point(chart, 'pointermove', to, init);
  point(chart, 'pointerup', to, init);
  await settle(chart);
}

describe('LINE-A10-F02 drag to pan', () => {
  it('moves the window by the distance dragged and keeps its width', async () => {
    const { chart, log, details } = await mount(
      { pan: {} },
      { viewport: MIDDLE },
    );
    await drag(chart, 0.5, 0.25);
    expect(span(chart)).toEqual([44.5, 20]);
    expect(log).toEqual(['pan-start', 'pan', 'pan-end']);
    expect(details['pan-end']).toMatchObject({ x: ['c45', 'c64'] });
  });

  it('is off until asked for', async () => {
    const { chart, log } = await mount({}, { viewport: MIDDLE });
    await drag(chart, 0.5, 0.25);
    expect(span(chart)).toEqual([39.5, 20]);
    expect(log).toEqual([]);
    expect(plot(chart).style.cursor).toBe('');
  });

  it('leaves a short press as a click and touch to the page', async () => {
    const { chart, log } = await mount({ pan: {} }, { viewport: MIDDLE });
    await drag(chart, 0.5, 0.501);
    await drag(chart, 0.5, 0.25, { pointerType: 'touch' });
    expect(log).toEqual([]);
    expect(span(chart)).toEqual([39.5, 20]);
  });

  it('does not select a point after a drag, and does after a click', async () => {
    const { chart } = await mount(
      { pan: {} },
      { viewport: MIDDLE, markers: { selection: 'single' } },
    );
    const click = vi.fn();
    plot(chart).addEventListener('click', click);
    await drag(chart, 0.5, 0.25);
    point(chart, 'click', 0.25);
    expect(click).not.toHaveBeenCalled();
    await drag(chart, 0.5, 0.5);
    point(chart, 'click', 0.5);
    expect(click).toHaveBeenCalledOnce();
  });

  it('stops at the bounds and does nothing with all data shown', async () => {
    const viewport = { ...MIDDLE, bounds: [30, 62] as [number, number] };
    const { chart } = await mount({ pan: {} }, { viewport });
    await drag(chart, 0.9, 0.1);
    expect(span(chart)).toEqual([42, 20]);
    const full = await mount({ pan: { overscroll: 0.5 } });
    await drag(full.chart, 0.9, 0.1);
    expect(full.chart.viewport).toBeUndefined();
    expect(full.log).toEqual([]);
  });

  it('offers the grab cursor and no text selection on the plot', async () => {
    const { chart } = await mount({ pan: {} }, { viewport: MIDDLE });
    expect(plot(chart).style.cursor).toBe('grab');
    expect(plot(chart).style.userSelect).toBe('none');
  });
});

describe('LINE-A10-F04 box zoom', () => {
  it('zooms to the band dragged with Shift, either way round', async () => {
    const { chart, log, details } = await mount(
      { box: {}, pan: {} },
      { viewport: MIDDLE },
    );
    await drag(chart, 0.75, 0.25, { shiftKey: true });
    expect(span(chart)).toEqual([44.5, 10]);
    expect(log).toEqual(['box-zoom']);
    expect(details['box-zoom']).toMatchObject({
      pixels: {
        from: box(chart).left + 0.25 * box(chart).width,
        to: box(chart).left + 0.75 * box(chart).width,
      },
      x: ['c45', 'c54'],
    });
    expect(band(chart)).toBeNull();
  });

  it('pans with a plain drag beside it, unless the modifier is none', async () => {
    const { chart, log } = await mount(
      { box: { modifierKey: 'none' }, pan: {} },
      { viewport: MIDDLE },
    );
    await drag(chart, 0.25, 0.75);
    expect(log).toEqual(['box-zoom']);
    expect(span(chart)).toEqual([44.5, 10]);
  });

  it('holds a band that leaves the plot and ignores a tiny one', async () => {
    const { chart, log } = await mount({ box: {} }, { viewport: MIDDLE });
    await drag(chart, 0.5, 0.505, { shiftKey: true });
    expect(log).toEqual([]);
    await drag(chart, 0.5, 3, { shiftKey: true });
    expect(span(chart)).toEqual([49.5, 10]);
  });

  it('draws a band hidden from readers that Escape drops', async () => {
    const { chart, log } = await mount({ box: {} }, { viewport: MIDDLE });
    point(chart, 'pointerdown', 0.25, { shiftKey: true });
    point(chart, 'pointermove', 0.75);
    expect(band(chart)!.getAttribute('aria-hidden')).toBe('true');
    const escape = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });
    document.body.dispatchEvent(escape);
    expect(escape.defaultPrevented).toBe(true);
    expect(band(chart)).toBeNull();
    point(chart, 'pointerup', 0.75);
    await settle(chart);
    expect(span(chart)).toEqual([39.5, 20]);
    expect(log).toEqual([]);
  });

  it('LINE-A10-F07 widens a band below minRange around its middle', async () => {
    const { chart, log } = await mount(
      { box: {}, minRange: 16 },
      { viewport: MIDDLE },
    );
    await drag(chart, 0.2, 0.3, { shiftKey: true });
    // The middle of the band is at 44.5.
    expect(span(chart)).toEqual([36.5, 16]);
    expect(log).toEqual(['zoom-limit', 'box-zoom']);
  });
});

describe('LINE-A10-F07 overscroll', () => {
  const zoom = { pan: { overscroll: 0.25 } };
  const viewport = { ...MIDDLE, bounds: [39.5, 70] as [number, number] };
  const first = (chart: WarLineChart) =>
    Number(root(chart).querySelector('.axis-x text')!.textContent.slice(1));

  function setReducedMotion(isReduced: boolean) {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: isReduced,
    } as MediaQueryList);
  }

  it('shows past the bounds while dragged and springs back', async () => {
    setReducedMotion(false);
    const { chart } = await mount(zoom, { viewport });
    point(chart, 'pointerdown', 0.25);
    point(chart, 'pointermove', 0.9);
    await settle(chart);
    // The window stays inside the bounds; only the drawing moves.
    expect(span(chart)).toEqual([39.5, 20]);
    expect(first(chart)).toBeLessThan(40);
    point(chart, 'pointerup', 0.9);
    await vi.waitFor(() => expect(first(chart)).toBe(40), { timeout: 300 });
  });

  it('returns at once with reduced motion', async () => {
    setReducedMotion(true);
    const { chart } = await mount(zoom, { viewport });
    point(chart, 'pointerdown', 0.25);
    point(chart, 'pointermove', 0.9);
    await settle(chart);
    point(chart, 'pointerup', 0.9);
    await settle(chart);
    expect(first(chart)).toBe(40);
  });
});
