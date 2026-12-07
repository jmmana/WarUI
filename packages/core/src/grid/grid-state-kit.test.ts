import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createStateKit, diffState, getStateHash, serializeState, stateEquals, stateSchemaVersion, type FilterBridge } from './grid-state-kit.js';
import { createAutoSave, createLocalStorageAdapter, createMemoryStorageAdapter } from './state-storage.js';

type Row = { id: string; name: string; age: number };
const rows: Row[] = Array.from({ length: 20 }, (_, i) => ({ id: `r${i}`, name: `n${i}`, age: 20 + i }));
const mk = (shuffle = false) => {
  const columns = [
    { id: 'name', field: 'name', width: 100, minWidth: 50, maxWidth: 300 },
    { id: 'age', field: 'age', width: 80 },
    { id: 'id', field: 'id' },
  ] as const;
  return createGrid<Row>({ rows, columns: shuffle ? [...columns].reverse() : [...columns], getRowId: (r) => r.id, batching: 'sync' });
};
const flush = () => new Promise<void>((r) => queueMicrotask(r));

describe('state round trip (A21-F01, F02, F03, F06)', () => {
  it('getState is plain JSON and setState(getState()) changes nothing', async () => {
    const grid = mk();
    const kit = createStateKit(grid);
    const before = kit.getState();
    expect(JSON.parse(JSON.stringify(before))).toEqual(before);
    const version = grid.getState().version;
    const restored = vi.fn();
    const kit2 = createStateKit(grid, { onStateRestored: restored });
    const report = kit2.setState(before);
    expect(report.applied).toBe(true);
    expect(grid.getState().version).toBe(version);
    await flush();
    expect(restored).toHaveBeenCalledTimes(1);
  });
  it('captures grid A and restores into a fresh grid B, independent of definition order', () => {
    const a = mk();
    a.setColumnWidth('age', 140);
    a.setSort([{ columnId: 'age', direction: 'desc' }]);
    const state = createStateKit(a).getState();
    const b = mk(true);
    createStateKit(b).setState(state);
    expect(b.getColumns().map((c) => c.id)).toEqual(['name', 'age', 'id']);
    expect(b.getColumns().find((c) => c.id === 'age')?.width).toBe(140);
    expect(b.getSortModel()).toMatchObject([{ columnId: 'age', direction: 'desc' }]);
  });
  it('clamps widths and drops unknown columns with reports', () => {
    const g = mk();
    const kit = createStateKit(g);
    const s = kit.getState();
    const report = kit.setState({ ...s, columns: [{ id: 'name', order: 0, width: 5000 }, { id: 'ghost', order: 1 }], sort: [{ colId: 'ghost', direction: 'asc' }] });
    expect(report.issues.map((i) => i.code).sort()).toEqual(['UNKNOWN_COLUMN', 'UNKNOWN_COLUMN', 'WIDTH_CLAMPED']);
    expect(g.getColumns().find((c) => c.id === 'name')?.width).toBe(300);
  });
  it('stores selection as some or all-except and reports stale ids', () => {
    const g = mk();
    g.selectRows(['r1', 'r2']);
    const kit = createStateKit(g);
    expect(kit.getState().selection).toEqual({ mode: 'some', ids: ['r1', 'r2'] });
    g.selectAll();
    g.deselectRows(['r3']);
    expect(kit.getState().selection).toEqual({ mode: 'all', except: ['r3'] });
    const r = kit.validateState({ ...kit.getState(), selection: { mode: 'some', ids: ['r1', 'zzz'] } });
    expect(r.staleIds).toBe(1);
  });
  it('filter slice goes through the bridge, drops unknown columns and only includes quick filter on request', () => {
    let model: Record<string, unknown> = { age: { op: 'gt', value: 30 } };
    const bridge: FilterBridge = { getFilter: () => ({ model, quickFilterText: 'ab' }), setFilter: (f) => { model = { ...f.model }; } };
    const g = mk();
    expect(createStateKit(g, { filter: bridge }).getState().filter).toEqual({ model });
    expect(createStateKit(g, { filter: bridge, includeQuickFilter: true }).getState().filter?.quickFilterText).toBe('ab');
    const kit = createStateKit(g, { filter: bridge });
    const rep = kit.setState({ ...kit.getState(), filter: { model: { ghost: 1, name: { op: 'eq', value: 'n1' } } } });
    expect(rep.issues.map((i) => i.code)).toEqual(['UNKNOWN_FILTER_COLUMN']);
    expect(model).toEqual({ name: { op: 'eq', value: 'n1' } });
  });
});

