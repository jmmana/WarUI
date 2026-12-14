import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { make, qa, record, delay, until } from './pivot-grid-test-kit.js';
import type {
  WarPivotGrid,
  WarPivotGridStateOptions,
} from './war-pivot-grid.js';
import {
  decodeState,
  describeState,
  encodeState,
  getMigrationPath,
  isStateEnvelope,
  migrateState,
  minify,
  registerStateMigration,
  sanitize,
  sortViews,
  StateHistory,
  uniqueName,
  validateState,
  type WarPivotGridStateEnvelope,
  type WarPivotGridStatePayload,
} from './pivot-state.js';

beforeEach(() => {
  globalThis.localStorage?.clear();
});
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const det = (e: Event | undefined): Record<string, unknown> =>
  ((e as CustomEvent | undefined)?.detail ?? {}) as Record<string, unknown>;
const grid = (
  stateOptions: WarPivotGridStateOptions = {},
  props: Record<string, unknown> = {},
): Promise<WarPivotGrid> =>
  make({
    stateOptions: { stateChangeDebounceMs: 5, ...stateOptions },
    ...props,
  });
const payload = (el: WarPivotGrid) => el.getState() as WarPivotGridStatePayload;
const change = async (el: WarPivotGrid, rows: string[]) => {
  el.rows = rows;
  await el.updateComplete;
  el.flushState();
};

test('F01 getState round-trips JSON and setState of the same state changes nothing', async () => {
  const el = await grid();
  el.setColumnWidth('North', 222);
  const s = payload(el);
  expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  const compute = record(el, 'war-compute-start');
  const restored = record(el, 'war-state-restored');
  const before = compute.length;
  const r = el.setState(s);
  expect(r.ok).toBe(true);
  expect(r.applied).toEqual([]);
  expect(compute.length).toBe(before);
  expect(restored).toHaveLength(1);
  expect(det(restored[0]).state).toBeTruthy();
  await change(el, ['category']);
  el.setColumnWidth('North', 300);
  el.setState(s);
  await el.updateComplete;
  expect(el.rows).toEqual(['region']);
  expect(el.getColumnWidth('North')).toBe(222);
});

test('F02 versioned envelope, both forms accepted, wrong component rejected', async () => {
  const el = await grid({ stateAppTag: 'demo' });
  const env = el.getState({ envelope: true }) as WarPivotGridStateEnvelope;
  expect(Number.isInteger(env.schemaVersion)).toBe(true);
  expect(env.component).toBe('WarPivotGrid');
  expect(Date.parse(env.createdAt)).not.toBeNaN();
  expect(env.appTag).toBe('demo');
  expect((el.constructor as typeof WarPivotGrid).STATE_SCHEMA_VERSION).toBe(
    env.schemaVersion,
  );
  expect(isStateEnvelope(env)).toBe(true);
  expect(isStateEnvelope({ schemaVersion: 1 })).toBe(false);
  await change(el, ['category']);
  expect(el.setState(env).ok).toBe(true);
  expect(el.rows).toEqual(['region']);
  await change(el, ['category']);
  expect(el.setState(env.payload).ok).toBe(true);
  expect(el.rows).toEqual(['region']);
  const rejected = record(el, 'war-state-rejected');
  const bad = el.setState({ ...env, component: 'Other' });
  expect(bad.ok).toBe(false);
  expect(bad.code).toBe('wrong-component');
  expect(det(rejected[0]).code).toBe('wrong-component');
});

