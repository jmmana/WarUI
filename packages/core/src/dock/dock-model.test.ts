import { describe, expect, it, vi } from 'vitest';
import {
  createDockModel,
  dividerBounds,
  DockLayoutError,
  normalizeLayout,
  normalizeSizes,
  resizePair,
  type DockChangeEvent,
  type DockModel,
  type DockNode,
  type DockSplitNode,
  type DockTabsNode,
} from './index.js';

const threeRegion = () => ({
  version: 1,
  root: {
    type: 'split',
    orientation: 'vertical',
    sizes: [3, 1],
    children: [
      {
        type: 'split',
        orientation: 'horizontal',
        sizes: [1, 4],
        children: [
          { type: 'tabs', id: 'explorer', panes: [{ id: 'files', title: 'Files' }] },
          {
            type: 'tabs',
            id: 'editor',
            panes: [
              { id: 'a', title: 'a.ts' },
              { id: 'b', title: 'b.ts' },
            ],
            activePaneId: 'b',
          },
        ],
      },
      { type: 'tabs', id: 'console', panes: [{ id: 'out', title: 'Output' }] },
    ],
  },
});

const twoGroups = () => ({
  root: {
    type: 'split',
    id: 'root',
    children: [
      { type: 'tabs', id: 'g1', panes: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] },
      { type: 'tabs', id: 'g2', panes: [{ id: 'x' }, { id: 'y' }] },
    ],
  },
});

const root = (model: DockModel) => model.getLayout().root as DockSplitNode;
const group = (model: DockModel, id: string) =>
  root(model).children.find((child) => child.id === id) as DockTabsNode;
const ids = (model: DockModel, id: string) =>
  group(model, id).panes.map((pane) => pane.id);

function expectInvariant(node: DockNode): void {
  if (node.type === 'split') {
    node.children.forEach(expectInvariant);
    return;
  }
  if (node.panes.length === 0) expect(node.activePaneId).toBeNull();
  else expect(node.panes.map((p) => p.id)).toContain(node.activePaneId);
}

function record(model: DockModel): DockChangeEvent[] {
  const events: DockChangeEvent[] = [];
  model.on('layoutChange', (event) => events.push(event));
  return events;
}

