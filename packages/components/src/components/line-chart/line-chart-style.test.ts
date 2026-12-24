import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import type { WarLineChart } from './war-line-chart.js';
import { getSeriesPath } from './line-chart-curves.js';

const data = [
  { category: 'a', value: 10 },
  { category: 'b', value: 30 },
  { category: 'c', value: null },
  { category: 'd', value: 20 },
  { category: 'e', value: null },
  { category: 'f', value: null },
  { category: 'g', value: 15 },
];

afterEach(() => document.body.replaceChildren());

/** A chart of its own, with the given properties, after its first update. */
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
const attr = (chart: WarLineChart, name: string, selector = 'path.line') =>
  all(chart, selector)[0]!.getAttribute(name);
const series = (stroke: object, extra: object = {}) => [
  { id: 'v', yField: 'value', stroke, ...extra },
];

describe('line chart stroke options', () => {
  it('applies chart defaults, and the series wins', async () => {
    const chart = await mount({
      stroke: { width: 6, cap: 'square' },
      series: series({ width: 3 }),
    });
    expect(attr(chart, 'stroke-width')).toBe('3');
    expect(attr(chart, 'stroke-linecap')).toBe('square');
  });

  it('falls back for invalid values and clamps opacity and tension', async () => {
    const chart = await mount({
      series: series(
        { width: -2, opacity: 4, dash: [-1, 2] },
        { curve: 'cardinal', tension: 9 },
      ),
    });
    expect(attr(chart, 'stroke-width')).toBeNull();
    expect(attr(chart, 'stroke-opacity')).toBe('1');
    expect(attr(chart, 'stroke-dasharray')).toBeNull();
  });

  it('gives series their own dash and shows it in the legend', async () => {
    const chart = await mount({
      accessibility: { autoDashPatterns: true },
      series: [
        { id: 'a', yField: 'value' },
        { id: 'b', yField: 'value' },
      ],
    });
    const second = all(chart, 'g[data-series="b"] path.line')[0]!;
    expect(second.getAttribute('stroke-dasharray')).toBeTruthy();
    expect(
      all(chart, 'li[data-series="b"] .swatch line')[0]?.getAttribute(
        'stroke-dasharray',
      ),
    ).toBeTruthy();
  });

  it('bridges only short gaps, in the bridge style', async () => {
    const chart = await mount({
      missing: 'connect',
      markers: { visible: false },
      series: series({ maxGap: 1, gapBridgeStyle: { dash: 'dotted' } }),
    });
    expect(all(chart, 'path.bridge')).toHaveLength(1);
    // `d` and `g` stand alone after the split, so they get a dot each.
    expect(all(chart, 'circle.isolated')).toHaveLength(2);
  });

  it('cuts the line at a threshold with its own side styles and says the value', async () => {
    const chart = await mount({
      series: series({
        threshold: {
          value: 18,
          above: { color: 'var(--war-color-danger)', width: 4 },
          below: 'var(--war-color-primary)',
          showLine: true,
        },
      }),
    });
    expect(all(chart, 'path[data-side]')).toHaveLength(2);
    expect(attr(chart, 'stroke-width', 'path[data-side="above"]')).toBe('4');
    expect(all(chart, 'line.threshold-line')).toHaveLength(1);
    expect(all(chart, 'caption')[0]!.textContent).toContain('18');
  });

  it('lists labelled bands in the legend', async () => {
    const chart = await mount({
      series: series({
        bands: [{ from: 0, color: 'var(--war-color-danger)', label: 'High' }],
      }),
    });
    expect(all(chart, '.legend-band')[0]!.textContent?.trim()).toBe('High');
  });

  it('calls segment once per pair and survives an error', async () => {
    const segment = vi.fn(() => {
      throw new Error('boom');
    });
    const chart = await mount({
      series: series({ segment }),
    });
    const calls = segment.mock.calls.length;
    chart.setActive(1);
    await chart.updateComplete;
    expect(segment.mock.calls.length).toBe(calls);
    expect(all(chart, 'line.segment').length).toBeGreaterThan(0);
  });

  it('pauses flowing dashes with a button', async () => {
    const chart = await mount({
      series: series({ dash: 'dashed', flow: { speed: 40 } }),
    });
    expect(attr(chart, 'style')).toContain('animation-duration:0.5s');
    // The flow rules arrive with the `style` part.
    expect(
      all(chart, 'style')
        .map((rules) => rules.textContent)
        .join(''),
    ).toContain('war-linechart-flow');
    (all(chart, '.flow-toggle')[0] as HTMLButtonElement).click();
    await chart.updateComplete;
    expect(chart.hasAttribute('data-flow-paused')).toBe(true);
  });

  it('dims, raises and reports a series state', async () => {
    const chart = await mount({
      series: [
        { id: 'a', yField: 'value' },
        { id: 'b', yField: 'value' },
      ],
    });
    const seen = vi.fn();
    chart.addEventListener('war-series-state-change', (e) => {
      seen((e as CustomEvent).detail);
    });
    chart.setSeriesState('b', 'dimmed');
    await chart.updateComplete;
    expect(all(chart, 'g.series.dimmed')[0]!.getAttribute('data-series')).toBe(
      'b',
    );
    chart.setSeriesState('a', 'emphasis');
    await chart.updateComplete;
    expect(all(chart, 'g.series')[1]!.getAttribute('data-series')).toBe('a');
    expect(seen).toHaveBeenLastCalledWith({
      seriesId: 'a',
      state: 'emphasis',
    });
  });
});

describe('step ends', () => {
  const run = [
    [
      { x: 10, y: 1 },
      { x: 20, y: 5 },
    ],
  ];
  const ends = { slot: 10, left: 0, right: 100 };

  it('extends middle plateaus by half an interval', () => {
    expect(getSeriesPath(run, 'stepMiddle', { ends })).toContain('M5 1');
  });

  it('extends the first or last step only when asked', () => {
    expect(getSeriesPath(run, 'stepAfter', { ends })).toBe('M10 1H20V5');
    expect(
      getSeriesPath(run, 'stepAfter', { ends: { ...ends, last: true } }),
    ).toBe('M10 1H20V5H30V5');
    expect(
      getSeriesPath(run, 'stepBefore', { ends: { ...ends, first: true } }),
    ).toContain('M0 1');
  });
});

describe('decimate', () => {
  const many = Array.from({ length: 200 }, (_, i) => ({
    category: `c${i}`,
    value: (i * 37) % 101,
  }));
  const commands = (chart: WarLineChart, id: string) =>
    chart
      .shadowRoot!.querySelector(`g[data-series="${id}"] path.line`)!
      .getAttribute('d')!
      .match(/[ML]/g)!.length;

  it('thins a styled line, and a plain one drawn after it', async () => {
    const styled = await mount({
      data: many,
      series: series({ width: 3 }, { decimate: 10 }),
    });
    expect(commands(styled, 'v')).toBeLessThanOrEqual(22);
    const plain = await mount({
      data: many,
      series: [{ id: 'v', yField: 'value', decimate: 10 }],
    });
    expect(commands(plain, 'v')).toBeLessThanOrEqual(22);
  });
});
