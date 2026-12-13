import { afterEach, describe, expect, it } from 'vitest';
import { mount } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());
const xs = (c: HTMLElement) =>
  [...c.shadowRoot!.querySelectorAll('.value-tick')].map((n) =>
    Number(n.getAttribute('y')),
  );

describe('reversed value axis and auto direction', () => {
  it('valueAxisReversed flips the tick order', async () => {
    const a = await mount();
    const b = await mount({ valueAxisReversed: true });
    expect(xs(a)[0]! > xs(a).at(-1)!).toBe(true);
    expect(xs(b)[0]! < xs(b).at(-1)!).toBe(true);
  });
  it("auto follows the container's CSS direction", async () => {
    const ltr = await mount({
      orientation: 'horizontal',
      textDirection: 'auto',
    });
    const rtl = await mount({
      orientation: 'horizontal',
      textDirection: 'auto',
    });
    rtl.style.direction = 'rtl';
    rtl.requestUpdate();
    await rtl.updateComplete;
    const bar = (c: HTMLElement) =>
      Number(c.shadowRoot!.querySelector('.bar')!.getAttribute('x'));
    expect(bar(rtl)).toBeGreaterThan(bar(ltr));
  });
});

describe('runtime orientation switch', () => {
  it('re-lays out in place, fires one event and keeps the selection', async () => {
    const chart = await mount({
      selectionMode: 'single',
      selectedKeys: ['Feb'],
    });
    const events: unknown[] = [];
    chart.addEventListener('war-orientation-change', (e) =>
      events.push((e as CustomEvent<unknown>).detail),
    );
    const root = chart.shadowRoot!.firstElementChild;
    expect(chart.setOption('orientation', 'horizontal')).toBe(true);
    await chart.updateComplete;
    expect(events).toEqual([{ previous: 'vertical', next: 'horizontal' }]);
    expect(chart.selectedKeys).toEqual(['Feb']);
    expect(chart.shadowRoot!.firstElementChild).toBe(root);
    expect(chart.setOption('nope', 1)).toBe(false);
  });
});

describe('pixel snapping', () => {
  it('snaps bar edges to device pixels and honours an override ratio', async () => {
    const data = [
      { month: 'a', sales: 33.3 },
      { month: 'b', sales: 71.7 },
      { month: 'c', sales: 12.1 },
    ];
    const chart = await mount({
      data,
      pixelSnap: true,
      pixelRatio: 2,
      width: 437,
    });
    expect(chart.effectivePixelRatio).toBe(2);
    const rects = [...chart.shadowRoot!.querySelectorAll('.bar')].map(
      (b) => b.getAttribute('d') ?? '',
    );
    const nums = rects
      .join(' ')
      .match(/-?\d+(\.\d+)?/g)!
      .map(Number);
    expect(nums.every((n) => Math.abs(n * 2 - Math.round(n * 2)) < 1e-6)).toBe(
      true,
    );
  });
});
