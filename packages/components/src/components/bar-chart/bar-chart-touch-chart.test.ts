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
