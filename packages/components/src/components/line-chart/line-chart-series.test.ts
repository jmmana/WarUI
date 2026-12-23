import { afterEach, describe, expect, it } from 'vitest';
import type { WarLineChart } from './war-line-chart.js';
import './war-line-chart.js';
import './full.js';
import {
  cardinalPath,
  dashArray,
  markerPath,
  naturalPath,
  seriesPath,
  stepPath,
  valueStops,
} from './line-chart-core.js';

const rows = [
  { m: 'a', p: 10, q: 20, r: -5 },
  { m: 'b', p: 30, q: 10, r: 4 },
  { m: 'c', p: 20, q: null, r: -2 },
  { m: 'd', p: 40, q: 30, r: 6 },
];
async function mount(
  props: Record<string, unknown> = {},
): Promise<WarLineChart> {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, {
    data: rows,
    categoryKey: 'm',
    width: 600,
    label: 'Test',
    ...props,
  });
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}
const all = (c: WarLineChart, sel: string) => [
  ...c.shadowRoot!.querySelectorAll(sel),
];
const line = (c: WarLineChart, id: string) =>
  c.shadowRoot!.querySelector(`[data-series="${id}"] .line`)!;
afterEach(() => (document.body.innerHTML = ''));
const P = [
  { x: 0, y: 10 },
  { x: 10, y: 0 },
  { x: 20, y: 30 },
  { x: 30, y: 5 },
];

