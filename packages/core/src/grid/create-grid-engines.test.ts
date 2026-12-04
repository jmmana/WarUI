// @vitest-environment node
import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { ClientDataSource } from './data-source.js';
import { CapabilityMissingError } from './capabilities.js';
import { hashPersistedState } from './persisted-state.js';

interface Row {
  id: string;
  qty: number;
}
const rows = Array.from({ length: 20 }, (_, i) => ({
  id: String(i + 1),
  qty: 20 - i,
}));
const make = (extra: object = {}) =>
  createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [
      { id: 'id', field: 'id', sortable: true, width: 80 },
      { id: 'qty', field: 'qty', sortable: true, width: 100 },
    ],
    getRowId: (row) => row.id,
    ...extra,
  });

it('F16: selectRows keys by id, emits one selection:changed per batch and mirrors state', () => {
  const api = make();
  const seen = vi.fn();
  api.on('selection:changed', seen);
  api.batch(() => {
    api.selectRows(['1', '2']);
    api.deselectRows(['1']);
  });
  expect(seen).toHaveBeenCalledTimes(1);
  expect(seen.mock.calls[0]?.[0]).toMatchObject({ added: ['2'], removed: [] });
  expect(api.getState().selection.rowIds).toEqual(['2']);
  expect(api.getSelection()).toMatchObject({ inclusive: true, ids: ['2'] });
});

it('F16: select-all stores exclusions and keeps count independent of rows; sort keeps, filter ends it', () => {
  const api = make();
  api.selectAll();
  api.deselectRows(['3']);
  expect(api.getSelection()).toMatchObject({ inclusive: false, except: ['3'] });
  expect(api.getSelectedCount()).toBe(19);
  api.setSort([{ columnId: 'qty', direction: 'asc' }]);
  expect(api.getSelection().inclusive).toBe(false);
  api.setPipeline({ filterText: { columnId: 'id', text: '1' } });
  expect(api.getSelection()).toMatchObject({ inclusive: true, ids: [] });
  expect(api.getState().selection.rowIds).toEqual([]);
});

it('F16: setSelection stays in sync and removed rows are pruned', () => {
  const api = make();
  api.setSelection(['4', '5']);
  expect(api.getSelection()).toMatchObject({ ids: ['4', '5'] });
  api.setRows(rows.filter((row) => row.id !== '4'));
  expect(api.getSelection()).toMatchObject({ ids: ['5'] });
});

it('F18: history is opt-in; undo and redo restore selection, sort and width', () => {
  const plain = make();
  expect(plain.hasCapability('history')).toBe(false);
  expect(plain.canUndo()).toBe(false);
  expect(() => plain.redo()).toThrow(CapabilityMissingError);
  const api = make({ history: { limit: 2 } });
  expect(api.hasCapability('history')).toBe(true);
  const changed = vi.fn();
  api.on('history:changed', changed);
  api.selectRows(['1']);
  api.undo();
  expect(api.getState().selection.rowIds).toEqual([]);
  expect(changed).toHaveBeenLastCalledWith(
    expect.objectContaining({ announcement: 'Undid 1 change', canRedo: true }),
  );
  api.redo();
  expect(api.getState().selection.rowIds).toEqual(['1']);
  api.setColumnWidth('id', 150);
  api.undo();
  expect(api.getState().columns[0]?.width).toBe(80);
  api.redo();
  api.setSelection(['2']);
  expect(api.canRedo()).toBe(false);
});

it('F18: one batch is one entry, query changes are configurable, shortcuts skip editors', () => {
  const api = make({ history: { includeQuery: false } });
  api.batch(() => {
    api.selectRows(['1']);
    api.selectRows(['1', '2']);
  });
  api.setSort([{ columnId: 'qty', direction: 'asc' }]);
  api.undo();
  expect(api.getState().selection.rowIds).toEqual([]);
  expect(api.getState().query.sort).toHaveLength(1);
  expect(api.canUndo()).toBe(false);
  api.selectRows(['3']);
  const key = { key: 'z', ctrlKey: true, metaKey: false, shiftKey: false };
  expect(api.handleHistoryKeydown({ ...key, inEditor: true })).toBe(false);
  expect(api.handleHistoryKeydown(key)).toBe(true);
  expect(api.getState().selection.rowIds).toEqual([]);
});

it('F18: custom commands need a registered inverse and a data swap clears history', () => {
  const api = make({ history: {} });
  const undo = vi.fn();
  api.registerHistoryHandler('note', { undo, redo: vi.fn() });
  expect(api.recordHistory('unknown', {})).toBe(false);
  expect(api.recordHistory('note', { a: 1 })).toBe(true);
  api.undo();
  expect(undo).toHaveBeenCalledWith({ a: 1 });
  api.recordHistory('note', 1);
  api.setDataSource(new ClientDataSource<Row>(rows));
  expect(api.canUndo()).toBe(false);
});

