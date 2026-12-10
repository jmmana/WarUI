import { describe, expect, it, vi } from 'vitest';
import {
  applyLayoutPatch,
  assignIds,
  bringToFront,
  collapse,
  createChangeEmitter,
  createContentRegistry,
  createIdGenerator,
  createLayoutHistory,
  createLayoutStorage,
  createMemoryAdapter,
  createMigrator,
  createPresetStore,
  diffLayouts,
  dockPane,
  exportSubtree,
  expand,
  findNodes,
  floatPane,
  getFloating,
  getNode,
  getNodePath,
  getVersionInfo,
  handleMissingContent,
  hasNode,
  importSubtree,
  invertPatch,
  dockLayoutHash,
  loadLayout,
  parseSize,
  reconcileBounds,
  repairLayout,
  resetLayout,
  resolveSizes,
  saveLayout,
  stringifyLayout,
  updatePaneState,
  validateDockLayout,
  SCHEMA_VERSION,
} from '../index.js';
import type { ChangeEvent, DockLayout, SizeSpec } from '../index.js';

const base = (): DockLayout => ({
  root: {
    type: 'split',
    id: 'root',
    orientation: 'horizontal',
    sizes: [0.3, 0.7],
    children: [
      {
        type: 'tabs',
        id: 'left',
        activePaneId: 'a',
        panes: [
          { id: 'a', kind: 'tool', title: 'A' },
          { id: 'b', kind: 'tool', title: 'B' },
        ],
      },
      {
        type: 'documentArea',
        id: 'center',
        activePaneId: 'd1',
        panes: [{ id: 'd1', kind: 'document', title: 'D1' }],
      },
    ],
  },
});

describe('floating (F05)', () => {
  it('floats, raises and re-docks', () => {
    let l = floatPane(base(), 'a', { x: 10, y: 10, width: 200, height: 100 });
    expect(getFloating(l)).toHaveLength(1);
    l = floatPane(l, 'd1', { x: 0, y: 0, width: 100, height: 100 });
    const first = getFloating(l)[0]!;
    l = bringToFront(l, first.id);
    expect(getFloating(l).find((w) => w.id === first.id)!.zIndex).toBe(3);
    l = dockPane(l, 'a', { groupId: 'left', index: 0 });
    expect(l['floating']).toHaveLength(1);
    expect(getNode(l, 'left')!.panes!.map((p) => p.id)).toEqual(['a', 'b']);
    expect(() =>
      floatPane(base(), 'zz', { x: 0, y: 0, width: 1, height: 1 }),
    ).toThrow();
  });
});

describe('lookup (F06)', () => {
  it('finds nodes and paths', () => {
    expect(hasNode(base(), 'left')).toBe(true);
    expect(getNodePath(base(), 'left')).toEqual(['root', 'left']);
    expect(findNodes(base(), (n) => n.type === 'tabs')).toHaveLength(1);
    const gen = createIdGenerator(['tabs-1']);
    expect(gen('tabs')).toBe('tabs');
    expect(gen('tabs')).toBe('tabs-2');
    const withIds = assignIds({ root: { type: 'tabs', panes: [] } });
    expect(withIds.root.id).toBe('tabs');
  });
});

describe('content (F07)', () => {
  it('mounts and unmounts', () => {
    const reg = createContentRegistry<string>();
    reg.registerContent('k', (p) => `v${String(p['n'])}`);
    const seen = vi.fn();
    reg.on('paneMount', seen);
    expect(reg.mount('p', 'k', { n: 1 })).toBe('v1');
    expect(seen).toHaveBeenCalledWith({ paneId: 'p', contentKey: 'k' });
    expect(reg.unregisterContent('k')).toBe(true);
    expect(() => reg.mount('p', 'k')).toThrow();
  });
});

