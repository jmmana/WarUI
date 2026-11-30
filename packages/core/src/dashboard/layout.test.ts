import { describe, expect, it, vi } from 'vitest';
import {
  createDashboardGrid,
  resolveDashboardLayout,
  type DashboardItem,
} from './layout.js';

const item = (
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
): DashboardItem => ({ id, x, y, w, h });

describe('DASH-A01-F01 basic grid definition', () => {
  it('divides the container width by the column count', () => {
    const layout = resolveDashboardLayout({
      columns: 12,
      containerWidth: 1200,
    });
    expect(layout.columnWidth).toBe(100);
  });

  it('uses 12 columns and 100px rows by default', () => {
    const layout = resolveDashboardLayout({});
    expect(layout.columns).toBe(12);
    expect(layout.rowHeight).toBe(100);
  });

  it('renders h=3 at rowHeight 80 as 240px tall', () => {
    const layout = resolveDashboardLayout({
      rowHeight: 80,
      containerWidth: 1200,
      items: [item('a', 0, 0, 6, 3)],
    });
    expect(layout.items[0]?.height).toBe(240);
  });

  it('sets container height to the lowest bottom times rowHeight', () => {
    const layout = resolveDashboardLayout({
      rowHeight: 80,
      containerWidth: 1200,
      items: [
        item('a', 0, 0, 6, 2),
        item('b', 6, 0, 6, 2),
        item('c', 0, 2, 4, 3),
        item('d', 4, 2, 4, 3),
      ],
    });
    expect(layout.height).toBe(5 * 80);
  });

  it('renders an empty container with height 0', () => {
    expect(resolveDashboardLayout({ containerWidth: 600 }).height).toBe(0);
  });

  it('emits exactly one layoutChange per change', () => {
    const grid = createDashboardGrid({ containerWidth: 1200 });
    const listener = vi.fn();
    grid.onLayoutChange(listener);
    grid.set({ columns: 6 });
    expect(listener).toHaveBeenCalledTimes(1);
    grid.set({ rowHeight: 40 });
    expect(listener).toHaveBeenCalledTimes(2);
    expect(listener).toHaveBeenLastCalledWith(grid.getLayout());
    grid.set({ rowHeight: 40 });
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('stops notifying after unsubscribe', () => {
    const grid = createDashboardGrid();
    const listener = vi.fn();
    const unsubscribe = grid.onLayoutChange(listener);
    unsubscribe();
    grid.set({ columns: 3 });
    expect(listener).not.toHaveBeenCalled();
  });

  it('keeps coordinates when columns change and normalizes overflow', () => {
    const grid = createDashboardGrid({
      containerWidth: 1200,
      items: [item('a', 6, 0, 6, 1)],
    });
    grid.set({ columns: 4 });
    const [first] = grid.getLayout().items;
    expect(first).toMatchObject({ x: 0, w: 4 });
  });

  it('warns about duplicate ids in development builds only', () => {
    const items = [item('a', 0, 0, 1, 1), item('a', 1, 0, 1, 1)];
    const warn = vi.fn();
    resolveDashboardLayout({ items }, { warn, development: true });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]?.[0]).toContain('"a"');
    const quiet = vi.fn();
    resolveDashboardLayout({ items }, { warn: quiet, development: false });
    expect(quiet).not.toHaveBeenCalled();
  });

  it('clamps columns of 0 or less to 1 with a warning', () => {
    for (const columns of [0, -4]) {
      const warn = vi.fn();
      const layout = resolveDashboardLayout({ columns }, { warn });
      expect(layout.columns).toBe(1);
      expect(warn).toHaveBeenCalledTimes(1);
    }
  });

  it('floors non-integer columns', () => {
    expect(resolveDashboardLayout({ columns: 5.9 }).columns).toBe(5);
  });

  it('supports a single column', () => {
    const layout = resolveDashboardLayout({
      columns: 1,
      containerWidth: 300,
      items: [item('a', 0, 0, 1, 1)],
    });
    expect(layout.items[0]?.width).toBe(300);
  });

  it('yields zero widths when the container is hidden', () => {
    const layout = resolveDashboardLayout({
      containerWidth: 0,
      gap: 8,
      items: [item('a', 3, 0, 2, 2)],
    });
    expect(layout.columnWidth).toBe(0);
    expect(layout.items[0]).toMatchObject({ left: 0, width: 0 });
    expect(layout.items[0]?.height).toBe(2 * 100 + 8);
  });

  it('orders items by y then x for reading order', () => {
    const layout = resolveDashboardLayout({
      containerWidth: 1200,
      items: [
        item('d', 4, 2, 4, 3),
        item('b', 6, 0, 6, 2),
        item('c', 0, 2, 4, 3),
        item('a', 0, 0, 6, 2),
      ],
    });
    expect(layout.items.map((i) => i.id)).toEqual(['a', 'b', 'c', 'd']);
  });
});

