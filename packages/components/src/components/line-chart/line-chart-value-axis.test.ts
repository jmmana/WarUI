import { afterEach, describe, expect, it } from 'vitest';
import './war-line-chart.js';
import type { WarLineChart } from './war-line-chart.js';
import { getAxisDomain } from './parts/value-axis-domain.js';

afterEach(() => document.body.replaceChildren());

/** A chart of its own, with the given properties, after its first update. */
async function mount(props: Partial<WarLineChart>): Promise<WarLineChart> {
  const chart = document.createElement('war-line-chart');
  const data = [
    { category: 'a', value: 1 },
    { category: 'b', value: 100 },
    { category: 'c', value: 10000 },
  ];
  Object.assign(chart, { label: 'Sales', width: 600, data, ...props });
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}

const all = (chart: WarLineChart, selector: string) => [
  ...chart.shadowRoot!.querySelectorAll(selector),
];
const labels = (chart: WarLineChart) =>
  all(chart, '.axis-y text:not(.axis-title)').map((n) => n.textContent);

describe('value axis domain', () => {
  it('puts log ticks on powers, with 2 to 9 as minor ticks', () => {
    const d = getAxisDomain([3, 450], { type: 'log', minorTicks: 1 }, 5);
    expect([d.min, d.max]).toEqual([1, 1000]);
    expect(d.ticks).toEqual([1, 10, 100, 1000]);
    expect(d.minor).toContain(20);
  });

  it('leaves values at or below zero out of a log domain', () => {
    const d = getAxisDomain([-4, 0, 10, 100], { type: 'log' }, 5);
    expect(d.min).toBe(10);
  });

  it('mirrors symlog ticks around zero', () => {
    const d = getAxisDomain([-100, 100], { type: 'symlog' }, 5);
    expect(d.ticks).toEqual([-100, -10, -1, 0, 1, 10, 100]);
  });

  it('takes a fixed interval, explicit ticks and unrounded ends', () => {
    expect(getAxisDomain([0, 10], { tickInterval: 4 }, 5).ticks).toEqual([
      0, 4, 8,
    ]);
    expect(getAxisDomain([0, 10], { tickValues: [1, 7, 99] }, 5).ticks).toEqual(
      [1, 7],
    );
    const d = getAxisDomain([3, 97], { nice: false }, 5);
    expect([d.min, d.max]).toEqual([3, 97]);
  });

  it('widens with padding and soft bounds, and swaps crossed bounds', () => {
    const padded = getAxisDomain([0, 100], { padding: 0.1, nice: false }, 5);
    expect([padded.min, padded.max]).toEqual([-10, 110]);
    expect(getAxisDomain([1, 2], { softMax: 50 }, 5).max).toBe(50);
    expect(getAxisDomain([1, 90], { softMax: 50 }, 5).max).toBe(100);
    const swapped = getAxisDomain([1, 2], { min: 10, max: 0 }, 5);
    expect([swapped.min, swapped.max]).toEqual([0, 10]);
  });

  it('adds minor ticks between the major ones', () => {
    const d = getAxisDomain([0, 10], { tickInterval: 5, minorTicks: 1 }, 5);
    expect(d.minor).toEqual([2.5, 7.5]);
  });
});

describe('value axis drawing', () => {
  it('draws a log axis with evenly spaced decades', async () => {
    const chart = await mount({ yAxis: { type: 'log' } });
    expect(labels(chart)).toEqual(['1', '10', '100', '1,000', '10,000']);
    const ys = all(chart, '.axis-y text').map((n) =>
      Number(n.getAttribute('y')),
    );
    expect(ys[0]! - ys[1]!).toBeCloseTo(ys[1]! - ys[2]!);
  });

  it('turns the axis upside down', async () => {
    const chart = await mount({ yAxis: { reverse: true } });
    const ys = all(chart, '.axis-y text').map((n) =>
      Number(n.getAttribute('y')),
    );
    expect(ys[0]!).toBeLessThan(ys[1]!);
  });

  it('draws titles, tick marks, stripes, a minor grid and the zero line', async () => {
    const chart = await mount({
      xAxis: { title: 'Month' },
      yAxis: {
        title: 'Units',
        includeZero: true,
        stripes: true,
        minorTicks: 1,
        minorGrid: true,
        zeroLine: true,
      },
    });
    expect(all(chart, '.axis-title').map((n) => n.textContent)).toEqual([
      'Units',
      'Month',
    ]);
    for (const selector of [
      '.axis-stripe',
      '.minor-grid',
      '.zero-line',
      '.tick-mark',
      '.minor-tick',
    ])
      expect(all(chart, selector).length, selector).toBeGreaterThan(0);
  });
});
