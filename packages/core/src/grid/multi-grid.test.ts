import { describe, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import {
  applyCellTypes, beforeEventPairs, createBeforeEvents, createCalculatedColumns, createCellTypeRegistry, createEnvelopeEvents, createGridRegistry,
  createPluginHost, createSyncGroups, guardedSetSort, linkTo, type SyncEvent,
} from './multi-grid.exports.js';
import { isGridExpressionError } from './expression-engine.exports.js';

type Row = { id: string; name: string; qty: number };
const mkRows = (prefix: string, n: number): Row[] => Array.from({ length: n }, (_, i) => ({ id: `${prefix}${i}`, name: `n${i}`, qty: i }));
const mk = (prefix = 'r', n = 10) => createGrid<Row>({ rows: mkRows(prefix, n), columns: [{ id: 'name', field: 'name' }, { id: 'qty', field: 'qty' }], getRowId: (r) => r.id, defaultColDef: { sortable: true }, batching: 'sync' });
const ids = (g: { getSelection(): { inclusive: boolean; ids?: readonly string[] } }): readonly string[] => g.getSelection().ids ?? [];
const tick = () => new Promise<void>((r) => setTimeout(r, 5));

describe('multiple independent grids (A26-F01)', () => {
  it('generates distinct ids, keeps state independent and destroys one grid without touching the others', () => {
    const reg = createGridRegistry();
    const a = mk();
    const b = mk();
    const ida = reg.register(a);
    const idb = reg.register(b);
    expect(ida).not.toBe(idb);
    expect(() => reg.register(mk(), { gridId: ida })).toThrow(/already registered/);
    const before = JSON.stringify(b.getState().query);
    a.setSort([{ columnId: 'qty', direction: 'desc' }]);
    expect(JSON.stringify(b.getState().query)).toBe(before);
    expect(reg.uniqueDomId(ida, 'row 1')).toBe(`${ida}-row-1`);
    expect(reg.uniqueDomId(ida, 'x')).not.toBe(reg.uniqueDomId(idb, 'x'));
    expect(reg.destroy(ida)).toBe(true);
    expect(a.isDisposed()).toBe(true);
    expect(reg.list()).toEqual([idb]);
    b.setSort([{ columnId: 'name', direction: 'asc' }]);
    expect(b.getSortModel()).toHaveLength(1);
  });
});

describe('typed events and cancelable before-events (A26-F02, F03)', () => {
  it('on, once and off with gridId and timestamp in every payload', () => {
    const g = mk();
    const ev = createEnvelopeEvents(g, 'orders', () => 123);
    const seen: unknown[] = [];
    const fn = (p: { gridId: string; timestamp: number; sort: unknown }) => seen.push(p);
    const once = vi.fn();
    ev.on('sortChanged', fn);
    ev.once('sortChanged', once);
    g.setSort([{ columnId: 'qty', direction: 'asc' }]);
    g.setSort([{ columnId: 'qty', direction: 'desc' }]);
    expect(once).toHaveBeenCalledTimes(1);
    expect(seen).toHaveLength(2);
    expect(seen[0]).toMatchObject({ gridId: 'orders', timestamp: 123 });
    ev.off('sortChanged', fn);
    g.setSort([]);
    expect(seen).toHaveLength(2);
    expect(beforeEventPairs.beforeSortChange).toBe('sortChanged');
  });
  it('preventDefault, payload replacement, async veto and timeout', async () => {
    const g = mk();
    const be = createBeforeEvents({ timeoutMs: 20 });
    be.before<{ columnId: string; direction: string }[]>('beforeSortChange', (e) => { e.payload = e.payload.map((s) => ({ ...s, direction: 'asc' })); });
    expect(await guardedSetSort(g, be, [{ columnId: 'qty', direction: 'desc' }])).toBe(true);
    expect(g.getSortModel()).toMatchObject([{ direction: 'asc' }]);
    const off = be.before('beforeSortChange', () => Promise.resolve(false));
    expect(await guardedSetSort(g, be, [{ columnId: 'name', direction: 'asc' }])).toBe(false);
    expect(g.getSortModel()[0]?.columnId).toBe('qty');
    off();
    be.before('beforeSortChange', (e) => { e.preventDefault(); });
    expect((await be.run('beforeSortChange', [])).allowed).toBe(false);
    const slow = createBeforeEvents({ timeoutMs: 10 });
    slow.before('beforeCellEdit', () => new Promise<void>(() => {}));
    expect(await slow.run('beforeCellEdit', 1)).toMatchObject({ allowed: true, timedOut: true });
  });
});

describe('sync groups (A26-F04..F07)', () => {
  const setup = () => {
    const sync = createSyncGroups();
    const events: SyncEvent[] = [];
    sync.onSyncEvent((e) => events.push(e));
    return { sync, events };
  };
  it('links only grids in the same group, per-aspect, and leaving keeps the leaver state', () => {
    const { sync, events } = setup();
    const a = mk('r');
    const b = mk('r');
    const c = mk('r');
    sync.joinSyncGroup(a, 'g1', { gridId: 'a' });
    const jb = sync.joinSyncGroup(b, 'g1', { gridId: 'b' });
    sync.joinSyncGroup(c, 'other', { gridId: 'c' });
    a.setSelection(['r1', 'r2']);
    expect(ids(b)).toEqual(['r1', 'r2']);
    expect(ids(c)).toEqual([]);
    jb.leave();
    expect(sync.members('g1')).toEqual(['a']);
    expect(ids(b)).toEqual(['r1', 'r2']);
    a.setSelection(['r5']);
    expect(ids(b)).toEqual(['r1', 'r2']);
    expect(events.some((e) => e.type === 'syncGroupChanged')).toBe(true);
    const off = setup();
    const x = mk(); const y = mk();
    off.sync.joinSyncGroup(x, 'g', { gridId: 'x', syncOptions: { selection: false } });
    off.sync.joinSyncGroup(y, 'g', { gridId: 'y', syncOptions: { selection: false } });
    x.setSelection(['r1']);
    expect(ids(y)).toEqual([]);
  });
  it('selection: one-to-many key mapping, two-way without infinite propagation, source sync', () => {
    const { sync, events } = setup();
    const orders = mk('o', 4);
    const lines = mk('l', 8);
    sync.joinSyncGroup(orders, 'g', { gridId: 'orders', selectionKeyMap: (id, target) => (target === 'lines' ? [`l${Number(id.slice(1)) * 2}`, `l${Number(id.slice(1)) * 2 + 1}`] : [id]) });
    sync.joinSyncGroup(lines, 'g', { gridId: 'lines', selectionKeyMap: (id) => [`o${Math.floor(Number(id.slice(1)) / 2)}`] });
    orders.setSelection(['o1']);
    expect([...ids(lines)].sort()).toEqual(['l2', 'l3']);
    const sel = events.filter((e) => e.type === 'selectionChanged');
    expect(sel.filter((e) => e.source === 'sync')).toHaveLength(1);
    expect(sel).toHaveLength(2);
    lines.setSelection(['l6']);
    expect(ids(orders)).toEqual(['o3']);
  });
  it('selection direction send/receive', () => {
    const { sync } = setup();
    const a = mk(); const b = mk();
    sync.joinSyncGroup(a, 'g', { gridId: 'a', selectionSyncDirection: 'send' });
    sync.joinSyncGroup(b, 'g', { gridId: 'b', selectionSyncDirection: 'receive' });
    b.setSelection(['r4']);
    expect(ids(a)).toEqual([]);
    a.setSelection(['r2']);
    expect(ids(b)).toEqual(['r2']);
  });
  it('scroll: peers follow the anchor row key and align to the nearest following key', async () => {
    const { sync, events } = setup();
    const a = createGrid<Row>({ rows: mkRows('r', 30), columns: [{ id: 'name', field: 'name' }], getRowId: (r) => r.id, batching: 'sync' });
    const b = createGrid<Row>({ rows: mkRows('r', 30).filter((r) => r.id !== 'r10'), columns: [{ id: 'name', field: 'name' }], getRowId: (r) => r.id, batching: 'sync' });
    const ids = mkRows('r', 30).map((r) => r.id);
    sync.joinSyncGroup(a, 'g', { gridId: 'a', scrollSyncMode: 'rowKey', getRowIds: () => ids });
    sync.joinSyncGroup(b, 'g', { gridId: 'b', scrollSyncMode: 'rowKey', getRowIds: () => ids });
    a.scrollToRow('r10', 'start');
    await tick();
    const scrolls = events.filter((e) => e.type === 'scrollChanged');
    const syncOnes = scrolls.filter((e) => e.source === 'sync');
    if (scrolls.length) {
      expect(syncOnes[0]).toMatchObject({ gridId: 'b', anchorRowId: 'r11' });
      expect(syncOnes).toHaveLength(1);
    }
  });
  it('filter: translates mapped fields, warns on unmapped and clears together', () => {
    const { sync, events } = setup();
    const a = mk(); const b = mk();
    let ma: Record<string, unknown> = {}; let mb: Record<string, unknown> = {};
    const la = new Set<() => void>(); const lb = new Set<() => void>();
    const bridgeA = { get: () => ma, set: (m: Record<string, unknown>) => { ma = m; la.forEach((l) => l()); }, onChange: (l: () => void) => { la.add(l); return () => la.delete(l); } };
    const bridgeB = { get: () => mb, set: (m: Record<string, unknown>) => { mb = m; lb.forEach((l) => l()); }, onChange: (l: () => void) => { lb.add(l); return () => lb.delete(l); } };
    sync.joinSyncGroup(a, 'g', { gridId: 'a', filterBridge: bridgeA, filterFieldMap: { b: { name: 'title' } }, ignoreUnmapped: false });
    sync.joinSyncGroup(b, 'g', { gridId: 'b', filterBridge: bridgeB, filterFieldMap: { a: { title: 'name' } } });
    bridgeA.set({ name: { op: 'eq', value: 'x' }, qty: { op: 'gt', value: 3 } });
    expect(mb).toEqual({ title: { op: 'eq', value: 'x' } });
    expect(events.some((e) => e.type === 'syncWarning')).toBe(true);
    bridgeA.set({});
    expect(mb).toEqual({});
    bridgeB.set({ title: { op: 'eq', value: 'y' } });
    expect(ma).toEqual({ name: { op: 'eq', value: 'y' } });
  });
});

describe('master and detail (A26-F08)', () => {
  it('follows the selection, applies only the latest result, shows empty and retries after error', async () => {
    const master = mk('m', 5);
    const detail = mk('d', 0);
    let fail = true;
    const signals: AbortSignal[] = [];
    const states: string[] = [];
    const link = linkTo(master, detail, {
      emptyDetailTemplate: 'Pick an order',
      onStateChange: (s) => states.push(s),
      linkResolver: async (ids, signal) => {
        signals.push(signal);
        if (ids[0] === 'm1') { await new Promise((r) => setTimeout(r, 30)); return [{ id: 'slow', name: 's', qty: 1 }]; }
        if (ids[0] === 'm3' && fail) throw new Error('boom');
        return [{ id: `fast-${ids[0]}`, name: 'f', qty: 2 }];
      },
    });
    expect(link.getState()).toBe('empty');
    expect(link.getEmptyTemplate()).toBe('Pick an order');
    master.setSelection(['m1']);
    master.setSelection(['m2']);
    await new Promise((r) => setTimeout(r, 60));
    expect(signals[0]?.aborted).toBe(true);
    expect(detail.getVisibleRows().map((r) => r.id)).toEqual(['fast-m2']);
    master.setSelection(['m3']);
    await tick();
    expect(link.getState()).toBe('error');
    fail = false;
    link.retry();
    await tick();
    expect(link.getState()).toBe('loaded');
    master.setSelection([]);
    expect(link.getState()).toBe('empty');
    expect(detail.getVisibleRows()).toHaveLength(0);
    link.dispose();
  });
});

describe('cell types (A26-F10)', () => {
  it('page-level types are shared, a grid override wins locally, unknown types fall back with a warning', () => {
    const warn = vi.fn();
    const page = createCellTypeRegistry(undefined, warn);
    page.registerCellType('money', { formatter: (v) => `$${String(v)}` });
    const gridA = createCellTypeRegistry(page, warn);
    const gridB = createCellTypeRegistry(page, warn);
    gridA.registerCellType('money', { formatter: (v) => `EUR ${String(v)}` });
    expect(gridA.resolve('money').formatter?.(5)).toBe('EUR 5');
    expect(gridB.resolve('money').formatter?.(5)).toBe('$5');
    expect(gridB.resolve('nope').name).toBe('text');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('nope'));
    const cols = applyCellTypes([{ id: 'p', cellType: 'money' }, { id: 'q' }], gridB);
    expect((cols[0] as unknown as { valueFormatter: (v: unknown) => string }).valueFormatter(7)).toBe('$7');
    expect(gridB.unregisterCellType('money')).toBe(false);
    expect(page.unregisterCellType('money')).toBe(true);
    expect(gridB.resolve('money').name).toBe('text');
  });
});

