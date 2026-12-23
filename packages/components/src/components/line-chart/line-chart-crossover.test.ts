import { afterEach, describe, expect, it } from 'vitest';
import './war-line-chart.js';
import './full.js';
import type { WarLineChart } from './war-line-chart.js';

const make = (a: (number | null)[], b: number[]) =>
  a.map((value, i) => ({ category: `c${i}`, a: value, b: b[i] }));

interface Crossover {
  seriesId: string;
  targetId: string;
  positions: { index: number; x: number }[];
}

async function mount(data: unknown[]) {
  const seen: Crossover[] = [];
  const chart = document.createElement('war-line-chart');
  chart.addEventListener('war-crossover', (e) =>
    seen.push((e as CustomEvent<Crossover>).detail),
  );
  Object.assign(chart, {
    label: 'Sales',
    width: 420,
    animation: false,
    data,
    series: [
      {
        id: 'a',
        yField: 'a',
        area: {
          between: 'b',
          signed: {
            above: 'var(--war-color-success)',
            below: 'var(--war-color-danger)',
          },
        },
      },
      { id: 'b', yField: 'b' },
    ],
  });
  document.body.append(chart);
  await chart.updateComplete;
  return { chart, seen };
}
const regions = (chart: WarLineChart) =>
  [...chart.shadowRoot!.querySelectorAll('path.area')].map((p) =>
    p.getAttribute('data-region'),
  );

describe('fill between series', () => {
  afterEach(() => document.body.replaceChildren());

  it('LINE-A04-F14 draws one path per region', async () => {
    const { chart } = await mount(make([3, 6, 2, 6], [4, 4, 4, 4]));
    // Grouped by side; "above" means this series is over the other.
    expect(regions(chart)).toEqual(['above', 'above', 'below', 'below']);
  });

  it('LINE-A04-F14 keeps every region its own shape when fills move', async () => {
    const { chart } = await mount(make([3, 6, 2, 6], [4, 4, 4, 4]));
    const read = () =>
      [...chart.shadowRoot!.querySelectorAll('path.area')].map((p) =>
        p.getAttribute('d'),
      );
    const still = read();
    Object.assign(chart, { animation: true });
    await chart.updateComplete;
    await new Promise((r) => setTimeout(r, 900));
    expect(new Set(read()).size).toBe(4);
    expect(read()).toEqual(still);
  });

  it('LINE-A04-F14 reports where the series cross, once per drawing of new values', async () => {
    const { chart, seen } = await mount(make([3, 5, 5, 1], [4, 4, 4, 4]));
    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatchObject({ seriesId: 'a', targetId: 'b' });
    expect(seen[0]!.positions.map((p) => p.index)).toEqual([0.5, 2.25]);
    expect(seen[0]!.positions[0]!.x).toBeGreaterThan(0);
    chart.requestUpdate();
    await chart.updateComplete;
    expect(seen).toHaveLength(1);
    chart.data = make([5, 5, 5, 5], [4, 4, 4, 4]);
    await chart.updateComplete;
    expect(seen).toHaveLength(2);
    expect(seen[1]!.positions).toEqual([]);
    expect(regions(chart)).toEqual(['above']);
  });

  it('LINE-A04-F14 counts a touch as a crossing only when the sides change', async () => {
    const touch = await mount(make([3, 4, 3], [4, 4, 4]));
    expect(touch.seen[0]!.positions).toEqual([]);
    const through = await mount(make([3, 4, 5], [4, 4, 4]));
    expect(through.seen[0]!.positions.map((p) => p.index)).toEqual([1]);
    const gap = await mount(make([3, null, 5], [4, 4, 4]));
    expect(gap.seen[0]!.positions).toEqual([]);
  });
});