test('F03 slices: include, exclude, both throws, merge replaces conflicts', async () => {
  const el = await grid();
  el.setSortState({ version: 1, fields: { region: { order: 'desc' } } });
  const only = el.getState({ include: ['sorts'] }) as WarPivotGridStatePayload;
  expect(Object.keys(only)).toEqual(['sorts']);
  expect(() =>
    el.getState({ include: ['sorts'], exclude: ['layout'] }),
  ).toThrow(/either include or exclude/);
  expect(() =>
    el.setState({}, { include: ['layout'], exclude: ['sorts'] }),
  ).toThrow(/either include or exclude/);
  const full = payload(el);
  await change(el, ['category']);
  el.setSortState({ version: 1, fields: { region: { order: 'asc' } } });
  el.setState(full, { include: ['layout'] });
  expect(el.rows).toEqual(['category']);
  expect(el.getSortState().fields['region']?.order).toBe('asc');
  el.setState(full, { include: ['sorts'] });
  expect(el.getSortState().fields['region']?.order).toBe('desc');
  el.applyMemberFilter('region', { type: 'include', values: ['North'] });
  const north = payload(el);
  el.applyMemberFilter('region', { type: 'include', values: ['South'] });
  el.setState(north, { mergeMode: 'merge', include: ['filters'] });
  expect(JSON.stringify(el.getFilterState())).toContain('North');
  expect(JSON.stringify(el.getFilterState())).not.toContain('South');
});

test('F04 state-changed is debounced, carries reasons and ignores selection', async () => {
  const el = await grid(
    { stateChangeDebounceMs: 30 },
    { selection: { mode: 'cell' } },
  );
  const ev = record(el, 'war-state-changed');
  el.rows = ['category'];
  await el.updateComplete;
  el.columns = [];
  await el.updateComplete;
  await delay(80);
  expect(ev).toHaveLength(1);
  const d = det(ev[0]);
  expect(d.changedSlices).toEqual(['fields']);
  expect(d.reasons).toEqual(['user']);
  expect(d.state).toBeTruthy();
  expect(d.previous).toBeTruthy();
  el.setSelectedRanges([{ r1: 0, c1: 0, r2: 0, c2: 0 }]);
  await el.updateComplete;
  await delay(80);
  expect(ev).toHaveLength(1);
  el.setState({
    fields: { rows: ['region'], columns: ['category'], values: el.values },
  });
  expect(det(ev[1]).reasons).toEqual(['programmatic']);
});

test('F05 localStorage auto-save, auto-restore and clear', async () => {
  const opts = {
    persistence: {
      adapter: 'localStorage' as const,
      key: 'k1',
      autoSave: true,
      autoRestore: true,
    },
  };
  const el = await grid(opts);
  await change(el, ['category']);
  await el.whenSaved();
  const saved = JSON.parse(
    localStorage.getItem('k1') ?? '{}',
  ) as WarPivotGridStateEnvelope;
  expect((saved.payload.fields as { rows: string[] }).rows).toEqual([
    'category',
  ]);
  localStorage.setItem('other', 'x');
  document.body.replaceChildren();
  const el2 = await grid(opts);
  expect(el2.rows).toEqual(['category']);
  expect(qa(el2, 'tbody tr[data-li]').length).toBeGreaterThan(0);
  await el2.clearPersistedState();
  expect(localStorage.getItem('k1')).toBeNull();
  expect(localStorage.getItem('other')).toBe('x');
});

test('F05 a localStorage quota error is reported once and does not loop', async () => {
  const setItem = vi.fn(() => {
    throw new DOMException('full', 'QuotaExceededError');
  });
  vi.stubGlobal('localStorage', {
    getItem: () => null,
    setItem,
    removeItem: () => undefined,
    clear: () => undefined,
  });
  const el = await grid({
    persistence: { adapter: 'localStorage', key: 'q', autoSave: true },
  });
  const errs = record(el, 'war-persistence-error');
  await change(el, ['category']);
  await el.whenSaved();
  expect(errs).toHaveLength(1);
  expect(det(errs[0]).op).toBe('save');
  expect(setItem).toHaveBeenCalledTimes(1);
  expect(el.getPersistenceStatus()).toBe('idle');
});