describe('DOCK-A01-F01 layout tree', () => {
  it('returns the normalized supplied layout from getLayout()', () => {
    const input = threeRegion();
    const model = createDockModel(input);
    expect(model.getLayout()).toEqual(normalizeLayout(input).layout);
    expect(root(model).sizes).toEqual([0.75, 0.25]);
  });

  it('round-trips through JSON losslessly', () => {
    const layout = createDockModel(threeRegion()).getLayout();
    expect(JSON.parse(JSON.stringify(layout))).toEqual(layout);
  });

  it('does not expose internal state through getLayout()', () => {
    const model = createDockModel(threeRegion());
    (model.getLayout().root as DockSplitNode).children.length = 0;
    expect(root(model).children).toHaveLength(2);
  });

  it('generates deterministic ids in document order', () => {
    const { layout } = normalizeLayout({
      root: { type: 'split', children: [{ type: 'tabs', panes: [] }] },
    });
    expect(layout.root.id).toBe('split-1');
    expect((layout.root as DockSplitNode).children[0]?.id).toBe('tabs-2');
  });

  it('rejects functions and class instances', () => {
    expect(() =>
      createDockModel({ root: { type: 'split', children: [], onClick() {} } }),
    ).toThrow(DockLayoutError);
    expect(() =>
      createDockModel({ root: { type: 'split', children: [], at: new Date() } }),
    ).toThrow(DockLayoutError);
  });

  it('preserves unknown properties', () => {
    const model = createDockModel({
      meta: { owner: 'me' },
      root: {
        type: 'tabs',
        id: 't',
        flag: true,
        panes: [{ id: 'p', title: 'P', custom: { x: 1 } }],
      },
    });
    const layout = model.getLayout();
    expect(layout.meta).toEqual({ owner: 'me' });
    expect(layout.root.flag).toBe(true);
    expect((layout.root as DockTabsNode).panes[0]?.custom).toEqual({ x: 1 });
  });

  it('treats a missing root as an empty split', () => {
    const layout = createDockModel({}).getLayout();
    expect(layout.root).toMatchObject({ type: 'split', children: [], sizes: [] });
  });

  it('handles 25 nested levels', () => {
    let node: Record<string, unknown> = {
      type: 'tabs',
      id: 'leaf',
      panes: [{ id: 'p', title: 'P' }],
    };
    for (let i = 0; i < 25; i++) {
      node = { type: 'split', orientation: i % 2 ? 'horizontal' : 'vertical', children: [node] };
    }
    const model = createDockModel({ root: node });
    let depth = 0;
    let cursor: DockNode = model.getLayout().root;
    while (cursor.type === 'split' && cursor.children[0]) {
      cursor = cursor.children[0];
      depth++;
    }
    expect(depth).toBe(25);
    expect(cursor.id).toBe('leaf');
    expect(model.getWarnings().filter((w) => w.code === 'single-child-split')).toHaveLength(25);
  });

  it('fires ready exactly once', () => {
    const model = createDockModel(threeRegion());
    const spy = vi.fn();
    model.on('ready', spy);
    model.markReady();
    model.markReady();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('rejects invalid layouts', () => {
    expect(() => createDockModel(null)).toThrow(DockLayoutError);
    expect(() => createDockModel({ version: 2 })).toThrow(/version/);
    expect(() => createDockModel({ root: { type: 'grid' } })).toThrow(/type/);
    expect(() =>
      createDockModel({
        root: {
          type: 'split',
          children: [
            { type: 'tabs', panes: [{ id: 'p' }] },
            { type: 'tabs', panes: [{ id: 'p' }] },
          ],
        },
      }),
    ).toThrow(/more than one tab group/);
  });
});

describe('DOCK-A01-F02 split nodes', () => {
  const split = (sizes?: unknown) => ({
    root: {
      type: 'split',
      id: 's',
      sizes,
      children: [
        { type: 'tabs', id: 'l', panes: [] },
        { type: 'tabs', id: 'm', panes: [] },
        { type: 'tabs', id: 'r', panes: [] },
      ],
    },
  });

  it('normalizes sizes to sum 1', () => {
    const sizes = root(createDockModel(split([20, 60, 20]))).sizes;
    expect(sizes[0]).toBeCloseTo(0.2, 4);
    expect(sizes[1]).toBeCloseTo(0.6, 4);
    expect(sizes.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 4);
  });

  it('setSizes rescales proportionally and emits one resize event', () => {
    const model = createDockModel(split());
    const events = record(model);
    expect(model.setSizes('s', [2, 6, 2])).toBe(true);
    const sizes = root(model).sizes;
    expect(sizes[1]).toBeCloseTo(0.6, 4);
    expect(events.map((e) => e.reason)).toEqual(['resize']);
    expect(model.setSizes('s', [2, 6, 2])).toBe(false);
    expect(events).toHaveLength(1);
  });

  it('falls back to equal sizes on a length mismatch and warns', () => {
    const model = createDockModel(split([1, 2]));
    for (const size of root(model).sizes) expect(size).toBeCloseTo(1 / 3, 6);
    expect(model.getWarnings().map((w) => w.code)).toContain('sizes-length-mismatch');
  });

  it('clamps zero and negative sizes to the minimum', () => {
    const sizes = normalizeSizes([0, -1, 5], 3);
    expect(sizes[0]).toBeCloseTo(0.05, 6);
    expect(sizes[1]).toBeCloseTo(0.05, 6);
    expect(sizes[2]).toBeCloseTo(0.9, 6);
    expect(normalizeSizes([0, 0, 0], 3)).toEqual([1 / 3, 1 / 3, 1 / 3]);
    const model = createDockModel(split([0, -2, 4]));
    expect(model.getWarnings().map((w) => w.code)).toContain('sizes-clamped');
  });

  it('rejects invalid setSizes calls', () => {
    const model = createDockModel(split());
    expect(() => model.setSizes('s', [1, 2])).toThrow(DockLayoutError);
    expect(() => model.setSizes('nope', [1, 1, 1])).toThrow(/No node/);
    expect(() => model.setSizes('l', [])).toThrow(/not a split/);
  });

  it('keeps child order and ids when orientation changes', () => {
    const model = createDockModel(split([1, 2, 1]));
    const events = record(model);
    const before = root(model);
    model.setOrientation('s', 'vertical');
    const after = root(model);
    expect(after.orientation).toBe('vertical');
    expect(after.children.map((c) => c.id)).toEqual(before.children.map((c) => c.id));
    expect(after.sizes).toEqual(before.sizes);
    expect(events.map((e) => e.reason)).toEqual(['orientation']);
  });

  it('warns about invalid orientation and single-child splits', () => {
    const model = createDockModel({
      root: { type: 'split', orientation: 'diagonal', children: [{ type: 'tabs', panes: [] }] },
    });
    const codes = model.getWarnings().map((w) => w.code);
    expect(codes).toContain('invalid-orientation');
    expect(codes).toContain('single-child-split');
    expect(root(model).orientation).toBe('horizontal');
  });

  it('resizes a divider in 1% steps and to its bounds', () => {
    const base = [0.5, 0.5];
    expect(resizePair(base, 0, 0.51)).toEqual([0.51, 0.49]);
    const home = resizePair(base, 0, 0);
    expect(home[0]).toBeCloseTo(0.05, 6);
    expect(home[1]).toBeCloseTo(0.95, 6);
    const end = resizePair(base, 0, Infinity);
    expect(end[0]).toBeCloseTo(0.95, 6);
    expect(dividerBounds(base, 0).min).toBeCloseTo(0.05, 6);
    expect(resizePair(base, 5, 0.9)).toEqual(base);
  });
});

describe('DOCK-A01-F03 tab groups', () => {
  it('activates the first pane and warns when activePaneId is invalid', () => {
    const model = createDockModel({
      root: { type: 'tabs', id: 't', activePaneId: 'zzz', panes: [{ id: 'a' }, { id: 'b' }] },
    });
    expect((model.getLayout().root as DockTabsNode).activePaneId).toBe('a');
    expect(model.getWarnings().map((w) => w.code)).toContain('active-pane-missing');
  });

  it('uses null for an empty group and defaults titles to ids', () => {
    const empty = createDockModel({ root: { type: 'tabs', id: 't', panes: [] } });
    expect((empty.getLayout().root as DockTabsNode).activePaneId).toBeNull();
    const titled = createDockModel({ root: { type: 'tabs', id: 't', panes: [{ id: 'a' }] } });
    expect((titled.getLayout().root as DockTabsNode).panes[0]?.title).toBe('a');
  });

  it('de-duplicates panes inside one group', () => {
    const model = createDockModel({
      root: { type: 'tabs', id: 't', panes: [{ id: 'a' }, { id: 'a' }, { id: 'b' }] },
    });
    expect((model.getLayout().root as DockTabsNode).panes.map((p) => p.id)).toEqual(['a', 'b']);
    expect(model.getWarnings().map((w) => w.code)).toContain('duplicate-pane');
  });

  it('activates a pane and skips no-op activation', () => {
    const model = createDockModel(twoGroups());
    const events = record(model);
    expect(model.activatePane('b')).toBe(true);
    expect(model.activatePane('b')).toBe(false);
    expect(group(model, 'g1').activePaneId).toBe('b');
    expect(events.map((e) => e.reason)).toEqual(['activate']);
    expect(() => model.activatePane('nope')).toThrow(/No pane/);
  });

  it('activates the next pane, or the previous one, when the active pane is removed', () => {
    const model = createDockModel(twoGroups());
    model.activatePane('b');
    model.removePane('b');
    expect(group(model, 'g1').activePaneId).toBe('c');
    model.removePane('c');
    expect(group(model, 'g1').activePaneId).toBe('a');
    model.removePane('a');
    expect(group(model, 'g1').activePaneId).toBeNull();
    expectInvariant(model.getLayout().root);
  });

  it('keeps the active pane when an inactive pane is removed', () => {
    const model = createDockModel(twoGroups());
    model.removePane('c');
    expect(group(model, 'g1').activePaneId).toBe('a');
  });

  it('moves a pane between groups with one move event', () => {
    const model = createDockModel(twoGroups());
    const events = record(model);
    model.movePane('a', 'g2', 1);
    expect(ids(model, 'g1')).toEqual(['b', 'c']);
    expect(ids(model, 'g2')).toEqual(['x', 'a', 'y']);
    expect(group(model, 'g1').activePaneId).toBe('b');
    expect(group(model, 'g2').activePaneId).toBe('a');
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ reason: 'move', nodeId: 'g2', paneId: 'a' });
    expectInvariant(model.getLayout().root);
  });

  it('reorders inside a group and treats the same position as a no-op', () => {
    const model = createDockModel(twoGroups());
    const events = record(model);
    expect(model.movePane('a', 'g1', 2)).toBe(true);
    expect(ids(model, 'g1')).toEqual(['b', 'c', 'a']);
    expect(group(model, 'g1').activePaneId).toBe('a');
    expect(model.movePane('a', 'g1', 2)).toBe(false);
    expect(events).toHaveLength(1);
    expect(() => model.movePane('a', 'root', 0)).toThrow(/No tab group/);
  });

  it('keeps an emptied group by default', () => {
    const model = createDockModel(twoGroups());
    model.movePane('x', 'g1', 0);
    model.movePane('y', 'g1', 0);
    expect(group(model, 'g2').panes).toEqual([]);
    expect(group(model, 'g2').activePaneId).toBeNull();
    expectInvariant(model.getLayout().root);
  });

  it('removes an emptied group when empty groups are disallowed', () => {
    const model = createDockModel(twoGroups(), { allowEmptyTabGroups: false });
    model.movePane('x', 'g1', 0);
    model.movePane('y', 'g1', 0);
    expect(root(model).children.map((c) => c.id)).toEqual(['g1']);
    expect(root(model).sizes).toEqual([1]);
    expectInvariant(model.getLayout().root);
  });

  it('keeps activePaneId valid after a sequence of mutations', () => {
    const model = createDockModel(twoGroups());
    model.activatePane('c');
    model.movePane('c', 'g2', 0);
    model.removePane('x');
    model.movePane('a', 'g2', 5);
    model.removePane('y');
    expectInvariant(model.getLayout().root);
  });
});