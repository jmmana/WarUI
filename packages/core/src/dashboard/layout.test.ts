import { describe, expect, it } from 'vitest';
import {
  createDashboardLayout,
  type DashboardItem,
  type DashboardLayoutChange,
} from './layout.js';

function create(
  options: Parameters<typeof createDashboardLayout>[0] = {},
  development = true,
) {
  const warnings: string[] = [];
  const model = createDashboardLayout({
    development,
    onWarning: (message) => warnings.push(message),
    ...options,
  });
  return { model, warnings };
}

const four: DashboardItem[] = [
  { id: 'a', x: 0, y: 0, w: 6, h: 2 },
  { id: 'b', x: 6, y: 0, w: 6, h: 2 },
  { id: 'c', x: 0, y: 2, w: 4, h: 3 },
  { id: 'd', x: 4, y: 2, w: 4, h: 3 },
];

describe('basic grid definition (F01)', () => {
  it('uses defaults of 12 columns and 100px rows', () => {
    const { model } = create();
    expect(model.getOptions().columns).toBe(12);
    expect(model.getOptions().rowHeight).toBe(100);
  });

  it('divides 1200px into twelve 100px columns', () => {
    const { model } = create({ items: four });
    const layout = model.resolve(1200);
    expect(layout.columnWidth).toBe(100);
    expect(layout.items.find((i) => i.id === 'b')?.left).toBe(600);
    expect(layout.items.find((i) => i.id === 'b')?.width).toBe(600);
  });

  it('renders h=3 at 240px for rowHeight 80', () => {
    const { model } = create({ rowHeight: 80, items: four });
    expect(model.resolve(1200).items.find((i) => i.id === 'c')?.height).toBe(
      240,
    );
  });

  it('sets container height to max(y + h) x rowHeight', () => {
    const { model } = create({ rowHeight: 80, items: four });
    const layout = model.resolve(1200);
    expect(layout.rows).toBe(5);
    expect(layout.height).toBe(400);
  });

  it('has zero height for an empty items array', () => {
    expect(create().model.resolve(1200).height).toBe(0);
  });

  it('floors fractional and clamps invalid column counts with a warning', () => {
    expect(create({ columns: 6.9 }).model.getOptions().columns).toBe(6);
    for (const columns of [0, -4, 0.5]) {
      const { model, warnings } = create({ columns });
      expect(model.getOptions().columns).toBe(1);
      expect(warnings).toHaveLength(1);
    }
  });

  it('supports a single column and fits items into it', () => {
    const { model } = create({ columns: 1, items: four });
    const layout = model.resolve(300);
    expect(layout.columnWidth).toBe(300);
    for (const item of layout.items) {
      expect(item.x).toBe(0);
      expect(item.w).toBe(1);
    }
  });

  it('normalizes items that no longer fit after columns shrink', () => {
    const { model } = create({
      items: [{ id: 'a', x: 10, y: 0, w: 6, h: 1 }],
    });
    model.update({ columns: 8 });
    const [item] = model.getOptions().items;
    expect(item).toEqual({ id: 'a', x: 2, y: 0, w: 6, h: 1 });
    model.update({ columns: 4 });
    expect(model.getOptions().items[0]).toEqual({
      id: 'a',
      x: 0,
      y: 0,
      w: 4,
      h: 1,
    });
  });

  it('collapses horizontal geometry while the container is hidden', () => {
    const { model, warnings } = create({ rowHeight: 80, items: four });
    const layout = model.resolve(0);
    expect(layout.columnWidth).toBe(0);
    expect(layout.items.every((item) => item.width === 0)).toBe(true);
    expect(layout.height).toBe(400);
    expect(warnings).toHaveLength(0);
  });

  it('orders items by y then x', () => {
    const { model } = create({
      items: [
        { id: 'b', x: 0, y: 1, w: 2, h: 1 },
        { id: 'c', x: 6, y: 0, w: 2, h: 1 },
        { id: 'a', x: 0, y: 0, w: 2, h: 1 },
      ],
    });
    expect(model.resolve(1200).items.map((i) => i.id)).toEqual([
      'a',
      'c',
      'b',
    ]);
  });

  it('emits exactly one layoutChange per columns or rowHeight change', () => {
    const { model } = create({ items: four });
    const changes: DashboardLayoutChange[] = [];
    model.on('layoutChange', (change) => changes.push(change));
    model.update({ columns: 6 });
    expect(changes).toHaveLength(1);
    expect(changes[0]?.changed).toEqual(['columns']);
    model.update({ rowHeight: 50 });
    expect(changes).toHaveLength(2);
    expect(changes[1]?.changed).toEqual(['rowHeight']);
    model.update({ rowHeight: 50, columns: 6 });
    expect(changes).toHaveLength(2);
  });

  it('stops delivering events after unsubscribe', () => {
    const { model } = create();
    let count = 0;
    const off = model.on('layoutChange', () => count++);
    off();
    model.update({ columns: 4 });
    expect(count).toBe(0);
  });

  it('warns about duplicate ids in development builds only', () => {
    const items = [
      { id: 'a', x: 0, y: 0, w: 1, h: 1 },
      { id: 'a', x: 1, y: 0, w: 1, h: 1 },
    ];
    const dev = create({ items }, true);
    expect(dev.warnings).toEqual(['items: duplicate id "a".']);
    const prod = create({ items }, false);
    expect(prod.warnings).toHaveLength(0);
  });
});