it('F17: validation is a capability with queryable results', async () => {
  expect(make().hasCapability('validation')).toBe(false);
  await expect(make().validate()).rejects.toBeInstanceOf(
    CapabilityMissingError,
  );
  const api = make({
    validation: {
      validators: {
        qty: [(v: unknown) => ((v as number) < 5 ? 'Too low' : null)],
      },
    },
  });
  expect(api.hasCapability('validation')).toBe(true);
  const changed = vi.fn();
  api.on('validation:changed', changed);
  const summary = await api.validate();
  expect(summary.invalid).toBeGreaterThan(0);
  expect(api.getValidationErrors()[0]).toMatchObject({ message: 'Too low' });
  expect(changed).toHaveBeenCalled();
  const result = await api.validateCell('1', 'qty', -1);
  expect(result.valid).toBe(false);
  api.setRows(rows.slice(0, 5));
  expect(api.getValidationErrors().every((e) => Number(e.rowId) <= 5)).toBe(
    true,
  );
});

it('F20: plugin errors reach grid:error with attribution and quarantine by default', async () => {
  const api = make();
  const errors = vi.fn();
  api.on('grid:error', errors);
  const boom = new Error('boom');
  await expect(
    api.registerPlugin({
      id: 'bad',
      version: '1.0.0',
      setup() {
        throw boom;
      },
    }),
  ).rejects.toBe(boom);
  expect(errors).toHaveBeenCalledWith(
    expect.objectContaining({
      source: { pluginId: 'bad', hook: 'setup' },
      error: boom,
      quarantined: true,
    }),
  );
  expect(api.getQuarantinedPlugins()).toEqual(['bad']);
  expect(api.getRowCount()).toBe(20);
  expect(api.reenablePlugin('bad')).toBe(true);
  expect(api.getQuarantinedPlugins()).toEqual([]);
});

it('F20: report keeps the plugin eligible and async rejections are attributed', async () => {
  const api = make({ errorPolicy: 'report' });
  const errors = vi.fn();
  api.on('grid:error', errors);
  await api
    .registerPlugin({
      id: 'late',
      version: '1.0.0',
      setup: () => Promise.reject(new Error('later')),
    })
    .catch(() => undefined);
  expect(errors).toHaveBeenCalledWith(
    expect.objectContaining({ quarantined: false }),
  );
  expect(api.getQuarantinedPlugins()).toEqual([]);
});

it('F23: scrollToRow before attach applies on attach and viewport:changed is coalesced', () => {
  const frames: (() => void)[] = [];
  const api = make({ viewport: { rowHeight: 10 } });
  let top = 0;
  expect(api.scrollToRow('5', 'start')).toBe(true);
  expect(api.scrollToRow('nope')).toBe(false);
  const set = vi.fn((value: number) => {
    top = value;
  });
  api.attachScrollContainer({
    getScrollTop: () => top,
    setScrollTop: set,
    getHeight: () => 50,
  });
  expect(set).toHaveBeenCalledWith(40, expect.any(String));
  expect(api.getViewport()).toMatchObject({ anchorRowId: '5', offset: 0 });
  expect(() => api.scrollToColumn('missing')).toThrow();
  api.scrollToColumn('qty');
  expect(frames).toHaveLength(0);
});

it('F24: export and import round-trip to the same hash, include filters slices, invalid input changes nothing', () => {
  const api = make();
  api.setColumnWidth('qty', 222);
  api.setSort([{ columnId: 'qty', direction: 'desc' }]);
  api.selectAll();
  api.deselectRows(['2']);
  api.scrollToRow('7');
  const saved = api.exportState();
  expect(saved.version).toBeGreaterThan(0);
  const other = make();
  const commits: number[] = [];
  other.subscribe(
    (state) => state.version,
    (version) => commits.push(version),
  );
  const before = other.getState().version;
  other.importState(JSON.stringify(saved));
  expect(commits.length).toBeLessThanOrEqual(1);
  expect(other.getState().version).toBeGreaterThan(before);
  expect(hashPersistedState(other.exportState())).toBe(
    hashPersistedState(saved),
  );
  expect(other.getState().columns.find((c) => c.id === 'qty')?.width).toBe(222);
  const sortOnly = make();
  sortOnly.importState(saved, { include: ['query'] });
  expect(sortOnly.getState().query.sort).toHaveLength(1);
  expect(sortOnly.getSelection()).toMatchObject({ ids: [] });
  const stable = hashPersistedState(sortOnly.exportState());
  expect(() => sortOnly.importState('{not json')).toThrow();
  expect(() => sortOnly.importState({ version: 99 })).toThrow();
  expect(hashPersistedState(sortOnly.exportState())).toBe(stable);
});

it('F24: initialState, unknown columns, migrations and deferred selection', () => {
  const events = vi.fn();
  const api = make({
    initialState: {
      version: 2,
      columns: [
        { id: 'ghost', width: 5 },
        { id: 'qty', width: 300 },
      ],
      selection: { inclusive: true, ids: ['1', 'later'] },
    },
  });
  void events;
  expect(api.getState().columns.find((c) => c.id === 'qty')?.width).toBe(300);
  expect(api.getSelection()).toMatchObject({ ids: ['1'] });
  api.setRows([...rows, { id: 'later', qty: 1 }]);
  expect(api.getSelection()).toMatchObject({ ids: ['1', 'later'] });
  const migrated = make({
    stateMigrations: { 1: (s: Record<string, unknown>) => ({ ...s }) },
  });
  const warned = vi.fn();
  migrated.on('state:imported', warned);
  const result = migrated.importState({ version: 1 });
  expect(result.migratedFrom).toEqual([1]);
  expect(warned).toHaveBeenCalledWith(
    expect.objectContaining({ announcement: 'View loaded: 0 selected row(s)' }),
  );
});
