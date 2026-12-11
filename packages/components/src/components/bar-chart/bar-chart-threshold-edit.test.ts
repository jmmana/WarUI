import { afterEach, describe, expect, it, vi } from 'vitest';
import { all, mount } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());

const line = {
  id: 'target',
  value: 60,
  colorBars: true,
  label: { text: 'Target' },
};
const open = (thresholdLines: object = { editable: true }) =>
  mount({
    data: [
      { month: 'a', sales: 40 },
      { month: 'b', sales: 80 },
      { month: 'c', sales: 65 },
    ],
    referenceLines: [line],
    thresholdLines,
  });
const handle = (chart: Awaited<ReturnType<typeof open>>) =>
  all(chart, '.reference')[0]!;
const key = (
  chart: Awaited<ReturnType<typeof open>>,
  name: string,
  shiftKey = false,
) =>
  handle(chart).dispatchEvent(
    new KeyboardEvent('keydown', { key: name, shiftKey, bubbles: true }),
  );

describe('threshold editing', () => {
  it('exposes a focusable slider handle only when editable', async () => {
    const chart = await open();
    expect(handle(chart).getAttribute('role')).toBe('slider');
    expect(handle(chart).getAttribute('tabindex')).toBe('0');
    expect(handle(chart).getAttribute('aria-valuenow')).toBe('60');
    const fixed = await open({});
    expect(handle(fixed).getAttribute('role')).toBeNull();
  });
  it('arrow keys move by step, shift by ten, and fire change plus end per press', async () => {
    const chart = await open({ editable: true, step: 2 });
    const change = vi.fn();
    const end = vi.fn();
    chart.addEventListener('war-threshold-change', change);
    chart.addEventListener('war-threshold-change-end', end);
    key(chart, 'ArrowUp');
    expect(chart.referenceLines![0]!.value).toBe(62);
    key(chart, 'ArrowDown', true);
    expect(chart.referenceLines![0]!.value).toBe(42);
    expect(change).toHaveBeenCalledTimes(2);
    expect(end).toHaveBeenCalledTimes(2);
  });
  it('setThreshold updates the line and the bar encoding, clamped to the axis domain', async () => {
    const chart = await open();
    const before = all(chart, '.bar').map((b) => b.getAttribute('style'));
    expect(chart.setThreshold('target', 70)).toBe(70);
    await chart.updateComplete;
    expect(all(chart, '.bar').map((b) => b.getAttribute('style'))).not.toEqual(
      before,
    );
    const high = chart.setThreshold('target', 100000)!;
    expect(high).toBeLessThan(100000);
    expect(chart.setThreshold('target', -100000)!).toBeGreaterThanOrEqual(0);
  });
  it('snap true moves the value to the nearest data value', async () => {
    const chart = await open({ editable: true, snap: true });
    expect(chart.setThreshold('target', 77)).toBe(80);
    expect(chart.setThreshold('target', 50)).toBe(40);
  });
  it('drag fires change while moving and the end event once', async () => {
    const chart = await open();
    const change = vi.fn();
    const end = vi.fn();
    chart.addEventListener('war-threshold-change', change);
    chart.addEventListener('war-threshold-change-end', end);
    const press = new Event('pointerdown', { bubbles: true, cancelable: true });
    Object.assign(press, { clientX: 0, clientY: 100 });
    handle(chart).dispatchEvent(press);
    for (const y of [90, 80, 70]) {
      const move = new Event('pointermove');
      Object.assign(move, { clientX: 0, clientY: y });
      window.dispatchEvent(move);
    }
    window.dispatchEvent(new Event('pointerup'));
    window.dispatchEvent(new Event('pointerup'));
    expect(change).toHaveBeenCalledTimes(3);
    expect(end).toHaveBeenCalledTimes(1);
  });
});