describe('uniform gap (F02)', () => {
  const widths: [number, number][] = [
    [0, 100],
    [8, 76],
    [48, 56],
  ];

  it.each(widths)('computes column width for gap %i', (gap, expected) => {
    const width = gap === 8 ? 1000 : 1200;
    const { model } = create({ gap });
    expect(model.resolve(width).columnWidth).toBeCloseTo(
      gap === 8 ? 76 : expected,
      6,
    );
  });

  it('computes item width and height with internal gaps', () => {
    const { model } = create({
      gap: 8,
      rowHeight: 80,
      items: [{ id: 'a', x: 1, y: 1, w: 2, h: 2 }],
    });
    const [item] = model.resolve(1000).items;
    expect(item?.width).toBe(160); // 2 x 76 + 8
    expect(item?.height).toBe(168); // 2 x 80 + 8
    expect(item?.left).toBe(84); // 1 x (76 + 8)
    expect(item?.top).toBe(88); // 1 x (80 + 8)
  });

  it('includes gaps between rows in the container height', () => {
    const { model } = create({
      gap: 8,
      rowHeight: 80,
      items: [{ id: 'a', x: 0, y: 1, w: 1, h: 2 }],
    });
    const layout = model.resolve(1000);
    expect(layout.height).toBe(256);
    const [item] = layout.items;
    expect(item && item.top + item.height).toBe(256);
  });

  it('matches the 48px gap geometry', () => {
    const { model } = create({
      gap: 48,
      items: [{ id: 'a', x: 1, y: 0, w: 3, h: 1 }],
    });
    const [item] = model.resolve(1200).items;
    expect(item?.width).toBe(264); // 3 x 56 + 2 x 48
    expect(item?.left).toBe(104);
  });

  it('produces edge-to-edge items without seams at gap 0', () => {
    const { model } = create({
      gap: 0,
      items: Array.from({ length: 12 }, (_, x) => ({
        id: `i${x}`,
        x,
        y: 0,
        w: 1,
        h: 1,
      })),
    });
    const items = model.resolve(1000).items;
    for (let i = 0; i < items.length - 1; i++) {
      const item = items[i];
      const next = items[i + 1];
      expect(item && item.left + item.width).toBe(next?.left);
    }
    const last = items[11];
    expect(last && last.left + last.width).toBe(1000);
  });

  it('clamps column width to 1px with a warning when gap is too large', () => {
    const { model, warnings } = create({ gap: 20 });
    expect(model.resolve(100).columnWidth).toBe(1);
    expect(warnings).toHaveLength(1);
  });

  it('rounds fractional gaps and treats negative gaps as 0', () => {
    expect(create({ gap: 7.6 }).model.getOptions().gapX).toBe(8);
    const negative = create({ gap: -5 }).model.getOptions();
    expect(negative.gapX).toBe(0);
    expect(negative.gapY).toBe(0);
  });
});

describe('independent gutters (F03)', () => {
  it('uses gap for both axes when only gap is set', () => {
    const options = create({ gap: 16 }).model.getOptions();
    expect([options.gapX, options.gapY]).toEqual([16, 16]);
  });

  it('lets gapX and gapY take precedence over gap', () => {
    const options = create({ gap: 10, gapX: 20 }).model.getOptions();
    expect([options.gapX, options.gapY]).toEqual([20, 10]);
    const both = create({ gap: 10, gapX: 24, gapY: 4 }).model.getOptions();
    expect([both.gapX, both.gapY]).toEqual([24, 4]);
  });

  it('accepts gapX while gap is undefined', () => {
    const options = create({ gapX: 24 }).model.getOptions();
    expect([options.gapX, options.gapY]).toEqual([24, 0]);
  });

  it('honours gapY=0 over a larger gap', () => {
    const options = create({ gap: 16, gapY: 0 }).model.getOptions();
    expect([options.gapX, options.gapY]).toEqual([16, 0]);
  });

  it('uses gapX only for widths and gapY only for heights', () => {
    const { model } = create({
      gapX: 24,
      gapY: 4,
      rowHeight: 80,
      items: [{ id: 'a', x: 0, y: 0, w: 2, h: 2 }],
    });
    const layout = model.resolve(1000);
    expect(layout.columnWidth).toBeCloseTo((1000 - 24 * 11) / 12, 6);
    const [item] = layout.items;
    expect(item?.height).toBe(164); // 2 x 80 + 4
    expect(item?.width).toBe(
      Math.round(2 * layout.columnWidth + 24),
    );
  });

  it('emits layoutChange for a gutter change and not for a no-op', () => {
    const { model } = create({ gap: 8 });
    const changes: DashboardLayoutChange[] = [];
    model.on('layoutChange', (change) => changes.push(change));
    model.update({ gapX: 8 }); // effective values unchanged
    expect(changes).toHaveLength(0);
    model.update({ gapY: 4 });
    expect(changes).toHaveLength(1);
    expect(changes[0]?.changed).toEqual(['gapY']);
    model.update({ gapY: undefined });
    expect(model.getOptions().gapY).toBe(8);
  });
});