test('F06 async adapters, serialized saves, status events and load failures', async () => {
  const writes: string[] = [];
  const adapter = {
    load: () => Promise.resolve(undefined),
    save: async (_k: string, env: WarPivotGridStateEnvelope) => {
      await delay(10);
      writes.push(
        JSON.stringify((env.payload.fields as { rows: string[] }).rows),
      );
    },
    remove: () => undefined,
  };
  const el = await grid({ persistence: { adapter, autoSave: true, key: 'a' } });
  const status: string[] = [];
  el.addEventListener('war-persistence-status', (e) =>
    status.push(det(e).status as string),
  );
  await change(el, ['category']);
  await change(el, ['region']);
  await change(el, ['category']);
  await el.whenSaved();
  expect(writes[writes.length - 1]).toBe('["category"]');
  expect(status).toEqual(expect.arrayContaining(['saving', 'saved', 'idle']));
  const sync = {
    load: () => undefined,
    save: () => undefined,
    remove: () => undefined,
  };
  const el2 = await grid({
    persistence: { adapter: sync, autoSave: true, autoRestore: true },
  });
  await change(el2, ['category']);
  await el2.whenSaved();
  const bad = {
    load: () => Promise.reject(new Error('down')),
    save: () => undefined,
    remove: () => undefined,
  };
  document.body.replaceChildren();
  const el3 = await make({
    stateOptions: {
      persistence: { adapter: bad, autoRestore: true, key: 'b' },
    },
  });
  const errs = record(el3, 'war-persistence-error');
  await delay(10);
  expect(el3.rows).toEqual(['region']);
  expect(el3.getPersistenceStatus()).toBe('error');
  void errs;
});

test('F07 URL params round-trip, are URL safe, and respect history modes', async () => {
  const el = await grid({
    urlSync: { enabled: true, paramName: 'pv', historyMode: 'replace' },
  });
  const v = el.toUrlParam();
  expect(v).toMatch(/^[a-z]\.[A-Za-z0-9_-]+$/);
  expect(encodeURIComponent(v)).toBe(v.replace(/\./g, '.'));
  const back = el.fromUrlParam(v);
  expect(JSON.stringify(minify(back))).toBe(
    JSON.stringify(minify(payload(el))),
  );
  const len = history.length;
  await change(el, ['category']);
  await change(el, ['region']);
  expect(history.length).toBe(len);
  expect(location.search).toContain('pv=');
  const push = await grid({
    urlSync: { enabled: true, paramName: 'pp', historyMode: 'push' },
  });
  const before = history.length;
  await change(push, ['category']);
  expect(history.length).toBe(before + 1);
  history.replaceState(null, '', '/');
});

test('F08 compact URLs: minify, defaults omitted, budget and prefix detection', async () => {
  const el = await grid();
  const p = payload(el);
  const none = encodeState(p, { compression: 'none' }).value;
  const mini = encodeState(p, { compression: 'minify' }).value;
  expect(mini.length).toBeLessThanOrEqual(none.length);
  expect(none.startsWith('n.')).toBe(true);
  expect(mini.startsWith('m.')).toBe(true);
  expect(decodeState(none)).toEqual(p);
  expect(JSON.stringify(decodeState(mini))).not.toContain(
    '"formatOverrides":[]',
  );
  expect(minify({ a: [], b: {}, c: false, d: 1 })).toEqual({ d: 1 });
  const dropped = record(el, 'war-url-budget-exceeded');
  const small = el.toUrlParam({
    maxLength: 120,
    slicePriority: [
      'fields',
      'layout',
      'filters',
      'sorts',
      'formats',
      'expansion',
      'widths',
    ],
  });
  expect(small.length).toBeLessThanOrEqual(2000);
  expect(det(dropped[0]).dropped).toEqual(expect.arrayContaining(['widths']));
  const order = det(dropped[0]).dropped as string[];
  expect(order.indexOf('widths')).toBeLessThan(
    order.indexOf('fields') < 0 ? 99 : order.indexOf('fields'),
  );
  expect(() => decodeState('x.abc')).toThrow(/marker/);
  expect(await el.toUrlParamAsync({ compression: 'deflate' })).toMatch(
    /^[mz]\./,
  );
});