describe('constraints (F08)', () => {
  it('resolves px, fr, min/max and collapse', () => {
    expect(parseSize('200px')).toEqual({ value: 200, unit: 'px' });
    expect(
      resolveSizes(
        [
          { value: 100, unit: 'px' },
          { value: 1, unit: 'fr' },
          { value: 1, unit: 'fr' },
        ],
        500,
      ),
    ).toEqual([100, 200, 200]);
    expect(
      resolveSizes(
        [
          { value: 1, unit: 'fr', maxSize: 100 },
          { value: 1, unit: 'fr' },
        ],
        500,
      ),
    ).toEqual([100, 400]);
    const c = collapse({ value: 1, unit: 'fr' as const });
    expect(resolveSizes([c, { value: 1, unit: 'fr' }], 300)).toEqual([0, 300]);
    expect((expand(c) as SizeSpec).collapsed).toBeUndefined();
  });
});

describe('snapshot (F09-F11, F14)', () => {
  it('saves with options and restores with fallback', () => {
    const l = floatPane(base(), 'a', { x: 0, y: 0, width: 5, height: 5 });
    expect(saveLayout(l).schemaVersion).toBe(SCHEMA_VERSION);
    expect(
      saveLayout(l, { includeFloating: false })['floating'],
    ).toBeUndefined();
    expect(loadLayout(saveLayout(base())).ok).toBe(true);
    expect(() => loadLayout({})).toThrow();
    const r = loadLayout({}, { onError: 'fallback', fallback: base() });
    expect(r.ok).toBe(false);
    expect(getVersionInfo({ schemaVersion: 9 }).newer).toBe(true);
  });
  it('resets keeping documents', () => {
    const cur = base();
    cur.root.children![1]!.panes!.push({ id: 'd2', kind: 'document' });
    const def = base();
    const kept = resetLayout(cur, def, { keepDocuments: true });
    expect(getNode(kept, 'center')!.panes).toHaveLength(2);
    expect(getNode(resetLayout(cur, def), 'center')!.panes).toHaveLength(1);
    const scoped = resetLayout(
      { ...cur, root: { ...cur.root, sizes: [0.9, 0.1] } },
      def,
      { scope: 'center' },
    );
    expect(scoped.root['sizes']).toEqual([0.9, 0.1]);
    expect(getNode(scoped, 'center')!.panes).toHaveLength(1);
  });
});

