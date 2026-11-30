import { describe, expect, it } from 'vitest';
import { DockLayoutError, type DockNode } from './document-area.js';
import {
  createDockModel,
  MIN_SIZE,
  normalizeLayout,
  normalizeSizes,
  resizeDividerByKey,
  type DockLayout,
  type LayoutChangeEvent,
} from './layout.js';

function sample(): DockLayout {
  return {
    meta: { keep: true },
    root: {
      type: 'split',
      id: 'root',
      orientation: 'horizontal',
      sizes: [0.2, 0.8],
      children: [
        {
          type: 'tabs',
          id: 'left',
          panes: [{ id: 'explorer', kind: 'tool', title: 'Explorer' }],
          activePaneId: 'explorer',
        },
        {
          type: 'tabs',
          id: 'center',
          custom: { keep: true },
          panes: [
            { id: 'a', kind: 'document', title: 'A' },
            { id: 'b', kind: 'document', title: 'B' },
            { id: 'c', kind: 'document', title: 'C' },
          ],
          activePaneId: 'a',
        },
      ],
    },
  };
}

function byId(node: DockNode, id: string): DockNode {
  if (node.id === id) return node;
  for (const child of node.children ?? []) {
    try {
      return byId(child, id);
    } catch {
      /* keep searching */
    }
  }
  throw new Error(`missing ${id}`);
}

const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0);

function record(model: ReturnType<typeof createDockModel>) {
  const events: LayoutChangeEvent[] = [];
  model.on('layoutChange', (e) => events.push(e));
  return events;
}

describe('F01 declarative layout tree', () => {
  it('returns the supplied layout after normalization', () => {
    const input = sample();
    const model = createDockModel(input);
    expect(model.getLayout()).toEqual(normalizeLayout(input).layout);
    expect(model.getLayout()).toEqual(input);
  });

  it('round-trips through JSON losslessly', () => {
    const layout = createDockModel(sample()).getLayout();
    expect(JSON.parse(JSON.stringify(layout))).toEqual(layout);
  });

  it('does not mutate the input and isolates getLayout() copies', () => {
    const input = sample();
    const snapshot = JSON.stringify(input);
    const model = createDockModel(input);
    model.activatePane('b');
    model.getLayout().root.type = 'changed';
    expect(JSON.stringify(input)).toBe(snapshot);
    expect(model.getLayout().root.type).toBe('split');
  });

  it('preserves unknown properties', () => {
    const layout = createDockModel(sample()).getLayout();
    expect(layout.meta).toEqual({ keep: true });
    expect(byId(layout.root, 'center').custom).toEqual({ keep: true });
  });

  it('accepts an empty root', () => {
    const layout = createDockModel({ root: { type: 'split', children: [] } });
    expect(layout.getLayout().root.children).toEqual([]);
    expect(layout.getLayout().root.sizes).toEqual([]);
    expect(
      createDockModel({ root: { type: 'tabs' } }).getLayout().root,
    ).toMatchObject({ panes: [], activePaneId: null });
  });

  it('handles trees nested 25 levels deep', () => {
    let root: DockNode = sample().root;
    for (let i = 0; i < 25; i++) root = { type: 'split', children: [root] };
    const layout = createDockModel({ root }).getLayout();
    let depth = 0;
    for (let n: DockNode | undefined = layout.root; n?.type === 'split'; n = n.children?.[0]) depth++;
    expect(depth).toBe(26);
  });

  it('rejects invalid layouts', () => {
    expect(() => createDockModel({} as DockLayout)).toThrow(DockLayoutError);
    expect(() => createDockModel(null as unknown as DockLayout)).toThrow(DockLayoutError);
    expect(() => createDockModel({ root: {} as DockNode })).toThrow(DockLayoutError);
    expect(() =>
      createDockModel({ root: { type: 'tabs', panes: [{} as never] } }),
    ).toThrow(DockLayoutError);
  });

  it('fires ready exactly once after the first render', () => {
    const model = createDockModel(sample());
    let count = 0;
    model.on('ready', () => count++);
    expect(count).toBe(0);
    model.markRendered();
    model.markRendered();
    expect(count).toBe(1);
  });

  it('supports unsubscribing', () => {
    const model = createDockModel(sample());
    let count = 0;
    const off = model.on('layoutChange', () => count++);
    model.activatePane('b');
    off();
    model.activatePane('c');
    expect(count).toBe(1);
  });
});

