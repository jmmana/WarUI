import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import type { WarLineChart } from './war-line-chart.js';
import { getAxisDomain } from './parts/value-axis-domain.js';
import { setDevMode } from '../../base/dev-warn.js';

afterEach(() => {
  setDevMode(false);
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

const data = [
  { category: 'a', value: 10, rate: 0.2 },
  { category: 'b', value: 500, rate: 0.5 },
  { category: 'c', value: 900, rate: 0.9 },
];

/** A chart of its own, with the given properties, after its parts arrived. */
async function mount(props: Partial<WarLineChart>): Promise<WarLineChart> {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, { label: 'Sales', width: 600, data, ...props });
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}

const all = (chart: WarLineChart, selector: string) => [
  ...chart.shadowRoot!.querySelectorAll(selector),
];
const num = (node: Element, name: string) => Number(node.getAttribute(name));
const texts = (chart: WarLineChart, selector: string) =>
  all(chart, selector).map((n) => n.textContent!.trim());

describe('clamped marks', () => {
  it.each([false, true])('sit at the minimum, reverse %s', async (reverse) => {
    const chart = await mount({
      data: [
        { category: 'a', value: 10 },
        { category: 'b', value: 0 },
        { category: 'c', value: 100 },
      ],
      yAxis: { type: 'log', nonPositive: 'clamp', reverse },
    });
    const line = all(chart, '.axis-y .axis-line')[0]!;
    const minimum = num(line, reverse ? 'y1' : 'y2');
    const d = all(chart, '.clamped-mark')[0]!.getAttribute('d')!;
    const base = Number(/ ([\d.]+)H/.exec(d)![1]);
    expect(Math.abs(base - minimum)).toBeLessThan(3);
  });
});

describe('LINE-A06-F02 tick spacing', () => {
  it('widens the step until ticks are far enough apart', async () => {
    const chart = await mount({
      yAxis: { tickCount: 20, minTickSpacing: 60 },
    });
    const ys = all(chart, '.axis-y text').map((n) => num(n, 'y'));
    expect(ys.length).toBeGreaterThan(1);
    for (let i = 1; i < ys.length; i++)
      expect(ys[i - 1]! - ys[i]!).toBeGreaterThanOrEqual(60);
  });
});

describe('LINE-A06-F03 out of range', () => {
  it('clamps points to the bound and marks them', async () => {
    const chart = await mount({ yAxis: { max: 500, overflow: 'clamp' } });
    expect(all(chart, '.clamped-mark')).toHaveLength(1);
    const top = num(all(chart, '.axis-y .axis-line')[0]!, 'y1');
    const ys = all(chart, 'circle.marker').map((n) => num(n, 'cy'));
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(top);
  });

  it('tells once per change of the domain', async () => {
    const chart = await mount({});
    const seen: unknown[] = [];
    chart.addEventListener('war-axis-domain-change', (e) =>
      seen.push((e as CustomEvent).detail),
    );
    chart.width = 500;
    await chart.updateComplete;
    chart.yAxis = { max: 2000 };
    await chart.updateComplete;
    await Promise.resolve();
    expect(seen).toEqual([{ axis: 'y', min: 0, max: 2000 }]);
  });
});

describe('LINE-A06-F04 padding', () => {
  it('expands each end by its own share', () => {
    const d = getAxisDomain(
      [0, 100],
      { padding: { start: 0.1, end: 0.2 }, nice: false },
      5,
    );
    expect([d.min, d.max]).toEqual([-10, 120]);
  });

  it('turns pixels into data distance and rejects negatives', () => {
    const d = getAxisDomain(
      [0, 100],
      { padding: { end: 50, unit: 'pixel' }, nice: false },
      5,
      {},
      150,
    );
    expect(d.max).toBe(150);
    expect(getAxisDomain([0, 100], { padding: -1, nice: false }, 5).max).toBe(
      100,
    );
  });

  it('works in powers on a log axis and never reaches zero', () => {
    const d = getAxisDomain(
      [10, 1000],
      { type: 'log', padding: 0.5, nice: false },
      5,
    );
    expect(d.min).toBeCloseTo(1);
    expect(d.max).toBeCloseTo(10000);
    const soft = getAxisDomain([10, 100], { type: 'log', softMax: 5000 }, 5);
    expect(soft.max).toBe(10000);
  });
});

describe('LINE-A06-F05 baseline', () => {
  it('keeps the baseline inside the domain', () => {
    expect(getAxisDomain([940, 1010], { baseline: 800 }, 5).min).toBe(800);
    expect(getAxisDomain([-9, -3], { includeZero: true }, 5).max).toBeCloseTo(
      0,
    );
  });

  it('warns about includeZero on a log axis and says when zero is off', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    getAxisDomain([1, 9], { type: 'log', includeZero: true }, 5);
    expect(String(warn.mock.calls[0]![0])).toContain('includeZero');
    const chart = await mount({
      data: [
        { category: 'a', value: 940 },
        { category: 'b', value: 1010 },
      ],
      yAxis: { includeZero: false },
    });
    const svg = chart.shadowRoot!.querySelector('svg')!;
    const id = svg.getAttribute('aria-describedby')!;
    expect(chart.shadowRoot!.getElementById(id)!.textContent).toContain(
      'does not start at zero',
    );
  });
});

