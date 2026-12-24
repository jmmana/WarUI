import { afterEach, describe, expect, it } from 'vitest';
import './war-line-chart.js';
import type { WarLineChart } from './war-line-chart.js';
import { getAxisDomain } from './parts/value-axis-domain.js';
import { getNiceDomain } from './line-chart-scale.js';

afterEach(() => document.body.replaceChildren());

/** A chart of its own, with the given properties, after its parts arrived. */
async function mount(props: Partial<WarLineChart>): Promise<WarLineChart> {
  const chart = document.createElement('war-line-chart');
  const data = [
    { category: 'a', value: 10 },
    { category: 'b', value: 0 },
    { category: 'c', value: 1000 },
  ];
  Object.assign(chart, { label: 'Sales', width: 600, data, ...props });
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}

const all = (chart: WarLineChart, selector: string) => [
  ...chart.shadowRoot!.querySelectorAll(selector),
];

describe('ticks stay inside the domain', () => {
  const cases = [
    ['symlog above zero', [500, 900], { type: 'symlog' }],
    ['symlog below zero', [-900, -500], { type: 'symlog' }],
    ['symlog unrounded', [2000, 90000], { type: 'symlog', nice: false }],
    ['symlog with a min', [1, 900], { type: 'symlog', min: 100 }],
    ['log inside a decade', [12, 14], { type: 'log', nice: false }],
    ['log across one power', [12, 80], { type: 'log', nice: false }],
  ] as const;

  it.each(cases)('%s', (_, values, axis) => {
    const d = getAxisDomain([...values], { ...axis }, 6);
    expect(d.ticks.length).toBeGreaterThanOrEqual(2);
    for (const tick of d.ticks) {
      expect(tick).toBeGreaterThanOrEqual(d.min);
      expect(tick).toBeLessThanOrEqual(d.max);
    }
  });

  it('gives the linear fallback enough decimals', () => {
    const d = getAxisDomain([12, 14], { type: 'log', nice: false }, 5);
    expect(d.ticks).toEqual([12, 12.5, 13, 13.5, 14]);
    expect(d.step).toBe(0.5);
  });
});

describe('a hard bound wins over the data', () => {
  it('on a log axis', () => {
    const d = getAxisDomain([50, 900], { type: 'log', max: 5 }, 6);
    expect([d.min, d.max]).toEqual([1, 5]);
    const low = getAxisDomain([1, 9], { type: 'log', min: 500 }, 6);
    expect(low.min).toBe(500);
  });

  it('on a linear axis', () => {
    expect(getNiceDomain([50, 900], { max: 5 }).max).toBe(5);
    expect(getNiceDomain([1, 9], { min: 500 }).min).toBe(500);
  });
});

describe('LINE-A06-F12 values a log axis cannot place', () => {
  it('drops them by default', async () => {
    const chart = await mount({ yAxis: { type: 'log' } });
    expect(all(chart, '.clamped-mark')).toHaveLength(0);
    expect(all(chart, '[role="alert"]')).toHaveLength(0);
    expect(all(chart, 'circle.marker')).toHaveLength(2);
  });

  it('clamps them to the minimum, with a mark', async () => {
    const chart = await mount({
      yAxis: { type: 'log', nonPositive: 'clamp' },
    });
    expect(all(chart, 'circle.marker')).toHaveLength(3);
    expect(all(chart, '.clamped-mark')).toHaveLength(1);
  });

  it('says so in the chart with `error`', async () => {
    const chart = await mount({
      yAxis: { type: 'log', nonPositive: 'error' },
    });
    expect(all(chart, '[role="alert"]')[0]!.textContent).toContain('log');
    const fine = await mount({
      data: [{ category: 'a', value: 5 }],
      yAxis: { type: 'log', nonPositive: 'error' },
    });
    expect(all(fine, '[role="alert"]')).toHaveLength(0);
  });

  it('states the scale and base in the description', async () => {
    const chart = await mount({ yAxis: { type: 'log', logBase: 2 } });
    const svg = chart.shadowRoot!.querySelector('svg')!;
    const id = svg.getAttribute('aria-describedby')!;
    expect(chart.shadowRoot!.getElementById(id)!.textContent).toContain(
      'base 2',
    );
  });
});
