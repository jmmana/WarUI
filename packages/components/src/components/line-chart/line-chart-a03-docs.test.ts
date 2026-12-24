import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import './full.js';
import type { WarLineChart } from './war-line-chart.js';

afterEach(() => document.body.replaceChildren());

/** A chart of its own, with the given properties, after its first update. */
async function mount(props: Partial<WarLineChart>): Promise<WarLineChart> {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, { label: 'Sales', width: 600, ...props });
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}

const rows = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    category: `${i}`,
    value: 50 + 40 * Math.sin(i / 7),
  }));

describe('line chart documented behaviour (A03)', () => {
  it('LINE-A03-F17 builds the colour legend from the stops of the line', async () => {
    const chart = await mount({
      data: rows(4),
      series: [
        {
          id: 'v',
          name: 'Net',
          yField: 'value',
          stroke: {
            valueLegend: true,
            valueGradient: [
              { value: 90, color: 'var(--war-color-danger)' },
              { value: 10, color: 'var(--war-color-primary)' },
            ],
          },
        },
      ],
    });
    const key = chart.shadowRoot!.querySelector('.legend-scale')!;
    expect(key.textContent.replace(/\s+/g, ' ').trim()).toBe('Net: 10 90');
    expect(key.querySelector('.swatch-scale')!.getAttribute('style')).toBe(
      'background:linear-gradient(to right,var(--war-color-primary) 0%,var(--war-color-danger) 100%)',
    );
  });

  it('LINE-A03-F06 draws 10,000 natural spline points in linear time', async () => {
    const data = rows(10_000);
    const start = performance.now();
    const chart = await mount({
      data,
      curve: 'natural',
      markers: { visible: false },
    });
    expect(chart.shadowRoot!.querySelector('path.line')).toBeTruthy();
    // jsdom is several times slower than a browser, where the budget is 1 s.
    expect(performance.now() - start).toBeLessThan(10_000);
  });

  it('LINE-A03-F21 draws 10,000 styled segments, calling once for each', async () => {
    const segment = vi.fn(() => undefined);
    const data = rows(10_001);
    const start = performance.now();
    const chart = await mount({
      data,
      markers: { visible: false },
      series: [{ yField: 'value', stroke: { segment } }],
    });
    expect(chart.shadowRoot!.querySelectorAll('line.segment')).toHaveLength(
      10_000,
    );
    expect(performance.now() - start).toBeLessThan(20_000);
    expect(segment).toHaveBeenCalledTimes(10_000);
  });
});