describe('LINE-A06-F17 reversed category axis', () => {
  it('puts the last category first', async () => {
    const chart = await mount({ xAxis: { reverse: true } });
    expect(texts(chart, '.axis-x text')).toEqual(['c', 'b', 'a']);
  });
});

describe('LINE-A06-F18 secondary axis', () => {
  const series = [
    { yField: 'value', name: 'Spend' },
    { yField: 'rate', name: 'Rate', axis: 'y2' as const },
  ];

  it('formats each series by its own axis', async () => {
    const chart = await mount({
      series,
      yAxis: { labels: { prefix: '$' } },
      y2Axis: { labels: { suffix: ' %' }, title: 'Rate' },
    });
    const cells = texts(chart, 'tbody tr:first-child td');
    expect(cells).toEqual(['$10', '0.2 %']);
    expect(texts(chart, '.axis-y2 text')[0]).toContain('%');
    expect(texts(chart, 'thead th')[2]).toContain('Rate');
  });

  it('colours labels like the series and can keep an empty axis', async () => {
    const chart = await mount({
      series,
      y2Axis: { colorLink: true, keepWhenEmpty: true, title: 'Rate' },
    });
    expect(all(chart, '.axis-y2 text')[0]!.getAttribute('style')).toContain(
      'fill:',
    );
    chart.hideSeries(
      chart
        .shadowRoot!.querySelectorAll('.series')[1]!
        .getAttribute('data-series')!,
    );
    await chart.updateComplete;
    expect(all(chart, '.axis-y2')).toHaveLength(1);
  });

  it('puts a series of an unknown axis on the first one', async () => {
    const chart = await mount({
      series: [{ yField: 'value', axis: 'y9' as 'y2' }],
    });
    expect(all(chart, '.axis-y2')).toHaveLength(0);
    expect(all(chart, 'circle.marker')).toHaveLength(3);
  });
});

describe('LINE-A07-F17 stripes', () => {
  it('cycles the colours from the first full interval and fills the ends', async () => {
    const chart = await mount({
      yAxis: {
        min: 5,
        max: 95,
        tickInterval: 20,
        stripes: {
          colors: ['var(--war-color-danger)', 'var(--war-color-primary)'],
          opacity: 0.2,
        },
      },
    });
    const bands = all(chart, '.axis-stripe');
    expect(bands).toHaveLength(5);
    const first = bands.find((b) => b.getAttribute('data-from') === '20')!;
    expect(first.getAttribute('fill')).toBe('var(--war-color-danger)');
  });
});

describe('LINE-A07-F20 log labels', () => {
  it('writes powers with a spoken name', async () => {
    const chart = await mount({
      yAxis: { type: 'log', labels: { logNotation: 'superscript' } },
    });
    expect(texts(chart, '.axis-y text')).toContain('10³');
    const node = all(chart, '.axis-y text').find(
      (n) => n.textContent === '10³',
    )!;
    expect(node.getAttribute('aria-label')).toBe('10 to the power 3');
  });

  it('labels 2 and 5 inside a single decade', async () => {
    const chart = await mount({
      data: [
        { category: 'a', value: 12 },
        { category: 'b', value: 90 },
      ],
      yAxis: { type: 'log', minorTicks: 1 },
    });
    expect(texts(chart, '.minor-label')).toEqual(['20', '50']);
  });
});

describe('LINE-A07-F09 rotated labels', () => {
  it.each([-45, 45, -90])(
    'stay inside the drawing at %s degrees',
    async (rotation) => {
      const long = 'Northern sales region of the company';
      const chart = await mount({
        width: 320,
        data: [
          { category: long, value: 1 },
          { category: `${long} two`, value: 2 },
        ],
        xAxis: { labels: { rotation } },
      });
      const cos = Math.cos((rotation * Math.PI) / 180);
      for (const node of all(chart, '.axis-x text')) {
        const x = num(node, 'x');
        const reach = node.textContent!.length * 6.4 * cos;
        const end = rotation < 0 ? x - reach : x + reach;
        expect(end).toBeGreaterThanOrEqual(-0.5);
        expect(end).toBeLessThanOrEqual(320.5);
      }
    },
  );
});

describe('LINE-A07-F15 gridlines', () => {
  it('takes a colour and draws the upper layer over the series', async () => {
    const chart = await mount({
      yAxis: {
        grid: { color: 'var(--war-color-danger)', layer: 'above' },
      },
    });
    const line = all(chart, '.grid-line')[0]!;
    expect(line.getAttribute('stroke')).toBe('var(--war-color-danger)');
    const order = all(chart, '.grid, .series').map(
      (n) => n.getAttribute('class')!.split(' ')[0],
    );
    expect(order.at(-1)).toBe('grid');
    const plain = await mount({});
    expect(all(plain, '.grid-line')[0]!.hasAttribute('stroke')).toBe(false);
  });
});