describe('changes (F12)', () => {
  it('batches and debounces', () => {
    const e = createChangeEmitter();
    const fn = vi.fn();
    e.on(fn);
    e.batch(() => {
      e.emit('move', ['a'], base());
      e.emit('resize', ['root'], base());
    });
    expect(fn).toHaveBeenCalledTimes(1);
    expect((fn.mock.calls[0]![0] as ChangeEvent).reason).toBe('patch');
    expect((fn.mock.calls[0]![0] as ChangeEvent).affectedIds).toEqual([
      'a',
      'root',
    ]);
    vi.useFakeTimers();
    const d = createChangeEmitter({ debounceMs: 50 });
    const g = vi.fn();
    d.on(g);
    d.emit('resize', ['root'], base());
    d.emit('resize', ['root'], base());
    expect(g).not.toHaveBeenCalled();
    vi.advanceTimersByTime(60);
    expect(g).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});

describe('storage (F13)', () => {
  it('round-trips and reports errors', async () => {
    const adapter = createMemoryAdapter();
    const s = createLayoutStorage({ adapter, storageKey: 'k' });
    expect(await s.loadFromStorage()).toBeNull();
    expect(await s.saveToStorage(base())).toBe(true);
    expect((await s.loadFromStorage())!.root.id).toBe('root');
    const errs = vi.fn();
    const bad = createLayoutStorage({
      adapter: {
        read: () => 'not json',
        write: () => {
          throw new Error('x');
        },
        remove: () => undefined,
      },
    });
    bad.on(errs);
    expect(await bad.saveToStorage(base())).toBe(false);
    expect(await bad.loadFromStorage()).toBeNull();
    expect(errs).toHaveBeenCalledTimes(2);
  });
});

describe('validate and repair (F15, F16)', () => {
  it('reports and repairs', () => {
    const bad: DockLayout = {
      root: {
        type: 'split',
        id: 'r',
        sizes: [2, 2, 2],
        children: [
          {
            type: 'tabs',
            id: 't',
            activePaneId: 'zz',
            panes: [
              { id: 'a', kind: 'tool' },
              { id: 'a', kind: 'tool' },
            ],
          },
          { type: 'wat', id: 't' },
        ],
      },
    };
    const rep = validateDockLayout(bad);
    expect(rep.valid).toBe(false);
    expect(rep.errors.map((e) => e.code)).toEqual(
      expect.arrayContaining([
        'unknown-type',
        'duplicate-id',
        'duplicate-pane',
        'invalid-active-pane',
        'sizes-mismatch',
      ]),
    );
    expect(validateDockLayout(bad, { mode: 'lenient' }).errors.length).toBe(0);
    expect(validateDockLayout({}).errors[0]!.code).toBe('missing-root');
    const fixed = repairLayout({
      root: { ...bad.root, children: [bad.root.children![0]!] },
    });
    expect(fixed.changes.map((c) => c.code)).toEqual(
      expect.arrayContaining(['removed-duplicate-pane', 'fixed-active-pane']),
    );
    expect(validateDockLayout(base()).valid).toBe(true);
  });
});

describe('migrate (F17)', () => {
  it('chains migrations', () => {
    const m = createMigrator({
      0: (l, ctx) => {
        ctx.renamePane('a', 'alpha');
        ctx.log('renamed');
        return l;
      },
    });
    m.registerMigration(1, (_l, ctx) => ctx.removePane('b'));
    const r = m.migrateLayout({ ...base(), schemaVersion: 0 }, 2);
    expect(r.to).toBe(2);
    expect(getNode(r.layout, 'left')!.panes!.map((p) => p.id)).toEqual([
      'alpha',
    ]);
    expect(r.log).toEqual(['renamed']);
    expect(() => m.migrateLayout({ ...base(), schemaVersion: 2 }, 3)).toThrow();
  });
});

describe('subtree (F18)', () => {
  it('exports and imports with id conflicts', () => {
    const frag = exportSubtree(base(), 'left');
    const out = importSubtree(base(), frag, {
      nodeId: 'center',
      position: 'right',
    });
    expect(findNodes(out, (n) => n.type === 'split')).toHaveLength(2);
    expect(hasNode(out, 'left-imported-1')).toBe(true);
    expect(() =>
      importSubtree(
        base(),
        frag,
        { nodeId: 'center', position: 'tab' },
        { onIdConflict: 'error' },
      ),
    ).toThrow();
    expect(
      importSubtree(
        base(),
        frag,
        { nodeId: 'center', position: 'tab' },
        { onIdConflict: 'skip' },
      ),
    ).toEqual(base());
    const tabbed = importSubtree(base(), frag, {
      nodeId: 'center',
      position: 'tab',
    });
    expect(getNode(tabbed, 'center')!.panes!.length).toBe(3);
  });
});

describe('restore (F19-F21)', () => {
  it('handles missing content', () => {
    const l = base();
    l.root.children![0]!.panes![0]!['contentKey'] = 'gone';
    const ph = handleMissingContent(l, () => false);
    expect(ph.report[0]!.action).toBe('placeholder');
    const rm = handleMissingContent(l, () => false, {
      missingContent: 'remove',
    });
    expect(getNode(rm.layout, 'left')!.activePaneId).toBe('b');
    const cb = handleMissingContent(l, () => false, {
      missingContent: 'callback',
      resolveMissing: (p) => ({ ...p, title: 'x' }),
    });
    expect(cb.report[0]!.action).toBe('replaced');
  });
  it('stores pane state within the byte limit', () => {
    expect(
      findNodes(
        updatePaneState(base(), 'a', { n: 1 }),
        (n) => n.id === 'left',
      )[0]!.panes![0]!['paneState'],
    ).toEqual({ n: 1 });
    expect(() => updatePaneState(base(), 'a', 'x'.repeat(50), 10)).toThrow(
      RangeError,
    );
  });
  it('reconciles floating bounds', () => {
    const l = floatPane(base(), 'a', {
      x: 5000,
      y: 5000,
      width: 3000,
      height: 200,
    });
    const r = reconcileBounds(l, { width: 1000, height: 800 });
    expect(r.adjusted).toHaveLength(1);
    const b = getFloating(r.layout)[0]!.bounds;
    expect(b.width).toBe(1000);
    expect(b.x).toBeLessThanOrEqual(960);
    expect(
      reconcileBounds(l, { width: 1, height: 1 }, { boundsStrategy: 'none' })
        .adjusted,
    ).toEqual([]);
  });
});

describe('presets and canonical (F22, F23)', () => {
  it('manages presets', () => {
    const s = createPresetStore({ edit: base() });
    s.savePreset('debug', base());
    expect(s.listPresets()).toEqual(['debug', 'edit']);
    s.applyPreset('debug');
    expect(s.activePreset).toBe('debug');
    s.deletePreset('debug');
    expect(s.activePreset).toBeUndefined();
    expect(() => s.applyPreset('nope')).toThrow();
  });
  it('is deterministic', () => {
    const a = base();
    const b = {
      root: { sizes: [0.30000001, 0.7], ...a.root, children: a.root.children },
    } as DockLayout;
    b.root['sizes'] = [0.30000001, 0.7];
    expect(stringifyLayout(a)).toBe(stringifyLayout(b));
    expect(dockLayoutHash(a)).toBe(dockLayoutHash(b));
    expect(dockLayoutHash(a)).toMatch(/^[0-9a-f]{8}$/);
  });
});

describe('diff, patch, history (F24-F26)', () => {
  it('diffs and patches round-trip', () => {
    const a = base();
    let b = floatPane(a, 'a', { x: 0, y: 0, width: 9, height: 9 });
    b = { ...b, root: { ...b.root, sizes: [0.5, 0.5] } };
    const d = diffLayouts(a, b);
    expect(d.summary['float']).toBe(1);
    expect(d.summary['resize']).toBe(1);
    expect(
      diffLayouts(a, b, { ignore: ['sizes'] }).summary['resize'],
    ).toBeUndefined();
    const resizeOnly = d.ops.filter((o) => o.op === 'resize');
    const ap = applyLayoutPatch(a, resizeOnly);
    expect(ap.layout.root['sizes']).toEqual([0.5, 0.5]);
    const back = applyLayoutPatch(ap.layout, invertPatch(resizeOnly));
    expect(back.layout.root['sizes']).toEqual([0.3, 0.7]);
    expect(applyLayoutPatch(b, resizeOnly).conflicts).toHaveLength(1);
    expect(
      applyLayoutPatch(b, resizeOnly, { conflict: 'force' }).conflicts,
    ).toHaveLength(0);
  });
  it('keeps undo/redo with coalescing', () => {
    let t = 0;
    const h = createLayoutHistory(base(), {
      limit: 2,
      coalesceMs: 100,
      now: () => t,
    });
    const l1 = { ...base(), n: 1 },
      l2 = { ...base(), n: 2 },
      l3 = { ...base(), n: 3 };
    h.record(l1, 'resize');
    t = 10;
    h.record(l2, 'resize');
    t = 500;
    h.record(l3, 'move');
    expect(h.undo()!['n']).toBe(2);
    expect(h.undo()!['n']).toBeUndefined();
    expect(h.canUndo()).toBe(false);
    expect(h.redo()!['n']).toBe(2);
    h.clearHistory();
    expect(h.canRedo()).toBe(false);
  });
});