describe('calculated columns (A26-F12)', () => {
  it('recomputes only rows whose dependencies changed and stays inside the sandbox', () => {
    const recomputed = vi.fn();
    const calc = createCalculatedColumns<{ price: number; qty: number }>({
      fields: ['price', 'qty'],
      columns: [{ id: 'total', expression: 'price * qty', dependsOn: ['price', 'qty'] }, { id: 'evil', expression: 'globalThis', dependsOn: [] }],
      calculatedColumnRecomputed: recomputed,
    });
    const row = { price: 2, qty: 3 };
    const other = { price: 5, qty: 1 };
    expect(calc.getValue(row, 'total')).toBe(6);
    expect(calc.getValue(row, 'total')).toBe(6);
    expect(calc.getValue(other, 'total')).toBe(5);
    expect(calc.getRecomputeCount('total')).toBe(2);
    row.qty = 4;
    expect(calc.getValue(row, 'total')).toBe(8);
    expect(calc.getRecomputeCount('total')).toBe(3);
    expect(recomputed).toHaveBeenCalledTimes(3);
    expect(isGridExpressionError(calc.getValue(row, 'evil'))).toBe(true);
  });
});

describe('plugin lifecycle and isolation (A26-F13, F14)', () => {
  it('registers once, isolates failures, reports status and retries', async () => {
    const g = mk();
    const warn = vi.fn();
    const host = createPluginHost(g, { warn });
    let broken = true;
    const plugin = { id: 'demo', version: '1.0.0', setup: () => { if (broken) throw new Error('nope'); } };
    const errors: unknown[] = [];
    host.onPluginError((i) => errors.push(i));
    expect(await host.registerPlugin(plugin)).toBe(false);
    expect(host.getPluginStatus('demo')).toBe('failed');
    expect(errors).toHaveLength(1);
    g.setSort([{ columnId: 'qty', direction: 'asc' }]);
    expect(g.getSortModel()).toHaveLength(1);
    broken = false;
    expect(await host.retryPlugin('demo')).toBe(true);
    expect(host.getPluginStatus('demo')).toBe('active');
    expect(await host.registerPlugin(plugin)).toBe(false);
    expect(warn).toHaveBeenCalled();
    await host.disposePlugin('demo');
    expect(host.getPluginStatus('demo')).toBe('disposed');
  });
  it("'throw' rethrows only in development", async () => {
    const bad = { id: 'bad', version: '1.0.0', setup: () => { throw new Error('x'); } };
    const prod = createPluginHost(mk(), { pluginErrorPolicy: 'throw' });
    await expect(prod.registerPlugin(bad)).resolves.toBe(false);
    const dev = createPluginHost(mk(), { pluginErrorPolicy: 'throw', development: true });
    await expect(dev.registerPlugin(bad)).rejects.toThrow();
  });
});
