import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { all, mount } from './bar-chart-test-kit.js';
import type { WarBarChart } from './war-bar-chart.js';

beforeEach(() =>
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] }),
);
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

const send = async (
  chart: WarBarChart,
  type: string,
  x: number,
  y: number,
  pointerType = 'touch',
) => {
  const svg = chart.shadowRoot!.querySelector('svg[part=svg]')!;
  const event = new Event(type, { bubbles: true });
  Object.assign(event, { clientX: x, clientY: y, pointerType, pointerId: 1 });
  svg.dispatchEvent(event);
  await chart.updateComplete;
};
const centre = (chart: WarBarChart, i: number) => {
  const plot = chart.getPlotArea();
  return {
    x: plot.x + (plot.width / 3) * (i + 0.5),
    y: chart.valueToPixel(0) - 8,
  };
};
const tipOpen = (chart: WarBarChart) => all(chart, '.tooltip').length > 0;

describe('touch in the chart', () => {
  it('hoverThenClick: the first tap shows the tooltip, the second selects; events carry pointerType', async () => {
    const chart = await mount({
      touch: { tapMode: 'hoverThenClick' },
      selectionMode: 'single',
    });
    const clicks: { pointerType?: string }[] = [];
    chart.addEventListener('war-bar-click', (e) =>
      clicks.push((e as CustomEvent<{ pointerType?: string }>).detail),
    );
    const { x, y } = centre(chart, 1);
    await send(chart, 'pointerdown', x, y);
    await send(chart, 'pointerup', x, y);
    expect(tipOpen(chart)).toBe(true);
    expect(clicks).toHaveLength(0);
    await send(chart, 'pointerdown', x, y);
    await send(chart, 'pointerup', x, y);
    expect(clicks).toHaveLength(1);
    expect(clicks[0]!.pointerType).toBe('touch');
    expect(chart.selectedKeys).toHaveLength(1);
  });
  it('a vertical drag is a scroll and shows nothing', async () => {
    const chart = await mount({ touch: { scrollTolerancePx: 10 } });
    const { x, y } = centre(chart, 0);
    await send(chart, 'pointerdown', x, y);
    await send(chart, 'pointermove', x, y + 40);
    await send(chart, 'pointerup', x, y + 40);
    expect(tipOpen(chart)).toBe(false);
  });
  it('long press shows the tooltip after the hold; scrub follows the finger and blocks scrolling', async () => {
    const chart = await mount({
      tooltipOptions: { touch: { mode: 'longPress', longPressMs: 300 } },
    });
    const { x, y } = centre(chart, 2);
    await send(chart, 'pointerdown', x, y);
    vi.advanceTimersByTime(350);
    await chart.updateComplete;
    expect(tipOpen(chart)).toBe(true);
    const scrub = await mount({ tooltipOptions: { touch: { mode: 'scrub' } } });
    expect(scrub.hasAttribute('data-touch-scrub')).toBe(true);
    const a = centre(scrub, 0);
    const b = centre(scrub, 2);
    await send(scrub, 'pointerdown', a.x, a.y);
    await send(scrub, 'pointermove', b.x, b.y);
    expect(all(scrub, '.tooltip')[0]!.textContent).toContain('Mar');
    await send(scrub, 'pointerup', b.x, b.y);
    expect(tipOpen(scrub)).toBe(false);
  });
  it('mouse input is untouched and reports pointerType mouse', async () => {
    const chart = await mount({ touch: {} });
    const clicks: { pointerType?: string }[] = [];
    chart.addEventListener('war-bar-click', (e) =>
      clicks.push((e as CustomEvent<{ pointerType?: string }>).detail),
    );
    await send(chart, 'pointerdown', 5, 5, 'mouse');
    all(chart, '.bar')[0]!.dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );
    expect(clicks[0]!.pointerType).toBe('mouse');
  });
});

describe('brush selection', () => {
  const drag = async (
    chart: WarBarChart,
    a: { x: number; y: number },
    b: { x: number; y: number },
  ) => {
    await send(chart, 'pointerdown', a.x, a.y, 'mouse');
    await send(chart, 'pointermove', b.x, b.y, 'mouse');
    await send(chart, 'pointerup', b.x, b.y, 'mouse');
  };
  it('selects the bars under the dragged range and reports brush-end once', async () => {
    const chart = await mount({
      brush: { enabled: true, mode: 'x' },
      selectionMode: 'multiple',
    });
    const ends: { keys: string[]; range: { categories: number[] } }[] = [];
    chart.addEventListener('war-brush-end', (e) =>
      ends.push((e as CustomEvent<(typeof ends)[number]>).detail),
    );
    const a = centre(chart, 0);
    const b = centre(chart, 1);
    await drag(chart, a, b);
    expect(ends).toHaveLength(1);
    expect(ends[0]!.keys).toEqual(['Jan|Value', 'Feb|Value']);
    expect(ends[0]!.range.categories).toEqual([0, 1]);
    expect(chart.selectedKeys).toEqual(['Jan|Value', 'Feb|Value']);
    expect(all(chart, '.select-brush')).toHaveLength(0);
  });
  it('live reports while dragging; short drags do nothing; disabled brush is inert', async () => {
    const chart = await mount({
      brush: { enabled: true, live: true, minDragPx: 20 },
      selectionMode: 'multiple',
    });
    const live: unknown[] = [];
    chart.addEventListener('war-brush', (e) =>
      live.push((e as CustomEvent<unknown>).detail),
    );
    const a = centre(chart, 0);
    await send(chart, 'pointerdown', a.x, a.y, 'mouse');
    await send(chart, 'pointermove', a.x + 5, a.y, 'mouse');
    expect(live).toHaveLength(0);
    await send(chart, 'pointermove', a.x + 120, a.y, 'mouse');
    expect(live.length).toBeGreaterThan(0);
    expect(all(chart, '.select-brush')).toHaveLength(1);
    await send(chart, 'pointerup', a.x + 120, a.y, 'mouse');
    const off = await mount({ selectionMode: 'multiple' });
    await drag(off, centre(off, 0), centre(off, 2));
    expect(off.selectedKeys).toEqual([]);
  });
});