describe('canonical serialization, envelope, partial restore (A21-F08, F09, F10)', () => {
  it('serializes deterministically and hashes stably', () => {
    const g = mk();
    const s = createStateKit(g).getState();
    const shuffled = { expansion: s.expansion, selection: s.selection, sort: s.sort, columns: s.columns, meta: { columnFingerprint: s.meta.columnFingerprint, schemaVersion: s.meta.schemaVersion } } as typeof s;
    expect(serializeState(shuffled)).toBe(serializeState(s));
    expect(getStateHash(s)).toMatch(/^[0-9a-f]{64}$/);
    expect(stateEquals(s, shuffled)).toBe(true);
    expect(serializeState({ ...s, sort: [] }, { omitDefaults: true })).not.toContain('"sort"');
  });
  it('rejects a newer schema atomically and treats a missing envelope as legacy v0', () => {
    const g = mk();
    const mismatch = vi.fn();
    const kit = createStateKit(g, { onStateVersionMismatch: mismatch });
    const version = g.getState().version;
    const r = kit.setState({ meta: { schemaVersion: stateSchemaVersion + 1, columnFingerprint: 'x' }, columns: [{ id: 'name', order: 0, width: 77 }] });
    expect(r).toMatchObject({ applied: false });
    expect(r.issues[0]?.code).toBe('SCHEMA_NEWER');
    expect(g.getState().version).toBe(version);
    expect(mismatch).toHaveBeenCalledWith(stateSchemaVersion + 1, stateSchemaVersion);
    expect(kit.setState({ columns: [{ id: 'name', order: 0, width: 77 }] }).applied).toBe(true);
    expect(g.getColumns().find((c) => c.id === 'name')?.width).toBe(77);
  });
  it('column fingerprint changes with ids, not labels', () => {
    const a = createGrid<Row>({ rows, columns: [{ id: 'name', field: 'name', header: 'A' }], batching: 'sync' });
    const b = createGrid<Row>({ rows, columns: [{ id: 'name', field: 'name', header: 'B' }], batching: 'sync' });
    const c = createGrid<Row>({ rows, columns: [{ id: 'nm', field: 'name' }], batching: 'sync' });
    const fp = (g: typeof a) => createStateKit(g).getState().meta.columnFingerprint;
    expect(fp(a)).toBe(fp(b));
    expect(fp(a)).not.toBe(fp(c));
  });
  it('merge leaves other slices untouched; replace resets them to the initial state', () => {
    const g = mk();
    const kit = createStateKit(g);
    g.setSort([{ columnId: 'age', direction: 'desc' }]);
    g.setColumnWidth('age', 150);
    kit.setState({ columns: [{ id: 'name', order: 0, width: 120 }] }, { include: ['columns'] });
    expect(g.getSortModel()).toHaveLength(1);
    kit.setState({ columns: [{ id: 'name', order: 0, width: 120 }] }, { include: ['columns'], mode: 'replace' });
    expect(g.getSortModel()).toHaveLength(0);
  });
  it('strict mode applies nothing when any issue exists', () => {
    const g = mk();
    const kit = createStateKit(g);
    const r = kit.setState({ ...kit.getState(), columns: [{ id: 'name', order: 0, width: 9999 }] }, { strict: true });
    expect(r.applied).toBe(false);
    expect(g.getColumns().find((c) => c.id === 'name')?.width).toBe(100);
  });
});

