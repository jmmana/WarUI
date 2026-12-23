/** A04 acceptance, under the issue's property names: fills and ranges. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { WarLineChart } from './war-line-chart.js';
import './full.js';
import { setDevMode } from '../../base/dev-warn.js';

const data = [
  { m: 'a', v: 10, w: 20, lo: 5, hi: 15, sd: 2 },
  { m: 'b', v: 30, w: 10, lo: 36, hi: 25, sd: -3 },
  { m: 'c', v: null, w: 30, lo: 15, hi: 25, sd: 1 },
  { m: 'd', v: 40, w: 25, lo: 30, hi: 50, sd: 4 },
];
async function mount(props: Record<string, unknown>) {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, {
    data,
    categoryKey: 'm',
    width: 600,
    label: 'Test',
    animation: false,
    ...props,
  });
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}
const all = (c: WarLineChart, sel: string) => [
  ...c.shadowRoot!.querySelectorAll(sel),
];
const plot = (c: WarLineChart, sel: string) => all(c, `svg[part="svg"] ${sel}`);
const summary = (c: WarLineChart) =>
  c.shadowRoot!.querySelector('.fill-summary')?.textContent ?? '';
const cells = (c: WarLineChart) =>
  all(c, 'tbody td').map((td) => td.textContent.trim());
beforeEach(() => setDevMode(true));
afterEach(() => {
  setDevMode(false);
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('A04 acceptance', () => {
  it('LINE-A04-F01 one point draws no filled surface', async () => {
    const c = await mount({
      data: [data[0]],
      series: [{ yField: 'v', area: true }],
    });
    const d = plot(c, 'path.area')[0]?.getAttribute('d') ?? '';
    const xs = [...d.matchAll(/[ML]\s*(-?[\d.]+)/g)].map((m) => m[1]);
    expect(new Set(xs).size).toBeLessThan(2);
  });

  it('LINE-A04-F04 names a numeric baseline and drops a NaN one', async () => {
    const c = await mount({
      series: [
        { name: 'A', yField: 'w', area: { baseline: 15 } },
        { name: 'B', yField: 'w', area: { baseline: NaN } },
      ],
    });
    expect(summary(c)).toBe('A: area filled relative to 15.');
    expect(plot(c, 'path.area')[1]!.getAttribute('d')).not.toContain('NaN');
  });

  it('LINE-A04-F06 and F07 draw solid what they cannot draw', async () => {
    const c = await mount({
      series: [
        {
          yField: 'w',
          area: { gradient: { units: 'series', stops: [{ offset: 0 }] } },
        },
        { yField: 'v', area: { pattern: { custom: '<script>' } } },
      ],
    });
    for (const path of plot(c, 'path.area'))
      expect(path.getAttribute('fill')).not.toContain('url(');
  });

  it('LINE-A04-F03 and F07 describe the legend swatch', async () => {
    const c = await mount({
      series: [
        { yField: 'w', area: true },
        { yField: 'v', area: { pattern: 'hatch' } },
        { yField: 'lo', area: { gradient: true } },
      ],
    });
    expect(
      all(c, '.legend [role="img"]').map((s) => s.getAttribute('aria-label')),
    ).toEqual(['filled area', 'diagonal hatch', 'gradient']);
  });

  it('LINE-A04-F08 a range series reads "x: low to high"', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const c = await mount({
      series: [{ name: 'T', type: 'range', lowKey: 'lo', highKey: 'hi' }],
    });
    expect(plot(c, 'path.band')).toHaveLength(1);
    expect(plot(c, '.line')).toHaveLength(0);
    expect(cells(c)).toEqual(['5 to 15', '25 to 36', '15 to 25', '30 to 50']);
    expect(summary(c)).toBe('T: range band.');
    expect(warn.mock.calls.flat().join(' ')).toContain('low above high');
  });

  it('LINE-A04-F09 a linked range says value and range', async () => {
    const c = await mount({
      series: [
        { id: 'mean', yField: 'w' },
        { type: 'range', lowKey: 'lo', highKey: 'hi', linkedTo: 'mean' },
      ],
    });
    expect(cells(c)[0]).toBe('20, range 5 to 15');
  });

  it('LINE-A04-F10 each interval level has a checkbox', async () => {
    const c = await mount({
      series: [
        {
          yField: 'w',
          intervals: [
            { lowKey: 'lo', highKey: 'hi', label: '80%' },
            { lowKey: 'v', highKey: 'hi', label: '50%' },
          ],
        },
      ],
    });
    const boxes = () =>
      all(c, '.interval-keys input[type="checkbox"]') as HTMLInputElement[];
    expect(boxes()).toHaveLength(2);
    expect(plot(c, 'path.band')).toHaveLength(2);
    boxes()[0]!.focus();
    boxes()[0]!.click();
    await c.updateComplete;
    expect(plot(c, 'path.band')).toHaveLength(1);
    expect(c.shadowRoot!.activeElement).toBe(boxes()[0]);
  });

  it('LINE-A04-F11 states the formula and warns for a negative spread', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const c = await mount({
      series: [
        {
          name: 'mean',
          yField: 'w',
          band: { compute: { spreadKey: 'sd', multiplier: 2 } },
        },
      ],
    });
    expect(cells(c)[0]).toBe('20 (16 – 24) [mean ± 2σ, sd = 2]');
    expect(warn.mock.calls.flat().join(' ')).toContain('negative spread');
  });

  it('LINE-A04-F12 names the pair in the summary', async () => {
    const c = await mount({
      series: [
        { id: 'r', name: 'Revenue', yField: 'w', area: { fillTo: 'c' } },
        { id: 'c', name: 'Cost', yField: 'lo' },
      ],
    });
    expect(summary(c)).toContain('Shaded area between Revenue and Cost.');
    c.setSeriesVisibility('c', false);
    await c.updateComplete;
    expect(summary(c)).toBe('');
  });

  it('LINE-A04-F13 says the side of the threshold', async () => {
    const c = await mount({
      series: [{ yField: 'w', area: { threshold: 22 } }],
    });
    expect(cells(c).slice(0, 3)).toEqual([
      '20, below threshold',
      '10, below threshold',
      '30, above threshold',
    ]);
  });

  it('LINE-A04-F15 a gap keeps the 2.0.0 dash, or the placeholder', async () => {
    const series = [{ yField: 'v', area: true }];
    expect(cells(await mount({ series }))[2]).toBe('—');
    const named = await mount({ series, tooltip: { placeholder: 'No data' } });
    expect(cells(named)[2]).toBe('No data');
  });

  it('LINE-A04-F19 plot.fillLayer puts the grid over the fills', async () => {
    const order = (c: WarLineChart) => {
      const svg = c.shadowRoot!.querySelector('svg[part="svg"]')!.innerHTML;
      return svg.indexOf('fill-group') < svg.indexOf('grid-line');
    };
    const series = [{ yField: 'w', area: true }];
    expect(order(await mount({ series }))).toBe(false);
    const under = await mount({ series, plot: { fillLayer: 'belowGrid' } });
    expect(order(under)).toBe(true);
  });

  it('LINE-A04-F20 the range start is a slider the arrows move', async () => {
    const c = await mount({
      series: [{ name: 'A', yField: 'w', area: { xRange: ['b', null] } }],
    });
    const slider = () => plot(c, '.range-handle[role="slider"]')[0]!;
    expect(slider().getAttribute('aria-valuetext')).toBe('b');
    const rect = () => plot(c, 'clipPath rect')[0]!.getAttribute('x');
    const before = rect();
    slider().dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    await c.updateComplete;
    expect(slider().getAttribute('aria-valuetext')).toBe('c');
    expect(rect()).not.toBe(before);
  });

  it('LINE-A04-F21 an explicit colour wins over the token', async () => {
    const c = await mount({
      series: [
        { yField: 'w', area: true },
        { yField: 'v', area: { color: 'var(--war-color-info)' } },
      ],
    });
    const [token, own] = plot(c, 'path.area').map((p) =>
      p.getAttribute('fill'),
    );
    expect(token).toContain('--war-line-area-color-1');
    expect(own).toBe('var(--war-linechart-area-2, var(--war-color-info))');
  });

  it('LINE-A04-F25 minmax keeps the extremes of a column', async () => {
    const many = Array.from({ length: 5000 }, (_, i) => ({
      m: String(i),
      lo: i === 2501 ? -900 : 0,
      hi: i === 2503 ? 900 : 10,
    }));
    const c = await mount({
      data: many,
      series: [
        { type: 'range', lowKey: 'lo', highKey: 'hi', decimation: 'minmax' },
      ],
    });
    const d = plot(c, 'path.band')[0]!.getAttribute('d')!;
    expect(d.length).toBeLessThan(60000);
    const ys = [...d.matchAll(/-?[\d.]+[ ,](-?[\d.]+)/g)].map((m) => +m[1]!);
    const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
    expect(bottom - top).toBeGreaterThan(100);
    // The table comes a page at a time.
    expect(cells(c)).toHaveLength(500);
  });
});
