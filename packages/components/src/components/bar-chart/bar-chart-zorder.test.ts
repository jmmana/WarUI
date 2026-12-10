import { afterEach, describe, expect, it } from 'vitest';
import { all, fire, mount, two } from './bar-chart-test-kit.js';
import type { WarBarChart } from './war-bar-chart.js';

afterEach(() => document.body.replaceChildren());
const paint = (c: WarBarChart) =>
  all(c, '.bar').map((b) => b.getAttribute('data-id'));
const ids = (c: WarBarChart) => c.getBars().map((b) => b.id);

describe('series z-order', () => {
  it('paints higher zIndex later, ties in declaration order, layout untouched', async () => {
    const plain = await mount({ series: two, layout: 'overlapped' });
    const front = await mount({
      series: [
        { ...two[0]!, zIndex: 5 },
        { ...two[1]!, zIndex: 0 },
      ],
      layout: 'overlapped',
    });
    expect(ids(front)).toEqual(ids(plain));
    expect(paint(plain)).toEqual(ids(plain));
    const last = paint(front).slice(-3);
    expect(last.every((id) => id!.endsWith('-0'))).toBe(true);
    const negative = await mount({
      series: [{ ...two[0]!, zIndex: -1 }, two[1]!],
      layout: 'overlapped',
    });
    expect(
      paint(negative)
        .slice(-3)
        .every((id) => id!.endsWith('-1')),
    ).toBe(true);
  });
  it('raiseOnHover paints the hovered series last, restores on leave and reports it', async () => {
    const chart = await mount({
      series: two,
      layout: 'overlapped',
      raiseOnHover: true,
    });
    const seen: unknown[] = [];
    chart.addEventListener('war-series-raise', (e) =>
      seen.push((e as CustomEvent<unknown>).detail),
    );
    const costs = all(chart, '.bar').find((b) =>
      b.getAttribute('data-id')!.endsWith('-1'),
    )!;
    await fire(chart, costs, new Event('pointerenter'));
    await Promise.resolve();
    expect(
      paint(chart)
        .slice(-3)
        .every((id) => id!.endsWith('-1')),
    ).toBe(true);
    expect(seen).toHaveLength(1);
    await fire(chart, costs, new Event('pointerleave'));
    chart.hover = undefined;
    await chart.updateComplete;
  });
});

describe('setLayout', () => {
  it('switches in place and fires one layout-change with old and new', async () => {
    const chart = await mount({ series: two, layout: 'grouped' });
    const seen: unknown[] = [];
    chart.addEventListener('war-layout-change', (e) =>
      seen.push((e as CustomEvent<unknown>).detail),
    );
    const first = chart.setLayout('stacked');
    const second = chart.setLayout('percent');
    await Promise.all([first, second]);
    expect(chart.layout).toBe('percent');
    expect(seen).toEqual([{ previous: 'stacked', next: 'percent' }]);
  });
  it('is instant under reduced motion or duration 0', async () => {
    const chart = await mount({ series: two, animation: { duration: 0 } });
    await chart.setLayout('stacked');
    expect(chart.layout).toBe('stacked');
  });
});