describe('series (A02)', () => {
  it('LINE-A02-F01 one series maps x and y fields', async () => {
    const c = await mount({ series: [{ yField: 'p' }] });
    expect(all(c, '.line')).toHaveLength(1);
  });
  it('LINE-A02-F02 several series share the x field', async () => {
    const c = await mount({ series: [{ yField: 'p' }, { yField: 'q' }] });
    expect(all(c, '.line')).toHaveLength(2);
  });
  it('LINE-A02-F03 a series with its own data', async () => {
    const c = await mount({
      series: [
        { yField: 'p' },
        {
          yField: 'v',
          id: 'own',
          data: [
            { m: 'a', v: 1 },
            { m: 'z', v: 2 },
          ],
        },
      ],
    });
    expect(c.categories).toEqual(['a', 'b', 'c', 'd', 'z']);
  });
  it('LINE-A02-F05 stroke width, dash, cap and opacity', async () => {
    const c = await mount({
      series: [
        {
          id: 's',
          yField: 'p',
          stroke: { width: 4, dash: 'dashed', cap: 'round', opacity: 0.5 },
        },
      ],
    });
    const l = line(c, 's');
    expect(l.getAttribute('stroke-width')).toBe('4');
    expect(l.getAttribute('stroke-dasharray')).toBe('6 4');
    expect(l.getAttribute('stroke-linecap')).toBe('round');
    expect(l.getAttribute('stroke-opacity')).toBe('0.5');
  });
  it('LINE-A02-F06 marker shapes and modes', async () => {
    const c = await mount({
      series: [
        {
          id: 's',
          yField: 'p',
          markers: { shape: 'diamond', mode: 'hover', size: 8 },
        },
      ],
    });
    const m = c.shadowRoot!.querySelector('[data-series="s"] .marker')!;
    expect(m.getAttribute('data-shape')).toBe('diamond');
    expect(m.getAttribute('data-mode')).toBe('hover');
    c.updateSeries('s', { markers: { mode: 'never' } });
    await c.updateComplete;
    expect(all(c, '.marker')).toHaveLength(0);
    expect(markerPath('square', 5, 5, 2)).toContain('h4');
  });
  it('LINE-A02-F07 per series interpolation', async () => {
    const c = await mount({
      series: [
        { id: 'a', yField: 'p', curve: 'stepAfter' },
        { id: 'b', yField: 'q', curve: 'natural' },
      ],
    });
    expect(line(c, 'a').getAttribute('d')).toContain('H');
    expect(line(c, 'b').getAttribute('data-curve')).toBe('natural');
  });
  it('LINE-A02-F08 z-order differs from legend order', async () => {
    const c = await mount({
      series: [
        { id: 'a', yField: 'p', zIndex: 2 },
        { id: 'b', yField: 'q' },
      ],
    });
    expect(all(c, '.series').map((g) => g.getAttribute('data-series'))).toEqual(
      ['b', 'a'],
    );
    expect(
      all(c, '.legend li').map((l) => l.getAttribute('data-series')),
    ).toEqual(['a', 'b']);
  });
  it('LINE-A02-F09 and F11 visibility methods and isolation', async () => {
    const c = await mount({
      series: [
        { id: 'a', yField: 'p' },
        { id: 'b', yField: 'q' },
        { id: 'c', yField: 'r' },
      ],
    });
    c.hideSeries('a');
    await c.updateComplete;
    expect(all(c, '.line')).toHaveLength(2);
    c.isolate('b');
    await c.updateComplete;
    expect(all(c, '.line')).toHaveLength(1);
    c.restoreIsolation();
    await c.updateComplete;
    expect(c.isSeriesVisible('a')).toBe(false);
    expect(c.isSeriesVisible('c')).toBe(true);
  });
  it('LINE-A02-F10 legend click toggles; the event can be cancelled', async () => {
    const c = await mount({
      series: [
        { id: 'a', yField: 'p' },
        { id: 'b', yField: 'q' },
      ],
    });
    const btn = () =>
      c.shadowRoot!.querySelector<HTMLButtonElement>(
        '[data-series="a"] button',
      )!;
    btn().click();
    await c.updateComplete;
    expect(c.isSeriesVisible('a')).toBe(false);
    c.addEventListener('war-series-toggle', (e) => e.preventDefault());
    btn().click();
    await c.updateComplete;
    expect(c.isSeriesVisible('a')).toBe(false);
  });
  it('LINE-A02-F12 groups are legend sections and toggle as a whole', async () => {
    const c = await mount({
      series: [
        { id: 'a', yField: 'p', group: 'G' },
        { id: 'b', yField: 'q', group: 'G' },
        { id: 'c', yField: 'r' },
      ],
    });
    expect(all(c, '.legend-group')).toHaveLength(1);
    c.toggleGroup('G');
    await c.updateComplete;
    expect(c.isSeriesVisible('a') || c.isSeriesVisible('b')).toBe(false);
    expect(c.isSeriesVisible('c')).toBe(true);
  });
  it('LINE-A02-F13 one series per value of a field', async () => {
    const data = [
      { m: 'a', k: 'x', v: 1 },
      { m: 'a', k: 'y', v: 2 },
      { m: 'b', k: 'x', v: 3 },
    ];
    const c = await mount({
      data,
      dataOptions: { groupBy: { by: 'k', x: 'm', y: 'v' } },
    });
    expect(all(c, '.line')).toHaveLength(2);
  });
  it('LINE-A02-F14 F15 F16 add, remove and update at runtime', async () => {
    const c = await mount({ series: [{ id: 'a', yField: 'p' }] });
    c.addSeries({ id: 'b', yField: 'q' });
    await c.updateComplete;
    expect(all(c, '.line')).toHaveLength(2);
    c.hideSeries('a');
    c.updateSeries('a', { stroke: { width: 6 } });
    await c.updateComplete;
    expect(c.isSeriesVisible('a')).toBe(false);
    c.removeSeries('a');
    await c.updateComplete;
    expect(c.getState().order).toEqual(['b']);
  });
  it('LINE-A02-F17 stacking draws running totals', async () => {
    const c = await mount({
      series: [
        { id: 'a', yField: 'p', stack: true },
        { id: 'b', yField: 'q', stack: true },
      ],
    });
    const dA = line(c, 'a').getAttribute('d')!;
    const dB = line(c, 'b').getAttribute('d')!;
    expect(dA).not.toBe(dB);
    expect(c.getAxis('y').getDomain()[1]).toBeGreaterThanOrEqual(60);
  });
  it('LINE-A02-F18 percent stacks sum to 100', async () => {
    const c = await mount({
      series: [
        { id: 'a', yField: 'p', stack: { mode: 'percent' } },
        { id: 'b', yField: 'q', stack: { mode: 'percent' } },
      ],
    });
    expect(c.getAxis('y').getDomain()[1]).toBe(100);
  });
  it('LINE-A02-F19 separate stacks and unstacked series coexist', async () => {
    const c = await mount({
      series: [
        { id: 'a', yField: 'p', stack: 's1' },
        { id: 'b', yField: 'q', stack: 's2' },
        { id: 'c', yField: 'r' },
      ],
    });
    expect(all(c, '.line')).toHaveLength(3);
    expect(c.getAxis('y').getDomain()[1]).toBeLessThan(60);
  });
  it('LINE-A02-F20 negatives use their own baseline', async () => {
    const c = await mount({
      series: [
        { id: 'a', yField: 'p', stack: true },
        { id: 'r', yField: 'r', stack: true },
      ],
    });
    expect(c.getAxis('y').getDomain()[0]).toBeLessThan(0);
  });
  it('LINE-A02-F21 missing policy per series', async () => {
    const c = await mount({
      series: [
        { id: 'g', yField: 'q' },
        { id: 'k', yField: 'q', missing: 'connect' },
      ],
    });
    expect(line(c, 'g').getAttribute('d')!.match(/M/g)).toHaveLength(2);
    expect(line(c, 'k').getAttribute('d')!.match(/M/g)).toHaveLength(1);
  });
  it('LINE-A02-F22 secondary axis and F23 auto hide', async () => {
    const c = await mount({
      series: [
        { id: 'a', yField: 'p' },
        { id: 'b', yField: 'q', axis: 'y2' },
      ],
    });
    expect(all(c, '.axis-y2')).toHaveLength(1);
    c.hideSeries('b');
    await c.updateComplete;
    expect(all(c, '.axis-y2')).toHaveLength(0);
    c.hideSeries('a');
    c.showSeries('b');
    await c.updateComplete;
    expect(all(c, '.axis-y')).toHaveLength(0);
  });
  it('LINE-A02-F24 per series formatter, unit and precision', async () => {
    const c = await mount({
      series: [
        { id: 'a', yField: 'p', unit: 'ms', precision: 1 },
        { id: 'b', yField: 'q', format: (v: number) => `<${v}>` },
      ],
    });
    c.setActive(1);
    await c.updateComplete;
    const text = c.shadowRoot!.querySelector('.tooltip')?.textContent ?? '';
    expect(text).toContain('30.0 ms');
    expect(text).toContain('<10>');
  });
  it('LINE-A02-F25 emphasis dims the other series', async () => {
    const c = await mount({
      series: [
        { id: 'a', yField: 'p' },
        { id: 'b', yField: 'q' },
      ],
    });
    c.shadowRoot!.querySelector<HTMLButtonElement>(
      '[data-series="a"] button',
    )!.dispatchEvent(new Event('mouseenter'));
    await c.updateComplete;
    expect(
      c.shadowRoot!.querySelector('[data-series="b"].dimmed'),
    ).not.toBeNull();
    expect(c.shadowRoot!.querySelector('[data-series="a"].dimmed')).toBeNull();
  });
  it('LINE-A02-F26 reorder by method and by keyboard', async () => {
    const c = await mount({
      series: [
        { id: 'a', yField: 'p' },
        { id: 'b', yField: 'q' },
        { id: 'c', yField: 'r' },
      ],
    });
    c.moveSeries('c', 0);
    await c.updateComplete;
    expect(c.getState().order).toEqual(['c', 'a', 'b']);
    c.shadowRoot!.querySelector('[data-series="c"] button')!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', altKey: true }),
    );
    await c.updateComplete;
    expect(c.getState().order).toEqual(['a', 'c', 'b']);
  });
  it('LINE-A02-F27 state round trip', async () => {
    const c = await mount({
      series: [
        { id: 'a', yField: 'p' },
        { id: 'b', yField: 'q' },
      ],
    });
    c.setState({ order: ['b', 'a'], hidden: ['a'], axes: { b: 'y2' } });
    await c.updateComplete;
    const saved = JSON.parse(JSON.stringify(c.getState())) as ReturnType<
      WarLineChart['getState']
    >;
    expect(saved).toEqual({
      order: ['b', 'a'],
      hidden: ['a'],
      axes: { b: 'y2', a: 'y' },
    });
    const d = await mount({
      series: [
        { id: 'a', yField: 'p' },
        { id: 'b', yField: 'q' },
      ],
    });
    d.setState(saved);
    await d.updateComplete;
    expect(d.getState()).toEqual(saved);
  });
  it('LINE-A02-F28 many series cycle the palette and stay usable', async () => {
    const series = Array.from({ length: 120 }, (_, i) => ({
      id: `s${i}`,
      yField: 'p',
    }));
    const c = await mount({ series });
    expect(all(c, '.line')).toHaveLength(120);
    expect(all(c, '.legend li')).toHaveLength(120);
  });
});

