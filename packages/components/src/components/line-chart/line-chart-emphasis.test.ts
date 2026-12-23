import { afterEach, describe, expect, it } from 'vitest';
import './full.js';
import type { WarLineChart } from './war-line-chart.js';

const data = [
  { category: 'Jan', a: 3, b: 6 },
  { category: 'Feb', a: 8, b: 2 },
];
async function mount(emphasis?: Record<string, unknown>) {
  const chart = document.createElement('war-line-chart');
  const focus: (string | null)[] = [];
  chart.addEventListener('war-series-focus', (e) =>
    focus.push((e as CustomEvent<{ seriesId: string | null }>).detail.seriesId),
  );
  Object.assign(chart, {
    label: 'Sales',
    width: 420,
    animation: false,
    data,
    emphasis,
    series: [
      { id: 'a', yField: 'a', area: true },
      { id: 'b', yField: 'b', area: true },
    ],
  });
  document.body.append(chart);
  await chart.updateComplete;
  return { chart, focus };
}
const find = <T extends Element>(chart: WarLineChart, selector: string) =>
  chart.shadowRoot!.querySelector<T>(selector)!;
const fill = (chart: WarLineChart, id: string) =>
  find<SVGGElement>(chart, `g[data-fill="${id}"]`);
const point = (node: Element, type: string, pointerType = 'mouse') => {
  const event = new Event(type, { bubbles: true, composed: true });
  Object.assign(event, { pointerType, relatedTarget: null });
  node.dispatchEvent(event);
};
afterEach(() => (document.body.innerHTML = ''));

describe('fill emphasis', () => {
  it('LINE-A04-F23 the plot hover dims the other fills and restores them', async () => {
    const { chart, focus } = await mount({
      dimOpacity: 0.1,
      activeOpacity: 0.8,
    });
    const own = fill(chart, 'a').querySelector('path')!.style.fillOpacity;
    point(fill(chart, 'a').querySelector('path')!, 'pointermove');
    await chart.updateComplete;
    expect(fill(chart, 'b').style.opacity).toBe('0.1');
    expect(fill(chart, 'a').querySelector('path')!.style.fillOpacity).toBe(
      '0.8',
    );
    point(fill(chart, 'a').querySelector('path')!, 'pointerout');
    await chart.updateComplete;
    expect(fill(chart, 'b').style.opacity).toBe('');
    expect(fill(chart, 'a').querySelector('path')!.style.fillOpacity).toBe(own);
    expect(focus).toEqual(['a', null]);
  });

  it('LINE-A04-F23 keyboard focus of a legend item does the same', async () => {
    const { chart, focus } = await mount({ activeOpacity: 0.8 });
    find(chart, '.legend-item').dispatchEvent(new Event('focus'));
    await chart.updateComplete;
    expect(fill(chart, 'a').querySelector('path')!.style.fillOpacity).toBe(
      '0.8',
    );
    expect(focus).toEqual(['a']);
  });

  it('LINE-A04-F23 a tap switches the focus on and off', async () => {
    const { chart, focus } = await mount({});
    for (let i = 0; i < 2; i += 1) {
      point(fill(chart, 'b').querySelector('path')!, 'pointerdown', 'touch');
      await chart.updateComplete;
    }
    expect(focus).toEqual(['b', null]);
  });

  it('LINE-A04-F23 without the option the plot hover changes nothing', async () => {
    const { chart, focus } = await mount();
    point(fill(chart, 'a').querySelector('path')!, 'pointermove');
    await chart.updateComplete;
    expect(fill(chart, 'b').classList.contains('dimmed')).toBe(false);
    expect(focus).toEqual([]);
  });
});
