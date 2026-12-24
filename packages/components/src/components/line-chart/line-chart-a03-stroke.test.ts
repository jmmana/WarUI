import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-line-chart.js';
import './full.js';
import type { WarLineChart } from './war-line-chart.js';
import { getOpenSpans } from './parts/line-clips.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

const data = [10, 80, 20, 70, 40].map((value, i) => ({
  category: `${i}`,
  value,
}));

/** A chart with one series of the given stroke, after its first update. */
async function mount(stroke: object): Promise<WarLineChart> {
  const chart = document.createElement('war-line-chart');
  Object.assign(chart, {
    label: 'Sales',
    width: 600,
    data,
    series: [{ id: 'v', yField: 'value', stroke }],
  });
  document.body.append(chart);
  await chart.updateComplete;
  return chart;
}

const one = (chart: WarLineChart, selector: string) =>
  chart.shadowRoot!.querySelector(selector);
const stripes = (chart: WarLineChart, id: string) =>
  [...chart.shadowRoot!.querySelectorAll(`clipPath[id$="${id}"] rect`)].map(
    (r) => [Number(r.getAttribute('x')), Number(r.getAttribute('width'))],
  );

describe('line stroke (A03)', () => {
  it('takes holes out of a span', () => {
    expect(
      getOpenSpans(
        [0, 10],
        [
          [6, 8],
          [2, 4],
        ],
      ),
    ).toEqual([
      [0, 2],
      [4, 6],
      [8, 10],
    ]);
  });

  it('LINE-A03-F13 clips caps at the plot edges only when asked', async () => {
    const plain = await mount({ width: 8, cap: 'square' });
    expect(one(plain, 'g[clip-path] path.line')).toBeNull();
    const chart = await mount({ width: 8, cap: 'square', clip: true });
    expect(one(chart, 'g[clip-path] path.line')).toBeTruthy();
    const svgWidth = Number(one(chart, 'svg')!.getAttribute('width') ?? 600);
    const [[x, width]] = stripes(chart, '-line') as [[number, number]];
    expect(x).toBeGreaterThan(0);
    expect(x + width).toBeLessThanOrEqual(svgWidth);
  });

  it('LINE-A03-F20 hides the solid line under a dashed range only', async () => {
    const wide = await mount({
      ranges: [{ from: 1, to: 2, stroke: { width: 6 } }],
    });
    expect(one(wide, 'g[clip-path] path.line')).toBeNull();
    const chart = await mount({
      ranges: [{ from: 1, to: 2, stroke: { dash: 'dashed' } }],
    });
    const spans = stripes(chart, '-line');
    expect(spans).toHaveLength(2);
    const [[x0, w0], [x1]] = spans as [[number, number], [number, number]];
    const [range] = stripes(chart, '-clip-0') as [[number, number]];
    // The gap in the line is exactly the stretch of the range.
    expect(x0 + w0).toBeCloseTo(range[0]);
    expect(x1).toBeCloseTo(range[0] + range[1]);
  });

  it('LINE-A03-F20 lets a later dashed range replace an earlier one', async () => {
    const chart = await mount({
      ranges: [
        { from: 0, to: 3, stroke: { dash: 'dashed' } },
        { from: 1, to: 2, stroke: { dash: 'dotted' } },
      ],
    });
    expect(stripes(chart, '-clip-0')).toHaveLength(2);
    expect(stripes(chart, '-clip-1')).toHaveLength(1);
  });

  it('LINE-A03-F12 repeats the whole dash pattern at the asked speed', async () => {
    const chart = await mount({ dash: [8, 3, 2], flow: { speed: 13 } });
    const style = one(chart, 'path.line')!.getAttribute('style')!;
    // [8, 3, 2] repeats every 26 px.
    expect(style).toContain('--war-linechart-flow:-26');
    expect(style).toContain('animation-duration:2s');
  });

  it('LINE-A03-F24 reports the state the legend sets, once per change', async () => {
    const chart = await mount({});
    const seen = vi.fn();
    chart.addEventListener('war-series-state-change', (e) => {
      seen((e as CustomEvent<unknown>).detail);
    });
    const item = one(chart, '.legend-item')!;
    item.dispatchEvent(new Event('focus'));
    item.dispatchEvent(new Event('mouseenter'));
    item.dispatchEvent(new Event('blur'));
    item.dispatchEvent(new Event('mouseleave'));
    expect(seen.mock.calls).toEqual([
      [{ seriesId: 'v', state: 'emphasis' }],
      [{ seriesId: 'v', state: 'normal' }],
    ]);
  });

  it('LINE-A03-F25 dashes the lower side of a threshold in forced colours', async () => {
    const threshold = {
      value: 40,
      above: 'var(--war-color-danger)',
      below: 'var(--war-color-primary)',
    };
    const plain = await mount({ threshold });
    expect(one(plain, 'path[data-side]')).toBeNull();
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('forced-colors'),
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const chart = await mount({ threshold });
    expect(
      one(chart, 'path[data-side="below"]')!.getAttribute('stroke-dasharray'),
    ).toBeTruthy();
    expect(
      one(chart, 'path[data-side="above"]')!.getAttribute('stroke-dasharray'),
    ).toBeNull();
  });
});