describe('line rendering (A03)', () => {
  it('LINE-A03-F01 linear is the default', async () => {
    const c = await mount({ series: [{ id: 'a', yField: 'p' }] });
    expect(line(c, 'a').getAttribute('d')).not.toContain('C');
  });
  it('LINE-A03-F02 and F03 width, colour and opacity per series', async () => {
    const c = await mount({
      series: [
        {
          id: 'a',
          yField: 'p',
          color: 'var(--war-color-primary)',
          stroke: { width: 3, opacity: 0.4 },
        },
      ],
    });
    const l = line(c, 'a');
    expect(l.getAttribute('stroke')).toBe('var(--war-color-primary)');
    expect(l.getAttribute('stroke-width')).toBe('3');
  });
  it('LINE-A03-F05 F06 splines', () => {
    expect(cardinalPath(P, 0)).toContain('C');
    expect(cardinalPath(P, 1)).not.toBe(cardinalPath(P, 0));
    expect(naturalPath(P).startsWith('M0 10C')).toBe(true);
  });
  it('LINE-A03-F07 F08 F09 steps', () => {
    expect(stepPath(P, 'stepAfter')).toBe('M0 10H10V0H20V30H30V5');
    expect(stepPath(P, 'stepBefore')).toBe('M0 10V0H10V30H20V5H30');
    expect(stepPath(P, 'stepMiddle')).toBe('M0 10H5V0H10H15V30H20H25V5H30');
  });
  it('LINE-A03-F10 one dataset switches between modes', async () => {
    const c = await mount({ series: [{ id: 'a', yField: 'p' }] });
    const seen = new Set<string>();
    for (const curve of [
      'linear',
      'monotoneX',
      'cardinal',
      'natural',
      'stepBefore',
      'stepAfter',
      'stepMiddle',
    ] as const) {
      c.updateSeries('a', { curve });
      await c.updateComplete;
      seen.add(line(c, 'a').getAttribute('d')!);
    }
    expect(seen.size).toBe(7);
  });
  it('LINE-A03-F11 dash presets and custom arrays', () => {
    expect(dashArray('solid')).toBe('');
    expect(dashArray('dotted')).toBe('1 4');
    expect(dashArray('dashDot')).toBe('8 4 1 4');
    expect(dashArray([3, 2])).toBe('3 2');
  });
  it('LINE-A03-F12 dash offset and flow', async () => {
    const c = await mount({
      series: [
        {
          id: 'a',
          yField: 'p',
          stroke: { dash: 'dashed', dashOffset: 3, flow: true },
        },
      ],
    });
    expect(line(c, 'a').getAttribute('stroke-dashoffset')).toBe('3');
    expect(line(c, 'a').classList.contains('flow')).toBe(true);
    c.animation = false;
    await c.updateComplete;
    expect(line(c, 'a').classList.contains('flow')).toBe(false);
  });
  it('LINE-A03-F13 F14 caps, joins and miter limit', async () => {
    const c = await mount({
      series: [
        {
          id: 'a',
          yField: 'p',
          stroke: { cap: 'square', join: 'bevel', miterLimit: 2 },
        },
      ],
    });
    const l = line(c, 'a');
    expect([
      l.getAttribute('stroke-linecap'),
      l.getAttribute('stroke-linejoin'),
      l.getAttribute('stroke-miterlimit'),
    ]).toEqual(['square', 'bevel', '2']);
  });
  it('LINE-A03-F15 missing values break or bridge', async () => {
    const c = await mount({
      series: [{ id: 'a', yField: 'q', missing: 'connect' }],
    });
    expect(line(c, 'a').getAttribute('d')!.match(/M/g)).toHaveLength(1);
  });
  it('LINE-A03-F16 horizontal gradient', async () => {
    const g = [
      { offset: 0, color: 'var(--war-color-primary)' },
      { offset: 1, color: 'var(--war-color-danger)' },
    ];
    const c = await mount({
      series: [{ id: 'a', yField: 'p', stroke: { gradient: g } }],
    });
    expect(all(c, 'linearGradient stop')).toHaveLength(2);
    expect(line(c, 'a').getAttribute('stroke')).toMatch(/^url\(#/);
  });
  it('LINE-A03-F17 value anchored gradient', () => {
    const stops = valueStops(
      {
        valueGradient: [
          { value: 0, color: 'a' },
          { value: 100, color: 'b' },
        ],
      },
      { min: 0, max: 100 },
    )!;
    expect(stops.map((s) => s.offset)).toEqual([0, 1]);
  });
  it('LINE-A03-F18 threshold splits the colour exactly at the value', () => {
    const stops = valueStops(
      { threshold: { value: 25, above: 'u', below: 'l' } },
      { min: 0, max: 100 },
    )!;
    expect(stops.filter((s) => s.offset === 0.75)).toHaveLength(2);
  });
  it('LINE-A03-F19 ordered bands', () => {
    const stops = valueStops(
      {
        bands: [
          { to: 30, color: 'ok' },
          { from: 30, to: 60, color: 'warn' },
          { from: 60, color: 'bad' },
        ],
      },
      { min: 0, max: 100 },
    )!;
    expect(stops.map((s) => s.color)).toEqual([
      'bad',
      'bad',
      'warn',
      'warn',
      'ok',
      'ok',
    ]);
  });
  it('LINE-A03-F20 style inside an x range', async () => {
    const c = await mount({
      series: [
        {
          id: 'a',
          yField: 'p',
          stroke: { ranges: [{ from: 2, to: 3, stroke: { dash: 'dashed' } }] },
        },
      ],
    });
    const r = c.shadowRoot!.querySelector('.line.range')!;
    expect(r.getAttribute('stroke-dasharray')).toBe('6 4');
    expect(r.getAttribute('clip-path')).toMatch(/^url/);
  });
  it('LINE-A03-F21 segment callback', async () => {
    const c = await mount({
      series: [
        {
          id: 'a',
          yField: 'p',
          stroke: {
            segment: (a: { value: number }, b: { value: number }) =>
              b.value < a.value ? { dash: 'dotted' } : undefined,
          },
        },
      ],
    });
    const segs = all(c, '.segment');
    expect(segs).toHaveLength(3);
    expect(segs.filter((s) => s.getAttribute('stroke-dasharray')).length).toBe(
      1,
    );
  });
  it('LINE-A03-F22 clamp keeps splines inside the data extent', () => {
    const nums = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
    const free = naturalPath(P);
    const clamped = naturalPath(P, true);
    const ys = (d: string) => nums(d).filter((_, i) => i % 2 === 1);
    expect(Math.min(...ys(free))).toBeLessThan(0);
    expect(Math.min(...ys(clamped))).toBeGreaterThanOrEqual(0);
    expect(Math.max(...ys(clamped))).toBeLessThanOrEqual(30);
    expect(seriesPath([P], 'natural', { clamp: true })).toBe(clamped);
  });
  it('LINE-A03-F23 crisp edges', async () => {
    const c = await mount({
      series: [
        { id: 'a', yField: 'p', curve: 'stepAfter', stroke: { crisp: true } },
      ],
    });
    expect(line(c, 'a').getAttribute('shape-rendering')).toBe('crispEdges');
  });
  it('LINE-A03-F24 state styles', async () => {
    const c = await mount({
      series: [
        {
          id: 'a',
          yField: 'p',
          stroke: {
            width: 2,
            states: { emphasized: { width: 5 }, dimmed: { opacity: 0.2 } },
          },
        },
        {
          id: 'b',
          yField: 'q',
          stroke: { states: { dimmed: { opacity: 0.2 } } },
        },
      ],
    });
    c.shadowRoot!.querySelector('[data-series="a"] button')!.dispatchEvent(
      new Event('mouseenter'),
    );
    await c.updateComplete;
    expect(line(c, 'a').getAttribute('stroke-width')).toBe('5');
    expect(line(c, 'b').getAttribute('stroke-opacity')).toBe('0.2');
  });
  it('LINE-A03-F25 forced colours rule exists', () => {
    expect(String(WarLineChartStyles())).toContain('forced-colors');
  });
});

function WarLineChartStyles(): string {
  const ctor = customElements.get('war-line-chart') as unknown as {
    styles: { cssText?: string }[] | { cssText?: string };
  };
  const list = Array.isArray(ctor.styles) ? ctor.styles : [ctor.styles];
  return list.map((s) => (Array.isArray(s) ? '' : (s.cssText ?? ''))).join('');
}
