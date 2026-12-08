import { afterEach, describe, expect, it, vi } from 'vitest';
import { all, fire, mount } from './bar-chart-test-kit.js';
import { clampViewport, zoomViewport } from './bar-chart-zoom.js';
import { nestRows } from './bar-chart-drill.js';

const days = Array.from({ length: 20 }, (_, i) => ({
  month: `D${i}`,
  sales: i + 1,
}));
const zoom = { enabled: true, buttons: true, scrollbar: true };
const bars = (chart: Parameters<typeof all>[0]) => all(chart, '.bar').length;

afterEach(() => (document.body.innerHTML = ''));

describe('viewport math', () => {
  it('clamps to the data and the span limits', () => {
    expect(clampViewport({ start: -5, end: 40 }, 20)).toEqual({
      start: 0,
      end: 20,
    });
    expect(clampViewport({ start: 19, end: 20 }, 20, { minSpan: 4 })).toEqual({
      start: 16,
      end: 20,
    });
  });
  it('zooms around the anchor', () => {
    expect(zoomViewport({ start: 0, end: 20 }, 0.5, 1, 20)).toEqual({
      start: 10,
      end: 20,
    });
  });
});

describe('chart zoom', () => {
  it('shows a window, moves it and emits once per change', async () => {
    const chart = await mount({
      data: days,
      zoom: { ...zoom, visibleCategories: 5 },
    });
    const seen = vi.fn<(detail: unknown) => void>();
    chart.addEventListener('war-viewport-change', seen);
    expect(bars(chart)).toBe(5);
    chart.panBy(5);
    await chart.updateComplete;
    expect(chart.getViewport()).toEqual({ start: 5, end: 10 });
    expect(seen).toHaveBeenCalledTimes(1);
    chart.zoomBack();
    expect(chart.getViewport().start).toBe(0);
    chart.zoomForward();
    expect(chart.getViewport().start).toBe(5);
    chart.resetZoom();
    expect(chart.getViewport().start).toBe(0);
    expect(all(chart, '.thumb')).toHaveLength(1);
  });
  it('gates the wheel behind Control and handles keys', async () => {
    const chart = await mount({ data: days, zoom });
    const svg = all(chart, 'svg')[0]!;
    const plain = new WheelEvent('wheel', { deltaY: -100, cancelable: true });
    await fire(chart, svg, plain);
    expect(plain.defaultPrevented).toBe(false);
    expect(bars(chart)).toBe(20);
    const held = new WheelEvent('wheel', { deltaY: -100, cancelable: true });
    Object.defineProperty(held, 'ctrlKey', { value: true });
    await fire(chart, svg, held);
    expect(bars(chart)).toBe(16);
    await fire(chart, svg, new KeyboardEvent('keydown', { key: '0' }));
    expect(bars(chart)).toBe(20);
  });
  it('stays put when controlled or disabled', async () => {
    const chart = await mount({
      data: days,
      zoom: { ...zoom, controlled: true },
    });
    chart.zoomBy(0.5);
    expect(chart.getViewport().end).toBe(20);
    chart.zoom = { enabled: false };
    await chart.updateComplete;
    expect(bars(chart)).toBe(20);
  });
});

const tree = [
  {
    month: 'A',
    sales: 5,
    children: [
      { month: 'A1', sales: 2 },
      { month: 'A2', sales: 3 },
    ],
  },
  { month: 'B', sales: 4 },
];

describe('drill-down', () => {
  it('drills, shows the breadcrumb and goes back', async () => {
    const chart = await mount({ data: tree, drilldown: { enabled: true } });
    await chart.drillDown('A');
    await chart.updateComplete;
    expect(chart.getDrillPath()).toEqual(['A']);
    expect(all(chart, '.bar')[0]!.getAttribute('aria-label')).toContain('A1');
    expect(all(chart, '.crumbs')).toHaveLength(1);
    expect(await chart.drillUp()).toBe(true);
    expect(await chart.drillUp()).toBe(false);
  });
  it('can be cancelled and reports leaves', async () => {
    const chart = await mount({ data: tree, drilldown: { enabled: true } });
    const leaf = vi.fn();
    chart.addEventListener('war-drill-through', leaf);
    expect(await chart.drillDown('B')).toBe(false);
    expect(leaf).toHaveBeenCalled();
    chart.addEventListener('war-before-drill-down', (e) => e.preventDefault());
    expect(await chart.drillDown('A')).toBe(false);
  });
  it('loads children once and offers retry on failure', async () => {
    const load = vi
      .fn()
      .mockRejectedValueOnce(new Error('x'))
      .mockResolvedValue([{ month: 'x', sales: 1 }]);
    const chart = await mount({
      drilldown: { enabled: true, loadChildren: load },
    });
    expect(await chart.drillDown('Jan')).toBe(false);
    await chart.updateComplete;
    expect(all(chart, '.retry')).toHaveLength(1);
    await chart.drillDown('Jan');
    chart.drillTo(0);
    await chart.updateComplete;
    await chart.drillDown('Jan');
    expect(load).toHaveBeenCalledTimes(2);
  });
  it('nests flat rows and warns about orphans', () => {
    const { roots, warnings } = nestRows(
      [{ id: 1 }, { id: 2, parentId: 1 }, { id: 3, parentId: 9 }],
      {},
    );
    expect(roots).toHaveLength(1);
    expect(warnings).toEqual(['Orphan parent 9']);
  });
});
