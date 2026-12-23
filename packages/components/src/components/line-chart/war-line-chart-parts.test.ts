import { afterEach, expect, it } from 'vitest';
import './war-line-chart.js';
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

it('draws data that needs shaping, a curve and a gradient once their code arrives', async () => {
  const chart = await mount({
    data: [
      ['Jan', 1],
      ['Feb', 3],
      ['Mar', 2],
    ],
    series: [
      {
        yField: 'y',
        curve: 'monotoneX',
        stroke: {
          threshold: {
            value: 2,
            above: 'var(--war-color-danger)',
            below: 'var(--war-color-primary)',
          },
        },
      },
    ],
  });
  expect(chart.categories).toEqual(['Jan', 'Feb', 'Mar']);
  const path = chart.shadowRoot!.querySelector('path.line')!;
  expect(path.getAttribute('d')).toContain('C');
  expect(path.getAttribute('stroke')).toContain('url(#');
});

it('runs a source once its code arrives', async () => {
  const chart = await mount({
    source: () => Promise.resolve([{ category: 'Jan', value: 1 }]),
  });
  await chart.reload();
  await chart.updateComplete;
  expect(chart.categories).toEqual(['Jan']);
});
