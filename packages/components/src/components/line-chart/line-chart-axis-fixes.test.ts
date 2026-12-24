import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import type { WarLineChart } from './war-line-chart.js';
import { getAxisDomain } from './parts/value-axis-domain.js';
import { getValueStops } from './line-chart-value-stops.js';
import { setDevMode } from '../../base/dev-warn.js';

afterEach(() => {
  setDevMode(false);
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

/** A chart of its own, with the given properties, after its parts arrived. */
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

describe('colour stops on a scaled axis', () => {
  const bands = {
    threshold: {
      value: 100,
      above: 'var(--war-color-danger)',
      below: 'var(--war-color-primary)',
    },
  };
  const domain = { min: 1, max: 10000, map: (v: number) => Math.log10(v) };

  it('cuts where the value is drawn on a log axis', () => {
    expect(getValueStops(bands, domain)![1]).toEqual({
      offset: 0.5,
      color: 'var(--war-color-danger)',
    });
  });

  it('puts the upper colour below on a reversed axis', () => {
    const stops = getValueStops(bands, {
      min: 0,
      max: 400,
      reverse: true,
    })!;
    expect(stops.map((s) => [s.offset, s.color])).toEqual([
      [0, 'var(--war-color-primary)'],
      [0.25, 'var(--war-color-primary)'],
      [0.25, 'var(--war-color-danger)'],
      [1, 'var(--war-color-danger)'],
    ]);
  });
});

describe('limits of a value axis', () => {
  const values = [1, 10000];

  it.each([1.0001, 1e9])('keeps few ticks for a log base of %s', (logBase) => {
    const d = getAxisDomain(values, { type: 'log', logBase, minorTicks: 1 }, 5);
    expect(d.ticks.length).toBeLessThanOrEqual(20);
    expect(d.minor!.length).toBeLessThanOrEqual(200);
  });

  it('thins the labels of very many decades', () => {
    const d = getAxisDomain([1e-150, 1e150], { type: 'log' }, 5);
    expect(d.ticks.length).toBeLessThanOrEqual(20);
    expect(d.ticks.length).toBeGreaterThan(3);
  });

  it('limits the minor ticks of a linear axis', () => {
    const d = getAxisDomain([0, 100], { minorTicks: 1e9 }, 5);
    expect(d.minor!.length).toBeLessThanOrEqual(1000);
  });

  it('swaps crossed bounds of a log axis', () => {
    const d = getAxisDomain([5, 50], { type: 'log', min: 1000, max: 1 }, 5);
    expect([d.min, d.max]).toEqual([1, 1000]);
  });
});

describe('values a log axis cannot place', () => {
  const data = [
    { category: 'a', value: 10 },
    { category: 'b', value: 0 },
    { category: 'c', value: 1000 },
    { category: 'd', value: 100 },
  ];

  it('leaves a gap and no marker, and warns once', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const chart = await mount({
      data,
      yAxis: { type: 'log' },
      markers: { visible: true },
    });
    expect(all(chart, 'circle.marker')).toHaveLength(3);
    expect(
      all(chart, 'path.line')[0]!.getAttribute('d')!.match(/M/g),
    ).toHaveLength(2);
    chart.requestUpdate('data', 0);
    await chart.updateComplete;
    chart.width = 500;
    await chart.updateComplete;
    const told = warn.mock.calls.filter((c) => String(c[0]).includes('log'));
    expect(told).toHaveLength(1);
  });
});

describe('axis titles for assistive technology', () => {
  it('describes the chart with them', async () => {
    const chart = await mount({
      xAxis: { title: 'Month' },
      yAxis: { title: 'Units' },
    });
    const svg = chart.shadowRoot!.querySelector('svg')!;
    const id = svg.getAttribute('aria-describedby')!;
    const text = chart.shadowRoot!.getElementById(id)!.textContent;
    expect(text).toContain('Units');
    expect(text).toContain('Month');
  });
});

describe('LINE-A07 ticks', () => {
  it('starts a fixed interval at the offset and caps the number of ticks', () => {
    const offset = getAxisDomain(
      [0, 100],
      { tickInterval: 25, tickOffset: 5 },
      5,
    );
    expect(offset.ticks).toEqual([5, 30, 55, 80]);
    const capped = getAxisDomain(
      [0, 100],
      { tickInterval: 1, maxTickCount: 10 },
      5,
    );
    expect(capped.ticks.length).toBeLessThanOrEqual(10);
    expect(getAxisDomain([0, 1], { tickInterval: 0.1 }, 5).ticks).toContain(
      0.3,
    );
  });

  it('sorts explicit ticks, once each, and can widen the domain to them', () => {
    const tickValues = [90, 10, Number.NaN, 10, 200];
    expect(getAxisDomain([0, 100], { tickValues }, 5).ticks).toEqual([10, 90]);
    const wide = getAxisDomain(
      [0, 100],
      { tickValues, extendToTicks: true },
      5,
    );
    expect(wide.ticks).toEqual([10, 90, 200]);
  });

  it('cuts each interval into `count` parts, around explicit ticks too', () => {
    const d = getAxisDomain(
      [0, 10],
      { tickValues: [0, 4, 10], minorTicks: { count: 2 } },
      5,
    );
    expect(d.minor).toEqual([2, 7]);
  });

  it('points tick marks inwards and moves labels past outward ones', async () => {
    const plain = await mount({});
    const left = (chart: WarLineChart) =>
      Number(all(chart, '.axis-y text')[0]!.getAttribute('x'));
    const gap = (chart: WarLineChart) =>
      Number(all(chart, '.axis-y .axis-line')[0]!.getAttribute('x1')) -
      left(chart);
    const outward = await mount({ yAxis: { tickSize: 10 } });
    expect(gap(outward)).toBe(gap(plain) + 10);
    const inward = await mount({
      yAxis: { tickSize: 10, tickStyle: { direction: 'inside' } },
      xAxis: { tickSize: 4, line: false },
    });
    expect(gap(inward)).toBe(gap(plain));
    const mark = all(inward, '.tick-mark')[0]!;
    expect(Number(mark.getAttribute('x2'))).toBeLessThan(
      Number(mark.getAttribute('x1')) + 11,
    );
    expect(all(inward, '.axis-x .axis-line')).toHaveLength(0);
    const hidden = await mount({
      yAxis: { tickSize: 10, tickStyle: { visible: false } },
    });
    expect(all(hidden, '.tick-mark')).toHaveLength(0);
    expect(gap(hidden)).toBe(gap(outward));
  });

  it('draws a minor grid with the minor marks hidden, but not a crowded one', async () => {
    const chart = await mount({ yAxis: { minorGrid: { dash: '1 1' } } });
    expect(all(chart, '.minor-grid').length).toBeGreaterThan(0);
    expect(all(chart, '.minor-tick')).toHaveLength(0);
    const crowded = await mount({
      height: 100,
      yAxis: { minorGrid: true, minorTicks: 20 },
    });
    expect(all(crowded, '.minor-grid')).toHaveLength(0);
  });

  it('names a titled axis and wraps a long title', async () => {
    const long =
      'Temperature of the coolant measured at the outlet of the pump';
    const chart = await mount({
      height: 220,
      yAxis: { title: { text: long, subtitle: 'degrees', align: 'end' } },
    });
    const group = chart.shadowRoot!.querySelector('g[role="group"]')!;
    expect(group.getAttribute('aria-label')).toBe(`${long}, degrees`);
    expect(all(chart, '.axis-title tspan').length).toBeGreaterThan(2);
    const flat = await mount({
      yAxis: { title: { text: 'Units', rotation: 0 } },
    });
    expect(all(flat, '.axis-title')[0]!.getAttribute('transform')).toBeNull();
    const none = await mount({ yAxis: { title: '' } });
    expect(all(none, '.axis-title')).toHaveLength(0);
  });

  it('draws emphasised values over the grid, only inside the domain', async () => {
    const chart = await mount({
      yAxis: {
        zeroLine: true,
        includeZero: true,
        grid: {
          emphasize: [2500, 2500, { value: 7000, label: 'Limit' }, -5],
          emphasizeStyle: { color: 'var(--war-color-danger)' },
        },
      },
    });
    expect(all(chart, '.emphasis-line')).toHaveLength(2);
    expect(all(chart, '.emphasis-label')[0]!.textContent).toBe('Limit');
    const order = all(chart, '.grid, .rules, .series').map(
      (n) => n.getAttribute('class')!.split(' ')[0]!,
    );
    expect(order.indexOf('rules')).toBeGreaterThan(order.indexOf('grid'));
    expect(order.indexOf('rules')).toBeLessThan(order.indexOf('series'));
  });
});
