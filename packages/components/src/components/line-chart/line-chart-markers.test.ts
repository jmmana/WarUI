import { afterEach, describe, expect, it } from 'vitest';
import type { WarLineChart } from './war-line-chart.js';
import './war-line-chart.js';
import './full.js';
import { markerPath } from './line-chart-core.js';

const rows = [
  { m: 'a', v: 10, n: 1, g: 4 },
  { m: 'b', v: 30, n: 5, g: null },
  { m: 'c', v: 5, n: 3, g: 6 },
  { m: 'd', v: 40, n: 9, g: null },
  { m: 'e', v: 20, n: 2, g: 7 },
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
  ...c.shadowRoot!.querySelectorAll(sel),
];
afterEach(() => (document.body.innerHTML = ''));

describe('markers (A05)', () => {
  it('LINE-A05-F02 built-in shapes', async () => {
    for (const shape of [
      'circle',
      'square',
      'diamond',
      'triangle',
      'triangleDown',
      'cross',
    ] as const) {
      const c = await mount({ series: [{ yField: 'v', markers: { shape } }] });
      expect(q(c, '.marker')).toHaveLength(5);
    }
    expect(markerPath('cross', 5, 5, 2)).toContain('M3 3L7 7');
  });
  it('LINE-A05-F03 size is the bounding box diameter', async () => {
    const c = await mount({ series: [{ yField: 'v', markers: { size: 12 } }] });
    expect(q(c, '.marker')[0]!.getAttribute('r')).toBe('6');
  });
  it('LINE-A05-F04 fill, stroke, width and opacity', async () => {
    const c = await mount({
      series: [
        {
          yField: 'v',
          markers: {
            fill: 'var(--war-color-surface)',
            stroke: 'var(--war-color-primary)',
            strokeWidth: 2,
            opacity: 0.5,
          },
        },
      ],
    });
    const m = q(c, '.marker')[0]!;
    expect([
      m.getAttribute('fill'),
      m.getAttribute('stroke'),
      m.getAttribute('stroke-width'),
      m.getAttribute('opacity'),
    ]).toEqual([
      'var(--war-color-surface)',
      'var(--war-color-primary)',
      '2',
      '0.5',
    ]);
  });
  it('LINE-A05-F05 each series gets another shape', async () => {
    const c = await mount({
      markers: { cycle: ['square', 'diamond'] },
      series: [
        { id: 'a', yField: 'v' },
        { id: 'b', yField: 'n' },
        { id: 'c', yField: 'g' },
      ],
    });
    const shape = (id: string) =>
      c
        .shadowRoot!.querySelector(`[data-series="${id}"] .marker`)!
        .getAttribute('data-shape');
    expect([shape('a'), shape('b'), shape('c')]).toEqual([
      'square',
      'diamond',
      'square',
    ]);
  });
  it('LINE-A05-F10 size follows a field', async () => {
    const c = await mount({
      series: [
        { yField: 'v', markers: { sizeField: 'n', sizeRange: [4, 20] } },
      ],
    });
    const r = q(c, '.marker').map((m) => Number(m.getAttribute('r')));
    expect(Math.min(...r)).toBe(2);
    expect(Math.max(...r)).toBe(10);
  });
  it('LINE-A05-F15 other series fade when one is emphasised', async () => {
    const c = await mount({
      series: [
        { id: 'a', yField: 'v' },
        { id: 'b', yField: 'n' },
      ],
    });
    c.shadowRoot!.querySelector('[data-series="a"] button')!.dispatchEvent(
      new Event('focus'),
    );
    await c.updateComplete;
    expect(
      c
        .shadowRoot!.querySelector('.series[data-series="b"]')!
        .classList.contains('dimmed'),
    ).toBe(true);
  });
  it('LINE-A05-F16 hover-only markers', async () => {
    const c = await mount({
      series: [{ yField: 'v', markers: { mode: 'hover' } }],
    });
    expect(q(c, '.marker')[0]!.getAttribute('data-mode')).toBe('hover');
  });
  it('LINE-A05-F17 markers hide when points are dense', async () => {
    const dense = Array.from({ length: 300 }, (_, i) => ({
      m: String(i),
      v: i % 7,
    }));
    const c = await mount({
      data: dense,
      series: [{ yField: 'v', markers: { minSpacing: 6 } }],
    });
    expect(q(c, '.marker')).toHaveLength(0);
    const loose = await mount({
      series: [{ yField: 'v', markers: { minSpacing: 6 } }],
    });
    expect(q(loose, '.marker')).toHaveLength(5);
  });
  it('LINE-A05-F18 isolated points keep a marker even when dense', async () => {
    const dense = Array.from({ length: 300 }, (_, i) => ({
      m: String(i),
      v: i === 100 ? 5 : null,
    }));
    const c = await mount({
      data: dense,
      series: [{ yField: 'v', markers: { minSpacing: 6 } }],
    });
    const marks = q(c, '.marker');
    expect(marks).toHaveLength(1);
    expect(marks[0]!.getAttribute('data-kind')).toBe('isolated');
  });
  it('LINE-A05-F19 F20 F21 first, last, min and max highlights', async () => {
    const c = await mount({
      series: [
        {
          yField: 'v',
          markers: {
            highlight: { first: true, last: true, min: true, max: true },
          },
        },
      ],
    });
    const kinds = q(c, '.marker').map((m) => m.getAttribute('data-kind'));
    expect(kinds.filter((k) => k === 'highlight')).toHaveLength(4);
    const first = q(c, '.marker')[0]!;
    expect(Number(first.getAttribute('r'))).toBeGreaterThan(3);
  });
});