describe('DASH-A01-F02 uniform gap', () => {
  const geometry = (gap: number, width: number) =>
    resolveDashboardLayout({
      gap,
      containerWidth: width,
      rowHeight: 80,
      items: [item('a', 0, 0, 2, 2), item('b', 1, 2, 2, 1)],
    });

  it('produces edge-to-edge columns at gap 0', () => {
    const layout = geometry(0, 1200);
    expect(layout.columnWidth).toBe(100);
    expect(layout.items[0]).toMatchObject({ width: 200, height: 160 });
  });

  it('subtracts gaps before computing column width at gap 8', () => {
    const layout = geometry(8, 1288);
    expect(layout.columnWidth).toBe(100);
    const [a, b] = layout.items;
    expect(a).toMatchObject({ width: 208, height: 168 });
    expect(b).toMatchObject({ left: 108, top: 2 * (80 + 8), height: 80 });
  });

  it('subtracts gaps before computing column width at gap 48', () => {
    const layout = geometry(48, 1200);
    expect(layout.columnWidth).toBe(56);
    expect(layout.items[0]).toMatchObject({ width: 160, height: 208 });
  });

  it('includes gaps in the container height', () => {
    expect(geometry(8, 1288).height).toBe(3 * 80 + 2 * 8);
  });

  it('leaves no subpixel seams between adjacent items', () => {
    const items = Array.from({ length: 12 }, (_, x) => item(`i${x}`, x, 0, 1, 1));
    const layout = resolveDashboardLayout({ containerWidth: 1000, items });
    for (const [index, current] of layout.items.entries()) {
      expect(Number.isInteger(current.left)).toBe(true);
      expect(Number.isInteger(current.width)).toBe(true);
      const next = layout.items[index + 1];
      if (next) expect(current.left + current.width).toBe(next.left);
    }
    const last = layout.items.at(-1);
    expect((last?.left ?? 0) + (last?.width ?? 0)).toBe(1000);
  });

  it('clamps column width to 1px with a warning when the gap is too large', () => {
    const warn = vi.fn();
    const layout = resolveDashboardLayout(
      { gap: 100, containerWidth: 300 },
      { warn },
    );
    expect(layout.columnWidth).toBe(1);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('treats negative gaps as 0 and rounds fractional gaps', () => {
    expect(resolveDashboardLayout({ gap: -5 })).toMatchObject({
      gapX: 0,
      gapY: 0,
    });
    expect(resolveDashboardLayout({ gap: 7.6 })).toMatchObject({
      gapX: 8,
      gapY: 8,
    });
  });
});

describe('DASH-A01-F03 independent gutters', () => {
  const items = [item('a', 0, 0, 2, 2), item('b', 2, 2, 1, 1)];

  it('uses gap on both axes when only gap is set', () => {
    const layout = resolveDashboardLayout({ gap: 10 });
    expect(layout).toMatchObject({ gapX: 10, gapY: 10 });
  });

  it('lets gapX and gapY take precedence over gap', () => {
    const layout = resolveDashboardLayout({ gap: 10, gapX: 24, gapY: 4 });
    expect(layout).toMatchObject({ gapX: 24, gapY: 4 });
  });

  it('applies each override independently', () => {
    expect(resolveDashboardLayout({ gap: 10, gapX: 24 })).toMatchObject({
      gapX: 24,
      gapY: 10,
    });
    expect(resolveDashboardLayout({ gap: 10, gapY: 0 })).toMatchObject({
      gapX: 10,
      gapY: 0,
    });
  });

  it('supports gapX without gap', () => {
    expect(resolveDashboardLayout({ gapX: 24 })).toMatchObject({
      gapX: 24,
      gapY: 0,
    });
  });

  it('uses gapX only for widths and gapY only for heights', () => {
    const layout = resolveDashboardLayout({
      gapX: 24,
      gapY: 4,
      rowHeight: 50,
      containerWidth: 1200,
      items,
    });
    // columnWidth = (1200 - 24 * 11) / 12 = 78
    expect(layout.columnWidth).toBe(78);
    const [a, b] = layout.items;
    expect(a).toMatchObject({ width: 2 * 78 + 24, height: 2 * 50 + 4 });
    expect(b).toMatchObject({ left: 2 * (78 + 24), top: 2 * (50 + 4) });
    expect(layout.height).toBe(3 * 50 + 2 * 4);
  });

  it('stacks rows edge to edge with gapY 0', () => {
    const layout = resolveDashboardLayout({
      gapX: 16,
      gapY: 0,
      rowHeight: 40,
      containerWidth: 1000,
      items: [item('a', 0, 0, 1, 1), item('b', 0, 1, 1, 1)],
    });
    expect(layout.items.map((i) => i.top)).toEqual([0, 40]);
    expect(layout.height).toBe(80);
  });
});