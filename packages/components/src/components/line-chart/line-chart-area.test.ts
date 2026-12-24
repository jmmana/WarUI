import { afterEach, describe, expect, it } from 'vitest';
import type { WarLineChart } from './war-line-chart.js';
import './war-line-chart.js';
import {
  areaBaseline,
  areaPath,
  bandEdges,
  lineChartDecimate,
  getSignedPolygons,
} from './features/line-chart-area.js';

const rows = [
  { m: 'a', v: 10, w: 20, lo: 5, hi: 15, sd: 2 },
  { m: 'b', v: 30, w: 10, lo: 25, hi: 36, sd: 3 },
  { m: 'c', v: null, w: 30, lo: 15, hi: 25, sd: 1 },
  { m: 'd', v: 40, w: 25, lo: 30, hi: 50, sd: 4 },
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
const q = (c: WarLineChart, sel: string) => [
  // The legend has swatch copies of the fills; count the plot's only.
  ...c.shadowRoot!.querySelector('svg[part="svg"]')!.querySelectorAll(sel),
];
afterEach(() => (document.body.innerHTML = ''));
const A = [
  { x: 0, y: 10 },
  { x: 10, y: 0 },
  { x: 20, y: 30 },
];
const B = A.map((p) => ({ x: p.x, y: 40 }));

describe('areas and bands (A04)', () => {
  it('LINE-A04-F01 area option adds a fill to the baseline', async () => {
    const c = await mount({ series: [{ id: 's', yField: 'w', area: true }] });
    expect(q(c, '.area')).toHaveLength(1);
    expect(q(c, '.area')[0]!.getAttribute('d')).toMatch(/Z$/);
  });
  it('LINE-A04-F02 and F03 fill opacity and colour apart from the stroke', async () => {
    const c = await mount({
      series: [
        {
          id: 's',
          yField: 'w',
          color: 'var(--war-color-primary)',
          area: { opacity: 0.5, color: 'var(--war-color-success)' },
        },
      ],
    });
    const a = q(c, '.area')[0]!;
    expect(a.getAttribute('fill-opacity')).toBe('0.5');
    expect(a.getAttribute('fill')).toContain('var(--war-color-success)');
    expect(c.shadowRoot!.querySelector('.line')!.getAttribute('stroke')).toBe(
      'var(--war-color-primary)',
    );
  });
  it('LINE-A04-F04 baselines', () => {
    const d = { min: -10, max: 50 };
    expect(areaBaseline('zero', d)).toBe(0);
    expect(areaBaseline('min', d)).toBe(-10);
    expect(areaBaseline('max', d)).toBe(50);
    expect(areaBaseline(20, d)).toBe(20);
  });
  it('LINE-A04-F05 F06 gradients with stops and angle', async () => {
    const c = await mount({
      series: [
        { id: 's', yField: 'w', area: { gradient: true } },
        {
          id: 't',
          yField: 'v',
          area: {
            gradient: {
              angle: 0,
              stops: [
                { offset: 0, color: 'x' },
                { offset: 0.5, color: 'y' },
                { offset: 1, color: 'z' },
              ],
            },
          },
        },
      ],
    });
    const grads = q(c, 'linearGradient');
    expect(grads).toHaveLength(2);
    expect(grads[1]!.querySelectorAll('stop')).toHaveLength(3);
    expect(q(c, '.area')[0]!.getAttribute('fill')).toMatch(/^url\(#/);
  });
  it('LINE-A04-F07 patterns', async () => {
    for (const pattern of ['hatch', 'cross', 'dots', 'lines'] as const) {
      const c = await mount({
        series: [{ id: 's', yField: 'w', area: { pattern } }],
      });
      expect(q(c, 'pattern')).toHaveLength(1);
    }
  });
  it('LINE-A04-F08 F09 range band with a paired line', async () => {
    const c = await mount({
      series: [{ id: 's', yField: 'w', band: { low: 'lo', high: 'hi' } }],
    });
    expect(q(c, '.band')).toHaveLength(1);
    expect(q(c, '.line')).toHaveLength(1);
    const only = await mount({
      series: [
        { id: 's', yField: 'w', noLine: true, band: { low: 'lo', high: 'hi' } },
      ],
    });
    expect(q(only, '.line')).toHaveLength(0);
  });
  it('LINE-A04-F10 concentric bands', async () => {
    const c = await mount({
      series: [
        {
          id: 's',
          yField: 'w',
          band: [
            { spread: 'sd', k: 2, opacity: 0.1 },
            { spread: 'sd', k: 1, opacity: 0.2 },
          ],
        },
      ],
    });
    expect(q(c, '.band')).toHaveLength(2);
  });
  it('LINE-A04-F11 bands from a centre and a spread', () => {
    const read = (d: unknown, f: string) =>
      (d as Record<string, number>)[f] ?? null;
    const e = bandEdges({ spread: 'sd', k: 2 }, rows, read, [20, 10, 30, 25]);
    expect(e.low).toEqual([16, 4, 28, 17]);
    expect(e.high).toEqual([24, 16, 32, 33]);
  });
  it('LINE-A04-F12 fill between two series', async () => {
    const c = await mount({
      series: [
        { id: 'a', yField: 'v', area: { between: 'b' } },
        { id: 'b', yField: 'w' },
      ],
    });
    expect(q(c, '.area')).toHaveLength(1);
  });
  it('LINE-A04-F13 threshold fill colours', async () => {
    const c = await mount({
      series: [
        {
          id: 'a',
          yField: 'w',
          area: { threshold: { value: 20, above: 'u', below: 'l' } },
        },
      ],
    });
    expect(q(c, 'linearGradient stop')).toHaveLength(4);
  });
  it('LINE-A04-F14 signed fill between two series splits at crossings', () => {
    const a = [
      { x: 0, y: 0 },
      { x: 10, y: 20 },
    ];
    const b = [
      { x: 0, y: 10 },
      { x: 10, y: 10 },
    ];
    const p = getSignedPolygons(a, b);
    expect(p.above).not.toBe('');
    expect(p.below).not.toBe('');
    expect(p.above).toContain('5 10');
    expect(p.below).toContain('5 10');
  });
  it('LINE-A04-F14 signed fill renders both colours', async () => {
    const c = await mount({
      series: [
        {
          id: 'a',
          yField: 'v',
          missing: 'connect',
          area: { between: 'b', signed: { above: 'g', below: 'r' } },
        },
        { id: 'b', yField: 'w' },
      ],
    });
    expect(q(c, '.signed').length).toBe(2);
  });
  it('LINE-A04-F15 missing values split or bridge the fill', () => {
    const t = [{ x: 0, y: 1 }, null, { x: 20, y: 3 }, { x: 30, y: 4 }];
    const b = t.map((p) => (p ? { x: p.x, y: 9 } : null));
    expect(areaPath(t, b, 'linear', false).match(/M/g)).toHaveLength(1);
    expect(areaPath(t, b, 'linear', true).match(/M/g)).toHaveLength(1);
    expect(areaPath(t, b, 'linear', true)).toContain('20 3');
  });
  it('LINE-A04-F16 fill edges follow the curve', () => {
    expect(areaPath(A, B, 'natural', false)).toContain('C');
    expect(areaPath(A, B, 'stepAfter', false)).toContain('H');
    expect(areaPath(A, B, 'linear', false)).not.toContain('C');
  });
  it('LINE-A04-F17 tooltips show the interval', async () => {
    const c = await mount({
      series: [{ id: 's', yField: 'w', band: { low: 'lo', high: 'hi' } }],
    });
    c.setActive(0);
    await c.updateComplete;
    expect(c.shadowRoot!.querySelector('.tooltip')!.textContent).toContain('–');
  });
  it('LINE-A04-F18 legend swatch is available per series', async () => {
    const c = await mount({ series: [{ id: 's', yField: 'w', area: true }] });
    expect(c.shadowRoot!.querySelectorAll('.legend .swatch')).toHaveLength(1);
  });
  it('LINE-A04-F19 fills sit below lines, above fills can be chosen', async () => {
    const c = await mount({
      series: [
        { id: 'a', yField: 'w', area: { layer: 'above' } },
        { id: 'b', yField: 'v', area: true },
      ],
    });
    const kids = [...c.shadowRoot!.querySelector('svg')!.children].map(
      (e) => e.getAttribute('data-fill') ?? e.getAttribute('data-series') ?? '',
    );
    expect(kids.indexOf('b')).toBeLessThan(kids.lastIndexOf('a'));
    expect(kids.lastIndexOf('a')).toBeGreaterThan(kids.indexOf('a'));
  });
  it('LINE-A04-F20 fill restricted to a range', async () => {
    const all = await mount({ series: [{ id: 's', yField: 'w', area: true }] });
    const part = await mount({
      series: [{ id: 's', yField: 'w', area: { range: [1, 3] } }],
    });
    const len = (c: WarLineChart) =>
      q(c, '.area')[0]!.getAttribute('d')!.length;
    expect(len(part)).toBeLessThan(len(all));
  });
  it('LINE-A04-F21 fill colour reads a custom property', async () => {
    const c = await mount({ series: [{ id: 's', yField: 'w', area: true }] });
    expect(q(c, '.area')[0]!.getAttribute('fill')).toMatch(
      /var\(--war-linechart-area-1,/,
    );
  });
  it('LINE-A04-F23 dims other fills on emphasis', async () => {
    const c = await mount({
      series: [
        { id: 'a', yField: 'w', area: true },
        { id: 'b', yField: 'v', area: true },
      ],
    });
    c.shadowRoot!.querySelector('[data-series="a"] button')!.dispatchEvent(
      new Event('mouseenter'),
    );
    await c.updateComplete;
    expect(
      c.shadowRoot!.querySelector('[data-fill="b"].dimmed'),
    ).not.toBeNull();
    expect(c.shadowRoot!.querySelector('[data-fill="a"].dimmed')).toBeNull();
  });
  it('LINE-A04-F24 gives each fill its own pattern with highContrast', async () => {
    const c = await mount({
      a11y: { highContrast: true },
      series: [
        { id: 'a', yField: 'w', area: true },
        { id: 'b', yField: 'v', area: true },
      ],
    });
    const styles = q(c, 'path.area').map((p) => p.getAttribute('style'));
    expect(styles[0]).toMatch(/fill:url\(#[\w-]+forced-0\)/);
    expect(styles[1]).toMatch(/fill:url\(#[\w-]+forced-1\)/);
  });
  it('LINE-A04-F25 decimation keeps extremes and bounds the count', async () => {
    const vals = Array.from({ length: 10000 }, (_, i) =>
      i === 4321 ? 1e6 : Math.sin(i / 50),
    );
    const idx = lineChartDecimate(vals, 100);
    expect(idx.length).toBeLessThanOrEqual(202);
    expect(idx).toContain(4321);
    const many = Array.from({ length: 2000 }, (_, i) => ({
      m: String(i),
      v: Math.sin(i / 30),
    }));
    const c = await mount({
      data: many,
      series: [
        { id: 's', yField: 'v', decimate: 50, markers: { visible: false } },
      ],
    });
    const d = q(c, '.line')[0]!.getAttribute('d')!;
    expect(d.split('L').length).toBeLessThan(205);
  });
});