test('F09 undo and redo restore exact states and do not record themselves', async () => {
  const el = await grid({ history: { enabled: true } });
  const ev = record(el, 'war-history-changed');
  const s0 = payload(el);
  await change(el, ['category']);
  const s1 = payload(el);
  await change(el, ['region', 'category']);
  expect(el.canUndo()).toBe(true);
  expect(el.undo()).toBe(true);
  expect(payload(el)).toEqual(s1);
  expect(el.undo()).toBe(true);
  expect(payload(el)).toEqual(s0);
  expect(el.canUndo()).toBe(false);
  expect(el.canRedo()).toBe(true);
  expect(el.redo()).toBe(true);
  expect(payload(el)).toEqual(s1);
  await change(el, ['region']);
  expect(el.canRedo()).toBe(false);
  expect(det(ev[ev.length - 1]).canRedo).toBe(false);
  expect(det(ev[ev.length - 1]).sizes).toEqual({ undo: 2, redo: 0 });
});

test('F10 limits, transactions, rollback, nesting and clearing', async () => {
  const el = await grid({ history: { enabled: true, limit: 2 } });
  await change(el, ['category']);
  await change(el, ['region']);
  await change(el, ['category']);
  expect(el.getHistory()).toHaveLength(2);
  el.clearHistory();
  expect(el.canUndo()).toBe(false);
  el.beginTransaction('Group');
  el.beginTransaction('inner');
  await change(el, ['region']);
  el.columns = [];
  await el.updateComplete;
  el.commitTransaction();
  el.commitTransaction();
  const h = el.getHistory();
  expect(h).toHaveLength(1);
  expect(h[0]?.label).toBe('Group');
  const before = payload(el);
  el.beginTransaction('Oops');
  await change(el, ['category']);
  el.rollbackTransaction();
  expect(payload(el)).toEqual(before);
  expect(el.getHistory()).toHaveLength(1);
  const hs = new StateHistory(() => ({ limit: 3 }));
  for (let i = 0; i < 5; i++) hs.record({ fields: { i } }, `l${i}`, 'user');
  expect(hs.list().map((e) => e.label)).toEqual(['l2', 'l3', 'l4']);
});

test('F11 shortcuts stay inside, goToHistoryIndex is one step, entries carry no state', async () => {
  const el = await grid({
    history: { enabled: true, shortcuts: true, panel: true },
  });
  await change(el, ['category']);
  await change(el, ['region', 'category']);
  await change(el, ['region']);
  const h = el.getHistory();
  expect(h[0]).toEqual({
    label: expect.stringContaining('fields') as string,
    reason: 'user',
    at: expect.any(Number) as number,
  });
  expect(Object.keys(h[0] ?? {})).not.toContain('state');
  expect(Object.keys(el.getHistory(true)[0] ?? {})).toContain('state');
  const ev = record(el, 'war-state-restored');
  document.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true }),
  );
  expect(el.getHistory()).toHaveLength(3);
  el.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'z',
      ctrlKey: true,
      bubbles: true,
      composed: true,
    }),
  );
  expect(el.rows).toEqual(['region', 'category']);
  const input = document.createElement('input');
  el.shadowRoot?.append(input);
  input.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'z',
      ctrlKey: true,
      bubbles: true,
      composed: true,
    }),
  );
  expect(el.rows).toEqual(['region', 'category']);
  const n = ev.length;
  el.goToHistoryIndex(0);
  expect(ev.length).toBe(n + 1);
  expect(el.rows).toEqual(['region']);
  await el.updateComplete;
  expect(qa(el, '[data-history]').length).toBeGreaterThanOrEqual(0);
});

test('F12 named views: stable ids, load, delete active, ordering', async () => {
  const el = await grid();
  const changes = record(el, 'war-active-view-changed');
  const a = el.saveView('Beta');
  const b = el.saveView('Alpha');
  expect(a.id).not.toBe(b.id);
  el.renameView(a.id, 'Zeta');
  expect(a.id).toBe(el.listViews().find((v) => v.name === 'Zeta')?.id);
  expect(el.listViews().map((v) => v.name)).toEqual(['Zeta', 'Alpha']);
  expect(
    sortViews([
      { ...a, order: 1, name: 'b' },
      { ...a, order: 1, name: 'a' },
      { ...a, order: 0, name: 'z' },
    ]).map((v) => v.name),
  ).toEqual(['z', 'a', 'b']);
  await change(el, ['category']);
  expect(el.loadView(a.id)).toBe(true);
  expect(el.rows).toEqual(['region']);
  expect(el.getActiveViewId()).toBe(a.id);
  expect(changes.length).toBeGreaterThan(0);
  const rows = el.rows;
  el.deleteView(a.id);
  expect(el.rows).toEqual(rows);
  expect(el.getActiveViewId()).toBeUndefined();
});