describe('F02 split nodes', () => {
  it('normalizes sizes to sum to 1', () => {
    const layout = normalizeLayout({
      root: {
        type: 'split',
        sizes: [2, 6, 2],
        children: [{ type: 'tabs' }, { type: 'tabs' }, { type: 'tabs' }],
      },
    }).layout;
    const sizes = layout.root.sizes as number[];
    expect(Math.abs(sum(sizes) - 1)).toBeLessThan(0.0001);
    expect(sizes[1]).toBeCloseTo(0.6);
  });

  it('falls back to equal sizes with a warning on length mismatch', () => {
    const { layout, warnings } = normalizeLayout({
      root: { type: 'split', sizes: [1], children: [{ type: 'tabs' }, { type: 'tabs' }] },
    });
    expect(layout.root.sizes).toEqual([0.5, 0.5]);
    expect(warnings.map((w) => w.code)).toEqual(['sizes-mismatch']);
  });

  it('uses equal sizes silently when sizes are absent', () => {
    const { layout, warnings } = normalizeLayout({
      root: { type: 'split', children: [{ type: 'tabs' }, { type: 'tabs' }] },
    });
    expect(layout.root.sizes).toEqual([0.5, 0.5]);
    expect(warnings).toEqual([]);
  });

  it('clamps zero and negative sizes to the minimum', () => {
    const { sizes } = normalizeSizes([0, -3, 1], 3);
    expect(sum(sizes)).toBeCloseTo(1);
    expect(sizes[0]).toBeGreaterThan(0);
    expect(sizes[1]).toBeCloseTo(sizes[0] ?? 0);
    expect(normalizeSizes([Number.NaN, 1], 2).mismatch).toBe(true);
  });

  it('flags single-child splits and invalid orientation', () => {
    const { layout, warnings } = normalizeLayout({
      root: { type: 'split', orientation: 'diagonal', children: [{ type: 'tabs' }] },
    });
    expect(layout.root.orientation).toBe('horizontal');
    expect(warnings.map((w) => w.code).sort()).toEqual([
      'invalid-orientation',
      'single-child-split',
    ]);
  });

  it('setSizes rescales proportionally and emits one resize event', () => {
    const model = createDockModel(sample());
    const events = record(model);
    model.setSizes('root', [1, 3]);
    expect(model.getLayout().root.sizes).toEqual([0.25, 0.75]);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ reason: 'resize', nodeId: 'root' });
  });

  it('setSizes is a no-op when nothing changes', () => {
    const model = createDockModel(sample());
    const events = record(model);
    model.setSizes('root', [0.2, 0.8]);
    expect(events).toHaveLength(0);
  });

  it('setSizes rejects unknown or non-split nodes and warns on mismatch', () => {
    const model = createDockModel(sample());
    expect(() => model.setSizes('nope', [1])).toThrow(DockLayoutError);
    expect(() => model.setSizes('left', [1])).toThrow(DockLayoutError);
    model.setSizes('root', [1, 2, 3]);
    expect(model.getLayout().root.sizes).toEqual([0.5, 0.5]);
    expect(model.getWarnings().some((w) => w.code === 'sizes-mismatch')).toBe(true);
  });

  it('keeps child order and ids when orientation changes', () => {
    const layout = createDockModel(sample()).getLayout();
    const flipped = createDockModel({
      ...layout,
      root: { ...layout.root, orientation: 'vertical' },
    }).getLayout();
    expect(flipped.root.children?.map((c) => c.id)).toEqual(['left', 'center']);
    expect(flipped.root.sizes).toEqual(layout.root.sizes);
  });

  describe('keyboard resize', () => {
    it('moves 1% with arrows and 10% with Shift', () => {
      const small = resizeDividerByKey([0.5, 0.5], 0, 'ArrowRight');
      expect(small[0]).toBeCloseTo(0.51);
      expect(small[1]).toBeCloseTo(0.49);
      expect(resizeDividerByKey([0.5, 0.5], 0, 'ArrowLeft', true)[0]).toBeCloseTo(0.4);
      expect(resizeDividerByKey([0.5, 0.5], 0, 'ArrowDown')[0]).toBeCloseTo(0.51);
      expect(resizeDividerByKey([0.5, 0.5], 0, 'ArrowUp')[0]).toBeCloseTo(0.49);
    });

    it('collapses to the minimum or maximum with Home and End', () => {
      expect(resizeDividerByKey([0.5, 0.5], 0, 'Home')).toEqual([MIN_SIZE, 1 - MIN_SIZE]);
      const end = resizeDividerByKey([0.5, 0.5], 0, 'End');
      expect(end[0]).toBeCloseTo(1 - MIN_SIZE);
      expect(end[1]).toBeCloseTo(MIN_SIZE);
    });

    it('never goes below the minimum and keeps the total', () => {
      const out = resizeDividerByKey([0.2, 0.3, 0.5], 0, 'Home');
      expect(sum(out)).toBeCloseTo(1);
      expect(resizeDividerByKey([0.06, 0.94], 0, 'ArrowLeft', true)[0]).toBeCloseTo(MIN_SIZE);
    });

    it('ignores unknown keys and bad indexes', () => {
      expect(resizeDividerByKey([0.5, 0.5], 0, 'x')).toEqual([0.5, 0.5]);
      expect(resizeDividerByKey([0.5, 0.5], 1, 'Home')).toEqual([0.5, 0.5]);
    });
  });
});