describe('events, dirty and reset (A21-F11, F12, F13)', () => {
  it('coalesces changes into one event with a diff and source, and excludes scroll', async () => {
    const g = mk();
    const events: { slices: readonly string[]; n: number; source: string; dirty: boolean }[] = [];
    const kit = createStateKit(g, { onStateChange: (e) => events.push({ slices: e.changedSlices, n: e.diff.length, source: e.source, dirty: e.isDirty }) });
    g.setColumnWidth('name', 110);
    g.setColumnWidth('name', 120);
    g.setColumnWidth('name', 130);
    await flush();
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ slices: ['columns'], source: 'user', dirty: true });
    expect(kit.isStateDirty()).toBe(true);
    kit.setState({ columns: [{ id: 'name', order: 0, width: 140 }] }, { suppressEvents: true });
    await flush(); await flush();
    expect(events).toHaveLength(1);
  });
  it('resets to default and tracks a movable baseline', () => {
    const g = mk();
    const kit = createStateKit(g);
    g.setColumnWidth('age', 200);
    expect(kit.isStateDirty()).toBe(true);
    kit.setBaselineState();
    expect(kit.isStateDirty()).toBe(false);
    kit.resetState();
    expect(g.getColumns().find((c) => c.id === 'age')?.width).toBe(80);
    expect(kit.isStateDirty()).toBe(true);
  });
  it('diff is JSON-patch style', () => {
    const g = mk();
    const kit = createStateKit(g);
    const a = kit.getState();
    g.setSort([{ columnId: 'age', direction: 'asc' }]);
    const d = diffState(a, kit.getState());
    expect(d.some((o) => o.path.startsWith('/sort'))).toBe(true);
  });
});

describe('storage adapters and auto-save (A21-F14, F15)', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  it('local storage adapter namespaces keys, wraps sync storage and falls back to memory', async () => {
    const data = new Map<string, string>();
    const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k), key: (i: number) => [...data.keys()][i] ?? null, get length() { return data.size; } };
    const warn = vi.fn();
    const a = createLocalStorageAdapter({ key: 'state', namespace: 'grid-a', storage: storage as unknown as Storage, onWarning: warn });
    const b = createLocalStorageAdapter({ key: 'state', namespace: 'grid-b', storage: storage as unknown as Storage });
    await a.save('state', '{"x":1}');
    expect(await a.load('state')).toBe('{"x":1}');
    expect(await b.load('state')).toBeNull();
    expect([...data.keys()]).toEqual(['grid-a:state']);
    expect(await a.list()).toEqual(['state']);
    await a.remove('state');
    expect(await a.load('state')).toBeNull();
    const broken = { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('denied'); }, removeItem: () => { throw new Error('denied'); }, key: () => null, length: 0 };
    const fb = createLocalStorageAdapter({ key: 'k', namespace: 'n', storage: broken as unknown as Storage, onWarning: warn });
    await fb.save('k', 'v');
    expect(await fb.load('k')).toBe('v');
    expect(warn).toHaveBeenCalled();
  });
  it('debounces, collapses queued states, skips unchanged hashes and flushes', async () => {
    const adapter = createMemoryStorageAdapter();
    const saves: string[] = [];
    const origSave = adapter.save.bind(adapter);
    adapter.save = async (k, v) => { saves.push(v); await origSave(k, v); };
    let current = 'a';
    const auto = createAutoSave({ adapter, key: 's', debounceMs: 100, maxWaitMs: 1000, getSerialized: () => current });
    current = 'b'; auto.notify();
    current = 'c'; auto.notify();
    await vi.advanceTimersByTimeAsync(99);
    expect(saves).toEqual([]);
    await vi.advanceTimersByTimeAsync(2);
    expect(saves).toEqual(['c']);
    auto.notify();
    await vi.advanceTimersByTimeAsync(200);
    expect(saves).toEqual(['c']);
    current = 'd'; auto.notify();
    await auto.flush();
    expect(saves).toEqual(['c', 'd']);
  });
  it('maxWait forces a save during continuous changes and errors reach onAutoSaveError', async () => {
    const adapter = createMemoryStorageAdapter();
    const saves: string[] = [];
    const origSave = adapter.save.bind(adapter);
    adapter.save = async (k, v) => { saves.push(v); await origSave(k, v); };
    let n = 0;
    const auto = createAutoSave({ adapter, key: 's', debounceMs: 100, maxWaitMs: 250, getSerialized: () => String(n) });
    for (let i = 0; i < 6; i++) { n += 1; auto.notify(); await vi.advanceTimersByTimeAsync(60); }
    expect(saves.length).toBeGreaterThanOrEqual(1);
    const onError = vi.fn();
    const failing = createAutoSave({ adapter: { ...adapter, save: () => Promise.reject(new Error('quota')) }, key: 's', debounceMs: 10, getSerialized: () => 'x', onAutoSaveError: onError });
    failing.notify();
    await vi.advanceTimersByTimeAsync(20);
    expect(onError).toHaveBeenCalledTimes(1);
  });
});