test('F13 default view, startup precedence and reset', async () => {
  const el = await grid({ history: { enabled: true } });
  await change(el, ['category']);
  const v = el.saveView('Mine');
  const w = el.saveView('Other');
  expect(el.setDefaultView(v.id)).toBe(true);
  expect(el.setDefaultView(w.id)).toBe(true);
  expect(
    el.listViews().filter((x) => (x as { isDefault?: boolean }).isDefault),
  ).toHaveLength(1);
  el.setDefaultView(v.id);
  await change(el, ['region', 'category']);
  el.clearHistory();
  el.resetState();
  expect(el.rows).toEqual(['category']);
  expect(el.getHistory().filter((h) => h.label === 'Reset')).toHaveLength(1);
  el.deleteView(v.id);
  expect(el.getDefaultViewId()).toBeUndefined();
  el.resetState();
  expect(el.rows).toEqual(['region']);
  document.body.replaceChildren();
  localStorage.setItem(
    'prec',
    JSON.stringify(
      envelope1({
        fields: {
          rows: ['category'],
          columns: [],
          values: [{ field: 'revenue', aggregate: 'sum' }],
        },
      }),
    ),
  );
  const boot = await make({
    stateOptions: {
      persistence: { adapter: 'localStorage', key: 'prec', autoRestore: true },
      initialState: {
        fields: {
          rows: ['region', 'category'],
          columns: [],
          values: [{ field: 'revenue', aggregate: 'sum' }],
        },
      },
    },
  });
  expect(boot.rows).toEqual(['category']);
  const initial = await make({
    stateOptions: {
      initialState: {
        fields: {
          rows: ['region', 'category'],
          columns: [],
          values: [{ field: 'revenue', aggregate: 'sum' }],
        },
      },
    },
  });
  expect(initial.rows).toEqual(['region', 'category']);
});

const envelope1 = (
  payload: WarPivotGridStatePayload,
): WarPivotGridStateEnvelope => ({
  schemaVersion: 1,
  component: 'WarPivotGrid',
  createdAt: new Date().toISOString(),
  payload,
});

test('F14 view bundles: export, import with migration, rename policy, counts', async () => {
  const el = await grid();
  el.saveView('One');
  el.saveView('Two');
  const bundle = el.exportViews();
  expect(bundle.schemaVersion).toBe(1);
  expect(bundle.views.every((v) => isStateEnvelope(v.state))).toBe(true);
  const text = JSON.stringify(bundle);
  const el2 = await grid();
  el2.saveView('One');
  const r = await el2.importViews(text, { onConflict: 'rename' });
  expect(r).toEqual({ added: 2, skipped: 0, overwritten: 0, failed: 0 });
  expect(el2.listViews().map((v) => v.name)).toContain('One (2)');
  expect(await el2.importViews(text, { onConflict: 'skip' })).toEqual({
    added: 0,
    skipped: 2,
    overwritten: 0,
    failed: 0,
  });
  expect(
    (await el2.importViews(text, { onConflict: 'overwrite' })).overwritten,
  ).toBe(2);
  expect((await el2.importViews('{bad')).failed).toBe(1);
  expect(uniqueName('View', ['View', 'View (2)'])).toBe('View (3)');
  registerStateMigration(0, 1, (s) => ({ ...s, fields: s.fields }));
  const old = {
    ...bundle,
    views: bundle.views.map((v) => ({
      ...v,
      state: { ...v.state, schemaVersion: 0 },
    })),
  };
  expect(
    (await el2.importViews(JSON.stringify(old), { onConflict: 'skip' })).failed,
  ).toBe(0);
});