describe('F03 tab groups', () => {
  it('activates the first pane and warns when activePaneId is invalid', () => {
    const { layout, warnings } = normalizeLayout({
      root: {
        type: 'tabs',
        panes: [
          { id: 'x', kind: 'tool' },
          { id: 'y', kind: 'tool' },
        ],
        activePaneId: 'zzz',
      },
    });
    expect(layout.root.activePaneId).toBe('x');
    expect(warnings.map((w) => w.code)).toEqual(['invalid-active-pane']);
  });

  it('activates the first pane silently when none is set and nulls empty groups', () => {
    const tabs = normalizeLayout({
      root: { type: 'tabs', panes: [{ id: 'x', kind: 'tool' }] },
    });
    expect(tabs.layout.root.activePaneId).toBe('x');
    expect(tabs.warnings).toEqual([]);
    expect(
      normalizeLayout({ root: { type: 'tabs', panes: [], activePaneId: 'x' } }).layout.root
        .activePaneId,
    ).toBeNull();
  });

  it('de-duplicates panes inside a group', () => {
    const { layout, warnings } = normalizeLayout({
      root: {
        type: 'tabs',
        panes: [
          { id: 'x', kind: 'tool', title: 'first' },
          { id: 'x', kind: 'tool', title: 'second' },
        ],
      },
    });
    expect(layout.root.panes).toEqual([{ id: 'x', kind: 'tool', title: 'first' }]);
    expect(warnings.map((w) => w.code)).toEqual(['duplicate-pane']);
  });

  it('activatePane updates the group and emits one event', () => {
    const model = createDockModel(sample());
    const events = record(model);
    model.activatePane('c');
    expect(byId(model.getLayout().root, 'center').activePaneId).toBe('c');
    model.activatePane('c');
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ reason: 'activate', paneId: 'c', nodeId: 'center' });
    expect(() => model.activatePane('nope')).toThrow(DockLayoutError);
  });

  it('reorders inside a group with one move event', () => {
    const model = createDockModel(sample());
    const events = record(model);
    model.movePane('a', 'center', 2);
    const center = byId(model.getLayout().root, 'center');
    expect(center.panes?.map((p) => p.id)).toEqual(['b', 'c', 'a']);
    expect(center.activePaneId).toBe('a');
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ reason: 'move', paneId: 'a', index: 2 });
  });

  it('is a no-op when moving a pane to its own position', () => {
    const model = createDockModel(sample());
    const events = record(model);
    model.movePane('b', 'center', 1);
    model.movePane('a', 'center', -5);
    expect(events).toHaveLength(0);
  });

  it('supports Ctrl+Shift+PageUp/PageDown style reordering via index +/- 1', () => {
    const model = createDockModel(sample());
    model.movePane('b', 'center', 1 + 1);
    expect(byId(model.getLayout().root, 'center').panes?.map((p) => p.id)).toEqual(['a', 'c', 'b']);
    model.movePane('b', 'center', 2 - 1);
    expect(byId(model.getLayout().root, 'center').panes?.map((p) => p.id)).toEqual(['a', 'b', 'c']);
    const before = model.getLayout();
    model.movePane('b', 'center', 1 - 1 - 1);
    expect(model.getLayout().root).not.toEqual(before.root);
  });

  it('moves across groups, keeps the pane id and activates it in the target', () => {
    const model = createDockModel(sample());
    const events = record(model);
    model.movePane('explorer', 'center', 1);
    const center = byId(model.getLayout().root, 'center');
    expect(center.panes?.map((p) => p.id)).toEqual(['a', 'explorer', 'b', 'c']);
    expect(center.activePaneId).toBe('explorer');
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      reason: 'move',
      paneId: 'explorer',
      fromGroupId: 'left',
      nodeId: 'center',
    });
  });

  it('activates the next pane, or the previous one if last, when the active pane leaves', () => {
    const next = createDockModel(sample());
    next.movePane('a', 'left', 0);
    expect(byId(next.getLayout().root, 'center').activePaneId).toBe('b');

    const last = createDockModel(sample());
    last.activatePane('c');
    last.movePane('c', 'left', 0);
    expect(byId(last.getLayout().root, 'center').activePaneId).toBe('b');
  });

  it('keeps an empty group by default with a null activePaneId', () => {
    const model = createDockModel(sample());
    model.movePane('explorer', 'center', 0);
    const left = byId(model.getLayout().root, 'left');
    expect(left.panes).toEqual([]);
    expect(left.activePaneId).toBeNull();
  });

  it('removes the emptied group and rescales sizes when empty groups are disallowed', () => {
    const model = createDockModel(sample(), { allowEmptyGroups: false });
    model.movePane('explorer', 'center', 0);
    const root = model.getLayout().root;
    expect(root.children?.map((c) => c.id)).toEqual(['center']);
    expect(root.sizes).toEqual([1]);
  });

  it('never removes the root group', () => {
    const model = createDockModel(
      { root: { type: 'tabs', id: 'only', panes: [{ id: 'p', kind: 'tool' }] } },
      { allowEmptyGroups: false },
    );
    model.movePane('p', 'only', 0);
    expect(model.getLayout().root.panes).toHaveLength(1);
  });

  it('rejects unknown panes and target groups', () => {
    const model = createDockModel(sample());
    expect(() => model.movePane('nope', 'center', 0)).toThrow(DockLayoutError);
    expect(() => model.movePane('a', 'nope', 0)).toThrow(DockLayoutError);
    expect(() => model.movePane('a', 'root', 0)).toThrow(DockLayoutError);
  });

  it('keeps activePaneId valid after every mutation', () => {
    const model = createDockModel(sample());
    const check = () => {
      for (const id of ['left', 'center']) {
        const group = byId(model.getLayout().root, id);
        const ids = group.panes?.map((p) => p.id) ?? [];
        if (ids.length === 0) expect(group.activePaneId).toBeNull();
        else expect(ids).toContain(group.activePaneId);
      }
    };
    model.movePane('a', 'left', 0);
    check();
    model.movePane('explorer', 'center', 0);
    check();
    model.activatePane('b');
    check();
    model.movePane('b', 'left', 5);
    check();
  });
});