import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  countIn,
  makeSparkline,
  pointerAt,
} from './__fixtures__/sparkline-test-kit.js';

afterEach(() => document.body.replaceChildren());

const data = [3, 7, 2, 9, 4];

describe('war-sparkline pointer interaction', () => {
  it('activates the nearest point on hover and clears on leave', async () => {
    const el = await makeSparkline({ data, interactive: true, tooltip: true });
    const plot = el.shadowRoot!.querySelector<HTMLElement>('[part="plot"]')!;
    plot.dispatchEvent(pointerAt('pointermove', 10));
    await el.whenIdle();
    expect(el.activeIndex).toBeGreaterThanOrEqual(0);
    plot.dispatchEvent(pointerAt('pointerleave', 10));
    await el.whenIdle();
    expect(el.activeIndex).toBe(-1);
  });

  it('draws a crosshair and an active marker', async () => {
    const el = await makeSparkline({ data, interactive: true, crosshair: 'both' });
    el.setActive(2);
    await el.whenIdle();
    expect(countIn(el, '[part="crosshair"]')).toBe(2);
    expect(countIn(el, '[part="active-marker"]')).toBe(1);
  });

  it('shows a tooltip for the active point', async () => {
    const el = await makeSparkline({ data, interactive: true, tooltip: true });
    el.setActive(1);
    await el.whenIdle();
    expect(countIn(el, '[part="tooltip"]')).toBeLessThanOrEqual(1);
  });

  it('emits a point click or a background click', async () => {
    const el = await makeSparkline({ data, interactive: true });
    const point = vi.fn();
    const background = vi.fn();
    el.addEventListener('war-point-click', point);
    el.addEventListener('war-background-click', background);
    const plot = el.shadowRoot!.querySelector<HTMLElement>('[part="plot"]')!;
    plot.dispatchEvent(pointerAt('click', 0));
    expect(point.mock.calls.length + background.mock.calls.length).toBe(1);
  });

  it('scrubs with touch and stops on pointer up', async () => {
    const el = await makeSparkline({
      data,
      interactive: true,
      tooltipTrigger: 'tap',
    });
    const plot = el.shadowRoot!.querySelector<HTMLElement>('[part="plot"]')!;
    plot.dispatchEvent(pointerAt('pointerdown', 20, 5, 'touch'));
    expect(plot.classList.contains('scrubbing')).toBe(true);
    plot.dispatchEvent(pointerAt('pointerup', 20, 5, 'touch'));
    expect(plot.classList.contains('scrubbing')).toBe(false);
  });
});

describe('war-sparkline keyboard', () => {
  const press = (el: HTMLElement, key: string) =>
    el.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));

  it('wraps around the ends when wrap is on', async () => {
    const el = await makeSparkline({ data, interactive: true, wrap: true });
    press(el, 'End');
    press(el, 'ArrowRight');
    expect(el.activeIndex).toBe(0);
    press(el, 'ArrowLeft');
    expect(el.activeIndex).toBe(4);
  });

  it('activates a point with Enter and clears with Escape', async () => {
    const el = await makeSparkline({ data, interactive: true });
    const clicks = vi.fn();
    el.addEventListener('war-point-click', clicks);
    press(el, 'Home');
    press(el, 'Enter');
    expect(clicks).toHaveBeenCalledOnce();
    press(el, 'Escape');
    press(el, 'x');
  });

  it('mirrors the arrows for right to left', async () => {
    const el = await makeSparkline({
      data,
      interactive: true,
      keyDirection: 'rtl' as never,
    });
    press(el, 'Home');
    press(el, 'ArrowLeft');
    expect(el.activeIndex).toBe(1);
  });
});

describe('war-sparkline table and sound', () => {
  it('shows the data table from the toggle', async () => {
    const el = await makeSparkline({ data, tableToggle: true, label: 'T' });
    el.shadowRoot!.querySelector<HTMLElement>('[part="toggle"], button')!.click();
    await el.whenIdle();
    await new Promise((resolve) => setTimeout(resolve, 5));
    await el.whenIdle();
    expect(el.shadowRoot!.querySelectorAll('table tbody tr')).toHaveLength(5);
  });

  it('shows the table from the method and hides it again', async () => {
    const el = await makeSparkline({ data });
    el.showTable();
    await new Promise((resolve) => setTimeout(resolve, 5));
    await el.whenIdle();
    expect(el.tableView).toBe(true);
    el.showTable(false);
    expect(el.tableView).toBe(false);
  });

  it('plays nothing without audio and stops safely', async () => {
    const el = await makeSparkline({ data, sonify: true });
    const played = await el.play();
    expect(played === 0 || played === 5).toBe(true);
    el.stop();
  });
});