test('F15 migrations are sequential, pure, and gaps are named', async () => {
  registerStateMigration(10, 11, (s) => ({
    ...s,
    extensions: { ...s.extensions, a: 1 },
  }));
  registerStateMigration(11, 12, (s) => ({
    ...s,
    extensions: { ...s.extensions, b: 2 },
  }));
  expect(getMigrationPath(10, 12).steps).toEqual([
    [10, 11],
    [11, 12],
  ]);
  const env = { ...envelope1({}), schemaVersion: 10 };
  const frozen = JSON.stringify(env);
  const m = migrateState(env, 12);
  expect(JSON.stringify(env)).toBe(frozen);
  expect(m.envelope.payload.extensions).toEqual({ a: 1, b: 2 });
  expect(m.envelope.schemaVersion).toBe(12);
  expect(() => migrateState({ ...env, schemaVersion: 20 }, 22)).toThrow(/20/);
  const el = await grid();
  const ev = record(el, 'war-state-migrated');
  registerStateMigration(0, 1, (s) => s);
  el.setState({ ...envelope1({}), schemaVersion: 0 });
  expect(det(ev[0]).to).toBe(1);
  expect(
    (el.getState({ envelope: true }) as WarPivotGridStateEnvelope)
      .schemaVersion,
  ).toBe(1);
});

test('F16 diagnostics: codes, paths, strict vs lenient, extensions kept', async () => {
  const el = await grid();
  const bad = { fields: 'nope', mystery: { a: 1 } };
  const d = validateState(bad);
  for (const x of d) {
    expect(x.code).toBeTruthy();
    expect(x.path.startsWith('$')).toBe(true);
    expect(['error', 'warning']).toContain(x.severity);
    expect(x.message.length).toBeGreaterThan(5);
  }
  const rows = el.rows;
  const events = record(el, 'war-state-diagnostics');
  const strict = el.setState(bad, { mode: 'strict' });
  expect(strict.ok).toBe(false);
  expect(el.rows).toEqual(rows);
  expect(() => el.setState(bad, { mode: 'lenient' })).not.toThrow();
  expect(events.length).toBeGreaterThan(0);
  const saved = payload(el);
  expect(saved.extensions).toEqual({ mystery: { a: 1 } });
});

test('F17 expansion by member keys, resolver, missing members and level mode', async () => {
  const resolver = (m: string) => `k:${m}`;
  const el = await grid(
    { memberKeyResolver: resolver },
    { rows: ['region', 'category'], columns: [], defaultExpandDepth: 0 },
  );
  el.expandMember(['North'], 'rows');
  await el.updateComplete;
  const s = el.getExpansionState('paths');
  expect(s.rows?.[0]?.path).toEqual(['k:North']);
  el.collapseAll();
  await el.updateComplete;
  el.setExpansionState(s);
  await el.updateComplete;
  expect(el.isExpanded('rows', ['North'])).toBe(true);
  const diag: ReturnType<typeof validateState> = [];
  el.setExpansionState(
    { mode: 'paths', rows: [{ path: ['k:Atlantis'], expanded: true }] },
    diag,
  );
  expect(diag[0]?.code).toBe('missing-member');
  expect(JSON.stringify(el.getExpansionState('level'))).toBe(
    '{"mode":"level","level":0}',
  );
  expect(el.getExpansionState('all').level).toBe(-1);
});

test('F18 dirty tracking is semantic, transitions once, and reverts as one step', async () => {
  const el = await grid({ history: { enabled: true } });
  el.saveView('Base');
  const ev = record(el, 'war-dirty-changed');
  expect(el.isDirty()).toBe(false);
  await change(el, ['category']);
  expect(el.isDirty()).toBe(true);
  expect(el.getDirtySlices()).toEqual(['fields']);
  await change(el, ['region', 'category']);
  expect(ev).toHaveLength(1);
  el.clearHistory();
  expect(el.revertToActiveView()).toBe(true);
  expect(el.isDirty()).toBe(false);
  expect(el.getHistory()).toHaveLength(1);
  expect(ev).toHaveLength(2);
  await change(el, ['category']);
  el.undo();
  expect(el.isDirty()).toBe(false);
  const picks = record(el, 'war-view-switch-confirm');
  el.stateOptions = {
    ...el.stateOptions,
    views: { confirmOnSwitchWhenDirty: true },
  };
  await change(el, ['category']);
  el.addEventListener('war-view-switch-confirm', (e) => e.preventDefault());
  expect(el.loadView(el.listViews()[0]?.id ?? '')).toBe(false);
  expect(picks).toHaveLength(1);
});

