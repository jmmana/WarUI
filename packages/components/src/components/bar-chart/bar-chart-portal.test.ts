import { afterEach, describe, expect, it } from 'vitest';
import { all, fire, mount } from './bar-chart-test-kit.js';

afterEach(() => document.body.replaceChildren());
const hover = async (chart: Awaited<ReturnType<typeof mount>>) => {
  await fire(chart, all(chart, '.bar')[0]!, new Event('pointerenter'));
};

describe('tooltip portal', () => {
  it('appendTo body renders outside the chart with zIndex and className, and cleans up', async () => {
    const chart = await mount({
      tooltipOptions: { appendTo: 'body', zIndex: 2000, className: 'mine' },
    });
    await hover(chart);
    expect(all(chart, '.tooltip')).toHaveLength(0);
    const host = document.body.querySelector<HTMLElement>(
      '[data-war-bar-chart-tooltip]',
    )!;
    expect(host.parentElement).toBe(document.body);
    expect(host.style.zIndex).toBe('2000');
    const tip = host.shadowRoot!.querySelector('.tooltip')!;
    expect(tip.classList.contains('mine')).toBe(true);
    expect(tip.textContent).toContain('Jan');
    chart.hover = undefined;
    await fire(chart, all(chart, '.bar')[0]!, new Event('pointerleave'));
    chart.remove();
    expect(
      document.body.querySelector('[data-war-bar-chart-tooltip]'),
    ).toBeNull();
  });
  it('appendTo an element uses that element; chart keeps it inside', async () => {
    const holder = document.createElement('div');
    document.body.append(holder);
    const chart = await mount({ tooltipOptions: { appendTo: holder } });
    await hover(chart);
    expect(holder.querySelector('[data-war-bar-chart-tooltip]')).not.toBeNull();
    const inside = await mount({
      tooltipOptions: { appendTo: 'chart', className: 'in' },
    });
    await hover(inside);
    expect(all(inside, '.tooltip.in')).toHaveLength(1);
  });
});

describe('synchronized tooltips', () => {
  it('hovering one chart shows the same category in the other, by name or by index', async () => {
    const a = await mount({ sync: { group: 'g', match: 'categoryKey' } });
    const b = await mount({
      sync: { group: 'g' },
      data: [
        { month: 'Mar', sales: 1 },
        { month: 'Jan', sales: 2 },
        { month: 'Feb', sales: 3 },
      ],
    });
    const seen: unknown[] = [];
    b.addEventListener('war-sync-hover', (e) =>
      seen.push((e as CustomEvent<unknown>).detail),
    );
    await hover(a);
    await b.updateComplete;
    expect(all(b, '.tooltip')[0]!.textContent).toContain('Jan');
    expect(seen).toEqual([{ category: 'Jan', index: 1 }]);
    const c = await mount({ sync: { group: 'i', match: 'index' } });
    const d = await mount({
      sync: { group: 'i', match: 'index' },
      data: [
        { month: 'X', sales: 1 },
        { month: 'Y', sales: 2 },
        { month: 'Z', sales: 3 },
      ],
    });
    await hover(c);
    await d.updateComplete;
    expect(all(d, '.tooltip')[0]!.textContent).toContain('X');
  });
  it('showTooltips false reports without opening a tooltip; other groups are independent', async () => {
    const a = await mount({ sync: { group: 'q' } });
    const quiet = await mount({ sync: { group: 'q', showTooltips: false } });
    const other = await mount({ sync: { group: 'z' } });
    await hover(a);
    await quiet.updateComplete;
    expect(all(quiet, '.tooltip')).toHaveLength(0);
    expect(all(other, '.tooltip')).toHaveLength(0);
  });
});
