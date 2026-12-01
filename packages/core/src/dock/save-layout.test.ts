import { describe, expect, it } from 'vitest';
import { DockLayoutError, type DockNode } from './document-area.js';
import { createDockModel, type DockLayout } from './layout.js';
import { createLayoutSaver, LAYOUT_SCHEMA_VERSION } from './save-layout.js';

function sample(): DockLayout {
  return {
    root: {
      type: 'split',
      id: 'root',
      orientation: 'horizontal',
      sizes: [0.3, 0.7],
      children: [
        {
          type: 'tabs',
          id: 'left',
          activePaneId: 'search',
          panes: [
            { id: 'explorer', kind: 'tool', title: 'Explorer', state: { scrollTop: 40 } },
            { id: 'search', kind: 'tool', title: 'Search', hidden: true },
          ],
        },
        {
          type: 'tabs',
          id: 'center',
          activePaneId: 'a',
          panes: [{ id: 'a', kind: 'document', title: 'A', state: { cursor: 3 } }],
        },
      ],
    },
    floating: [
      {
        id: 'f1',
        x: 10,
        y: 20,
        root: {
          type: 'tabs',
          id: 'ft',
          activePaneId: 'fp',
          panes: [
            { id: 'fp', kind: 'tool', hidden: true },
            { id: 'fq', kind: 'tool', state: { open: true } },
          ],
        },
      },
    ],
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

describe('F09 snapshot envelope', () => {
  it('has schemaVersion first, a root, and no undefined values', () => {
    const snapshot = createLayoutSaver(createDockModel(sample())).saveLayout();
    expect(Object.keys(snapshot)[0]).toBe('schemaVersion');
    expect(snapshot.schemaVersion).toBe(LAYOUT_SCHEMA_VERSION);
    expect(snapshot.root.type).toBe('split');
    expect(JSON.parse(JSON.stringify(snapshot))).toEqual(snapshot);
  });

  it('overrides a stale schemaVersion and preserves unknown properties', () => {
    const model = createDockModel({ ...sample(), schemaVersion: 0, custom: { keep: 1 } });
    const snapshot = createLayoutSaver(model).saveLayout();
    expect(snapshot.schemaVersion).toBe(LAYOUT_SCHEMA_VERSION);
    expect(snapshot.custom).toEqual({ keep: 1 });
  });

  it('saves an empty layout', () => {
    const snapshot = createLayoutSaver(
      createDockModel({ root: { type: 'split', children: [] } }),
    ).saveLayout();
    expect(snapshot).toEqual({
      schemaVersion: LAYOUT_SCHEMA_VERSION,
      root: { type: 'split', orientation: 'horizontal', children: [], sizes: [] },
    });
  });

  it('restores into a model with the same structure', () => {
    const model = createDockModel(sample());
    const snapshot = createLayoutSaver(model).saveLayout();
    expect(createDockModel(snapshot).getLayout().root).toEqual(model.getLayout().root);
  });
});

describe('F09 determinism and side effects', () => {
  it('two saves in a row are deep-equal', () => {
    const saver = createLayoutSaver(createDockModel(sample()));
    expect(saver.saveLayout()).toEqual(saver.saveLayout());
  });

  it('does not change the live layout, and snapshots are detached copies', () => {
    const model = createDockModel(sample());
    const before = JSON.stringify(model.getLayout());
    const saver = createLayoutSaver(model);
    const snapshot = saver.saveLayout({ includeHidden: false, includePaneState: false, includeFloating: false });
    snapshot.root.type = 'changed';
    expect(JSON.stringify(model.getLayout())).toBe(before);
  });

  it('reflects committed changes such as a resize', () => {
    const model = createDockModel(sample());
    const saver = createLayoutSaver(model);
    model.setSizes('root', [1, 1]);
    expect(saver.saveLayout().root.sizes).toEqual([0.5, 0.5]);
  });
});

describe('F09 save options', () => {
  const save = (options = {}) => createLayoutSaver(createDockModel(sample())).saveLayout(options);

  it('includes everything by default', () => {
    const snapshot = save();
    expect(snapshot.floating).toHaveLength(1);
    expect(byId(snapshot.root, 'left').panes).toHaveLength(2);
    expect(byId(snapshot.root, 'center').panes?.[0]?.state).toEqual({ cursor: 3 });
  });

  it('includeFloating: false removes the floating section', () => {
    const snapshot = save({ includeFloating: false });
    expect('floating' in snapshot).toBe(false);
  });

  it('includeHidden: false drops hidden panes and fixes the active pane', () => {
    const snapshot = save({ includeHidden: false });
    const left = byId(snapshot.root, 'left');
    expect(left.panes?.map((p) => p.id)).toEqual(['explorer']);
    expect(left.activePaneId).toBe('explorer');
    const floatingRoot = snapshot.floating?.[0]?.root;
    expect(floatingRoot?.panes?.map((p) => p.id)).toEqual(['fq']);
    expect(floatingRoot?.activePaneId).toBe('fq');
  });

  it('includePaneState: false strips pane state everywhere', () => {
    const snapshot = save({ includePaneState: false });
    expect(byId(snapshot.root, 'left').panes?.[0]).toEqual({ id: 'explorer', kind: 'tool', title: 'Explorer' });
    expect(byId(snapshot.root, 'center').panes?.[0]).not.toHaveProperty('state');
    expect(snapshot.floating?.[0]?.root?.panes?.[1]).not.toHaveProperty('state');
  });

  it('sets a null active pane when every pane of a group is hidden', () => {
    const model = createDockModel({
      root: {
        type: 'tabs',
        id: 'g',
        panes: [{ id: 'x', kind: 'tool', hidden: true }],
      },
    });
    const snapshot = createLayoutSaver(model).saveLayout({ includeHidden: false });
    expect(snapshot.root.panes).toEqual([]);
    expect(snapshot.root.activePaneId).toBeNull();
  });
});

describe('F09 beforeSave', () => {
  it('adds metadata under meta without changing the structure', () => {
    const model = createDockModel(sample());
    const saver = createLayoutSaver(model);
    const plain = saver.saveLayout();
    saver.on('beforeSave', (event) => {
      event.meta.savedBy = 'test';
    });
    const withMeta = saver.saveLayout();
    expect(withMeta.meta).toEqual({ savedBy: 'test' });
    expect({ ...withMeta, meta: undefined }).toEqual({ ...plain, meta: undefined });
    expect(model.getLayout().meta).toBeUndefined();
  });

  it('keeps existing meta and exposes the resolved options', () => {
    const model = createDockModel({ ...sample(), meta: { keep: true } });
    const saver = createLayoutSaver(model);
    let seen: unknown;
    saver.on('beforeSave', (event) => {
      seen = event.options;
      event.meta.extra = 1;
    });
    expect(saver.saveLayout({ includeHidden: false }).meta).toEqual({ keep: true, extra: 1 });
    expect(seen).toEqual({ includeFloating: true, includeHidden: false, includePaneState: true });
  });

  it('omits meta when nothing was added', () => {
    expect('meta' in createLayoutSaver(createDockModel(sample())).saveLayout()).toBe(false);
  });

  it('rejects non-serializable metadata and supports unsubscribing', () => {
    const saver = createLayoutSaver(createDockModel(sample()));
    const off = saver.on('beforeSave', (event) => {
      event.meta.fn = () => 1;
    });
    expect(() => saver.saveLayout()).toThrow(DockLayoutError);
    off();
    expect(() => saver.saveLayout()).not.toThrow();
  });
});

describe('F09 large layouts', () => {
  it('serializes 500 panes completely (timing is not asserted here)', () => {
    const panes = Array.from({ length: 500 }, (_, i) => ({
      id: `p${i}`,
      kind: 'document' as const,
      title: `P${i}`,
      state: { i },
    }));
    const model = createDockModel({ root: { type: 'tabs', id: 'g', panes } });
    const snapshot = createLayoutSaver(model).saveLayout({ includePaneState: false });
    expect(snapshot.root.panes).toHaveLength(500);
    expect(snapshot.root.panes?.[499]).toEqual({ id: 'p499', kind: 'document', title: 'P499' });
  });
});