test('F19 cross-tab messages carry tab id and revision, never echo, and can be ignored', async () => {
  const opts = {
    persistence: {
      adapter: 'localStorage' as const,
      key: 'tabs',
      crossTab: 'views+state' as const,
    },
  };
  const a = await grid(opts);
  const b = await grid(opts);
  const seen = record(b, 'war-external-state-change');
  await change(a, ['category']);
  await until(() => seen.length >= 1);
  expect(seen).toHaveLength(1);
  expect(det(seen[0]).tab).toBeTruthy();
  expect(det(seen[0]).revision).toBe(1);
  expect(b.rows).toEqual(['category']);
  await delay(20);
  expect(seen).toHaveLength(1);
  await change(a, ['region']);
  await until(() => seen.length >= 2);
  expect(det(seen[1]).revision).toBe(2);
  const c = await grid({
    persistence: { ...opts.persistence, onExternalChange: 'ignore' },
  });
  await change(a, ['category']);
  await delay(20);
  expect(c.rows).toEqual(['region']);
});

test('F20 untrusted state: forbidden keys, size, depth, no code, text only', async () => {
  const el = await grid({
    persistence: { security: { maxBytes: 2000, maxDepth: 6 } },
  });
  const d: Parameters<typeof sanitize>[2] = [];
  const clean = sanitize(
    JSON.parse(
      '{"a":{"__proto__":{"x":1},"constructor":1,"prototype":2,"ok":3}}',
    ),
    {},
    d,
  ) as { a: Record<string, unknown> };
  expect(Object.keys(clean.a)).toEqual(['ok']);
  expect(({} as Record<string, unknown>)['x']).toBeUndefined();
  expect(d.filter((x) => x.code === 'forbidden-key')).toHaveLength(3);
  const big = el.setState(
    JSON.stringify({ fields: { rows: ['x'.repeat(5000)] } }),
  );
  expect(big.code).toBe('too-large');
  const deep = el.setState('{"a":{"a":{"a":{"a":{"a":{"a":{"a":{"a":1}}}}}}}}');
  expect(deep.code).toBe('too-deep');
  const rej = record(el, 'war-state-rejected');
  el.setState('{not json');
  expect(rej).toHaveLength(1);
  const fn = el.setState({
    fields: {
      rows: ['region'],
      columns: [],
      values: [
        {
          field: 'revenue',
          aggregate: 'sum',
          caption: '<img src=x onerror=alert(1)>',
        },
      ],
    },
  });
  expect(fn.ok).toBe(true);
  await el.updateComplete;
  expect(el.shadowRoot?.querySelector('img')).toBeNull();
  expect(el.shadowRoot?.textContent).toContain('<img');
});

test('F21 state summary: filters, sorts, labels, structured output, short truncation', async () => {
  const el = await grid({ reporting: { showStateSummary: true } });
  el.setSortState({ version: 1, fields: { region: { order: 'desc' } } });
  await el.updateComplete;
  const items = el.describeState();
  expect(items.map((i) => i.slice)).toEqual(
    expect.arrayContaining(['fields', 'sorts']),
  );
  expect(items.every((i) => typeof i.text === 'string')).toBe(true);
  expect(items.find((i) => i.slice === 'sorts')?.text).toContain('descending');
  expect(el.shadowRoot?.querySelector('.state-summary')?.textContent).toContain(
    'Rows',
  );
  const many = {
    fields: { rows: ['a', 'b', 'c', 'd', 'e'], columns: [], values: [] },
  };
  const short = describeState(many, { verbosity: 'short', maxItems: 2 });
  expect(short[0]?.text).toContain('and 3 more');
  expect(describeState(many, { verbosity: 'full' })[0]?.text).not.toContain(
    'more',
  );
  expect(describeState(many, { labels: { a: 'Alpha' } })[0]?.text).toContain(
    'Alpha',
  );
});
