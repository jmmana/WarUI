import { afterEach, describe, expect, it } from 'vitest';
import type { WarLineChart } from './war-line-chart.js';
import './war-line-chart.js';
import './full.js';
import {
  lineChartMergeMarker,
  lineChartNearest,
  lineChartPointMarker,
  type LineMarkerPos,
} from './line-chart-markers.js';

const rows = [
  { m: 'a', v: 10, w: 20 },
  { m: 'b', v: 30, w: 25 },
  { m: 'c', v: 5, w: 22 },
  { m: 'd', v: 40, w: 18 },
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
const svgEl = (c: WarLineChart) => c.shadowRoot!.querySelector('svg')!;
afterEach(() => (document.body.innerHTML = ''));

describe('markers (A05, part 2)', () => {
  it('LINE-A05-F06 custom symbols', async () => {
    const c = await mount({
      series: [
        {
          yField: 'v',
          markers: { shape: 'pin', symbols: { pin: 'M0.5 0L1 1L0 1z' } },
        },
      ],
    });
    const m = q(c, 'path.marker');
    expect(m).toHaveLength(4);
    expect(m[0]!.getAttribute('d')).toBe('M0.5 0L1 1L0 1z');
    expect(m[0]!.getAttribute('transform')).toContain('scale(');
  });
  it('LINE-A05-F07 render callback returns path or image', async () => {
    const c = await mount({
      series: [
        {
          yField: 'v',
          markers: {
            render: (ctx: { index: number }) =>
              ctx.index === 0
                ? { href: 'icon.svg', size: 14 }
                : { path: 'M0 0L1 0L1 1z' },
          },
        },
      ],
    });
    expect(q(c, 'image.marker')).toHaveLength(1);
    expect(q(c, 'path.marker')[0]!.getAttribute('d')).toBe('M0 0L1 0L1 1z');
  });
  it('LINE-A05-F08 per-point marker override', async () => {
    const c = await mount({
      data: rows.map((r, i) => (i === 1 ? { ...r, marker: { size: 20 } } : r)),
      series: [{ yField: 'v' }],
    });
    const radii = q(c, 'circle.marker').map((m) => Number(m.getAttribute('r')));
    expect(radii[1]).toBe(10);
    expect(radii[0]).toBe(3);
    expect(lineChartPointMarker({ marker: { size: 2 } })).toEqual({ size: 2 });
    expect(lineChartPointMarker(null)).toEqual({});
  });
  it('LINE-A05-F09 style callback by value', async () => {
    const c = await mount({
      series: [
        {
          yField: 'v',
          markers: {
            style: (ctx: { value: number }) =>
              ctx.value > 25
                ? { fill: 'var(--hot)', visible: true }
                : undefined,
          },
        },
      ],
    });
    const fills = q(c, 'circle.marker').map((m) => m.getAttribute('fill'));
    expect(fills.filter((f) => f === 'var(--hot)')).toHaveLength(2);
    expect(
      lineChartMergeMarker({ size: 1 }, undefined, {
        size: undefined,
        fill: 'x',
      }),
    ).toEqual({ size: 1, fill: 'x' });
  });
  it('LINE-A05-F09 hidden points', async () => {
    const c = await mount({
      series: [
        {
          yField: 'v',
          markers: {
            style: (ctx: { index: number }) => ({
              visible: ctx.index % 2 === 0,
            }),
          },
        },
      ],
    });
    expect(q(c, '.marker')).toHaveLength(2);
  });
  it('LINE-A05-F11 hover style with halo', async () => {
    const c = await mount({
      series: [{ yField: 'v' }],
      markers: { hover: { size: 16, halo: 4 } },
    });
    c.setActive(1);
    await c.updateComplete;
    const a = q(c, '.active-marker')[0]!;
    expect(a.getAttribute('r')).toBe('8');
    expect(Number(q(c, '.halo')[0]!.getAttribute('r'))).toBe(12);
  });
  it('LINE-A05-F12 hit radius and snap', () => {
    const list: LineMarkerPos[] = [
      {
        seriesId: 's',
        index: 0,
        x: 10,
        y: 10,
        r: 3,
        color: 'c',
        shape: 'circle',
        fill: 'c',
        stroke: undefined,
        strokeWidth: undefined,
        visible: true,
      },
      {
        seriesId: 's',
        index: 1,
        x: 50,
        y: 10,
        r: 3,
        color: 'c',
        shape: 'circle',
        fill: 'c',
        stroke: undefined,
        strokeWidth: undefined,
        visible: true,
      },
    ];
    expect(lineChartNearest(list, 14, 12)?.index).toBe(0);
    expect(lineChartNearest(list, 30, 10, 5)).toBeUndefined();
    expect(lineChartNearest(list, 48, 10, 5)?.index).toBe(1);
  });
  it('LINE-A05-F12 snap false needs the pointer near a marker', async () => {
    const c = await mount({
      series: [{ yField: 'v' }],
      markers: { snap: false, hitRadius: 6 },
    });
    const m = q(c, 'circle.marker')[0]!;
    const cx = Number(m.getAttribute('cx'));
    const cy = Number(m.getAttribute('cy'));
    svgEl(c).dispatchEvent(
      new PointerEvent('pointermove', { clientX: cx + 2, clientY: cy }),
    );
    await c.updateComplete;
    expect(q(c, '.active-marker').length).toBeGreaterThan(0);
    svgEl(c).dispatchEvent(
      new PointerEvent('pointermove', { clientX: cx + 40, clientY: cy + 60 }),
    );
    await c.updateComplete;
    expect(q(c, '.active-marker')).toHaveLength(0);
  });
  it('LINE-A05-F13 click selects, single and multiple', async () => {
    const c = await mount({
      series: [{ yField: 'v' }],
      markers: { selection: 'multiple' },
    });
    const at = (i: number) => {
      const m = q(c, 'circle.marker')[i]!;
      return {
        clientX: Number(m.getAttribute('cx')),
        clientY: Number(m.getAttribute('cy')),
      };
    };
    svgEl(c).dispatchEvent(new MouseEvent('click', at(0)));
    svgEl(c).dispatchEvent(new MouseEvent('click', at(2)));
    await c.updateComplete;
    expect(q(c, '.marker.selected')).toHaveLength(2);
    svgEl(c).dispatchEvent(new MouseEvent('click', at(2)));
    await c.updateComplete;
    expect(q(c, '.marker.selected')).toHaveLength(1);
  });
  it('LINE-A05-F13 single mode replaces and emits', async () => {
    const c = await mount({
      series: [{ yField: 'v' }],
      markers: { selection: 'single' },
    });
    let n = 0;
    c.addEventListener('war-selection-change', () => n++);
    c.selectPoint('v', 0);
    c.selectPoint('v', 1);
    expect(c.getSelectedPoints()).toEqual([{ seriesId: 'v', index: 1 }]);
    expect(n).toBe(2);
  });
  it('LINE-A05-F14 programmatic selection api', async () => {
    const c = await mount({
      series: [{ yField: 'v' }],
      markers: { selection: 'multiple' },
    });
    c.selectPoint('v', 0);
    c.selectPoint('v', 3);
    expect(c.getSelectedPoints()).toHaveLength(2);
    c.deselectPoint('v', 0);
    expect(c.getSelectedPoints()).toEqual([{ seriesId: 'v', index: 3 }]);
    c.clearSelection();
    expect(c.getSelectedPoints()).toEqual([]);
    await c.updateComplete;
    expect(q(c, '.marker.selected')).toHaveLength(0);
  });
  it('LINE-A05-F22 keyboard moves between points and series with announcements', async () => {
    const c = await mount({
      series: [{ yField: 'v' }, { yField: 'w' }],
    });
    const key = async (k: string) => {
      svgEl(c).dispatchEvent(
        new KeyboardEvent('keydown', { key: k, bubbles: true }),
      );
      await c.updateComplete;
    };
    await key('ArrowRight');
    await key('ArrowDown');
    expect(q(c, '.focus-marker')).toHaveLength(1);
    expect(q(c, '[role="status"]')[0]!.textContent).toContain(':');
    const first = q(c, '.focus-marker')[0]!.getAttribute('data-series');
    await key('ArrowDown');
    expect(q(c, '.focus-marker')[0]!.getAttribute('data-series')).not.toBe(
      first,
    );
    await key('Enter');
  });
  it('LINE-A05-F22 enter selects the focused point', async () => {
    const c = await mount({
      series: [{ yField: 'v' }],
      markers: { selection: 'single' },
    });
    svgEl(c).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    svgEl(c).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(c.getSelectedPoints()).toHaveLength(1);
  });
  it('LINE-A05-F23 marker animation attribute', async () => {
    const c = await mount({
      series: [{ yField: 'v', markers: { animation: 'scale' } }],
    });
    expect(q(c, '.marker')[0]!.getAttribute('data-anim')).toBe('scale');
    const d = await mount({
      series: [{ yField: 'v', markers: { animation: 'none' } }],
    });
    expect(
      d.shadowRoot!.querySelector('.marker')!.hasAttribute('data-anim'),
    ).toBe(false);
  });
  it('LINE-A05-F24 legend icon reproduces the marker', async () => {
    const c = await mount({
      series: [
        { yField: 'v', markers: { shape: 'diamond', size: 8 } },
        { yField: 'w' },
      ],
      legend: true,
    });
    const icon = q(c, '.legend svg.swatch-marker')[0]!;
    expect(icon.querySelector('path[data-shape="diamond"]')).not.toBeNull();
    expect(icon.querySelector('line')).not.toBeNull();
  });
  it('LINE-A05-F25 high contrast varies shape and size', async () => {
    const c = await mount({
      series: [{ yField: 'v' }, { yField: 'w' }],
      markers: { highContrast: true, size: 4 },
    });
    const shapes = new Set(
      q(c, '.marker').map((m) => m.getAttribute('data-shape') ?? 'circle'),
    );
    expect(shapes.size).toBe(2);
    const any = q(c, '.marker')[0]!;
    expect(any.getAttribute('stroke-width')).toBe('2');
  });
  it('LINE-A05-F26 canvas renderer keeps hit testing', async () => {
    const c = await mount({
      series: [{ yField: 'v' }],
      markers: { renderer: 'canvas', selection: 'single' },
    });
    expect(q(c, '.marker-canvas')).toHaveLength(1);
    expect(q(c, '.marker')).toHaveLength(0);
    c.selectPoint('v', 1);
    expect(c.getSelectedPoints()).toHaveLength(1);
  });
  it('LINE-A05-F26 auto switches above the threshold', async () => {
    const c = await mount({
      series: [{ yField: 'v' }],
      markers: { renderer: 'auto', canvasThreshold: 3 },
    });
    expect(q(c, '.marker-canvas')).toHaveLength(1);
    const d = await mount({
      series: [{ yField: 'v' }],
      markers: { renderer: 'auto', canvasThreshold: 100 },
    });
    expect(d.shadowRoot!.querySelector('.marker-canvas')).toBeNull();
  });
});
