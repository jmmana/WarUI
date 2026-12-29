import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import './full.js';
import type { WarLineChart } from './war-line-chart.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

const data = Array.from({ length: 101 }, (_, i) => ({
  category: `c${i}`,
  value: i % 10,
}));

async function mount(wheel: object) {
  const chart: WarLineChart = document.createElement('war-line-chart');
  Object.assign(chart, {
    label: 'Sales',
    width: 600,
    data,
    zoom: { wheel },
  });
  document.body.append(chart);
  await chart.updateComplete;
  await Promise.resolve();
  await chart.updateComplete;
  return chart;
}

const plot = (chart: WarLineChart) =>
  chart.shadowRoot!.querySelector('svg[part="svg"]')!;
const hint = (chart: WarLineChart) =>
  chart.shadowRoot!.querySelector('.zoom-hint');

/** True when the chart took the wheel. */
function turn(chart: WarLineChart, init: WheelEventInit = {}) {
  const event = new WheelEvent('wheel', {
    bubbles: true,
    cancelable: true,
    composed: true,
    deltaY: -100,
    ...init,
  });
  // happy-dom leaves the pointer and the keys out of a wheel event.
  for (const [name, value] of Object.entries({
    clientX: 300,
    clientY: 100,
    ctrlKey: !!init.ctrlKey,
    metaKey: !!init.metaKey,
  }))
    Object.defineProperty(event, name, { value });
  plot(chart).dispatchEvent(event);
  return event.defaultPrevented;
}

describe('LINE-A10-F21 scroll-safe wheel gating', () => {
  it('always zooms unless asked otherwise', async () => {
    const chart = await mount({});
    expect(turn(chart)).toBe(true);
    expect(hint(chart)).toBeNull();
  });

  it('leaves a plain wheel to the page and hints for 1.5 s', async () => {
    const chart = await mount({ requireModifier: true });
    expect(hint(chart)!.getAttribute('role')).toBe('status');
    expect(hint(chart)!.textContent).toBe('');
    vi.useFakeTimers();
    expect(turn(chart)).toBe(false);
    expect(hint(chart)!.textContent).toBe('Use Ctrl + scroll to zoom');
    vi.advanceTimersByTime(1500);
    expect(hint(chart)!.textContent).toBe('');
    vi.advanceTimersByTime(4000);
    turn(chart);
    expect(hint(chart)!.textContent).toBe('');
    vi.advanceTimersByTime(1100);
    turn(chart);
    expect(hint(chart)!.textContent).not.toBe('');
  });

  it('zooms with Ctrl, Cmd or a trackpad pinch', async () => {
    const chart = await mount({ activation: 'modifier' });
    expect(turn(chart, { ctrlKey: true, deltaY: -4 })).toBe(true);
    expect(turn(chart, { metaKey: true })).toBe(true);
  });

  it('holds Ctrl at a limit, so the page is not zoomed', async () => {
    const chart = await mount({ activation: 'modifier' });
    expect(turn(chart, { ctrlKey: true, deltaY: 100 })).toBe(true);
  });

  it('after a click, until the pointer leaves', async () => {
    const chart = await mount({ activation: 'after-click' });
    expect(turn(chart)).toBe(false);
    plot(chart).dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, composed: true }),
    );
    expect(hint(chart)!.textContent).toBe('');
    expect(turn(chart)).toBe(true);
    chart.dispatchEvent(new PointerEvent('pointerleave'));
    expect(turn(chart)).toBe(false);
  });

  it('while the chart has the focus', async () => {
    const chart = await mount({ activation: 'after-focus' });
    expect(turn(chart)).toBe(false);
    (plot(chart) as SVGSVGElement).focus();
    expect(turn(chart)).toBe(true);
  });

  it('takes an own hint text, or none', async () => {
    const own = await mount({ requireModifier: true, hintText: 'Hold Ctrl' });
    turn(own);
    expect(hint(own)!.textContent).toBe('Hold Ctrl');
    const quiet = await mount({ requireModifier: true, hint: false });
    expect(turn(quiet)).toBe(false);
    expect(hint(quiet)).toBeNull();
  });
});
