import { describe, expect, it, vi } from 'vitest';
import { createGrid, type GridOptions } from './create-grid.js';
import {
  ImportCommitError,
  normalizeImportKey,
  planImportCommit,
} from './import-commit.js';

interface P {
  sku: string | number;
  name: string;
  price: number;
}
const seed = (): P[] => [
  { sku: '001', name: 'A', price: 1 },
  { sku: '002', name: 'B', price: 2 },
  { sku: '003', name: 'C', price: 3 },
];
const make = (extra: Partial<GridOptions<P>> = {}) =>
  createGrid<P>({
    rows: seed(),
    batching: 'sync',
    columns: [{ id: 'sku', field: 'sku' }],
    getRowId: (row) => String(row.sku),
    ...extra,
  });
const ids = (api: ReturnType<typeof make>) =>
  api.getState().rows.map((r) => String(r.sku));
const current = seed().map((row) => ({ id: String(row.sku), row }));

describe('planImportCommit', () => {
  it('upsert requires keyField', () => {
    expect(() => planImportCommit(current, [], { mode: 'upsert' })).toThrow(
      /keyField/,
    );
  });
  it('upsert fails on duplicate keys and names them', () => {
    try {
      planImportCommit(
        current,
        [
          { sku: '001', name: 'x', price: 1 },
          { sku: '001', name: 'y', price: 1 },
        ],
        { mode: 'upsert', keyField: 'sku' },
      );
      expect.unreachable();
    } catch (error) {
      expect((error as ImportCommitError).code).toBe('duplicate-keys');
      expect((error as ImportCommitError).keys).toEqual(['001']);
    }
  });
  it('counts inserted, updated and unchanged and keeps order', () => {
    const plan = planImportCommit(
      current,
      [
        { sku: '002', name: 'B2', price: 2 },
        { sku: '003', name: 'C', price: 3 },
        { sku: '009', name: 'N', price: 9 },
      ],
      { mode: 'upsert', keyField: 'sku' },
    );
    expect(plan.counts).toMatchObject({
      inserted: 1,
      updated: 1,
      unchanged: 1,
      deleted: 0,
    });
    expect(plan.nextRows.map((r) => r.sku)).toEqual([
      '001',
      '002',
      '003',
      '009',
    ]);
  });
  it('upsertFields limits updated columns', () => {
    const plan = planImportCommit(
      current,
      [{ sku: '001', name: 'Renamed', price: 50 }],
      { mode: 'upsert', keyField: 'sku', upsertFields: ['price'] },
    );
    expect(plan.nextRows[0]).toEqual({ sku: '001', name: 'A', price: 50 });
    const same = planImportCommit(
      current,
      [{ sku: '001', name: 'Renamed', price: 1 }],
      { mode: 'upsert', keyField: 'sku', upsertFields: ['price'] },
    );
    expect(same.counts.unchanged).toBe(1);
  });
  it('replace reports deleted count', () => {
    const plan = planImportCommit(
      current,
      [{ sku: 'x', name: 'n', price: 0 }],
      {
        mode: 'replace',
      },
    );
    expect(plan.counts).toMatchObject({ deleted: 3, inserted: 1 });
  });
  it('keyed replace keeps matches and deletes the rest', () => {
    const plan = planImportCommit(
      current,
      [{ sku: '002', name: 'B', price: 2 }],
      {
        mode: 'replace',
        keyField: 'sku',
      },
    );
    expect(plan.counts).toMatchObject({
      deleted: 2,
      unchanged: 1,
      inserted: 0,
    });
  });
  it('key comparison follows keyMatch', () => {
    const file = [{ sku: 1, name: 'A', price: 9 }];
    const opts = { mode: 'upsert', keyField: 'sku' } as const;
    expect(planImportCommit(current, file, opts).counts.inserted).toBe(1);
    expect(
      planImportCommit(current, file, { ...opts, keyMatch: 'number' }).counts,
    ).toMatchObject({ updated: 1, inserted: 0 });
    expect(normalizeImportKey(1, 'strict')).not.toBe(
      normalizeImportKey('1', 'strict'),
    );
    expect(
      planImportCommit(current, file, {
        ...opts,
        keyMatch: (v) => String(Number(v)).padStart(3, '0'),
      }).counts.updated,
    ).toBe(1);
  });
});

describe('grid import commit', () => {
  const file: P[] = [
    { sku: '002', name: 'B2', price: 20 },
    { sku: '009', name: 'N', price: 9 },
  ];
  it('previewImport does not mutate', () => {
    const api = make();
    const summary = api.previewImport(file, {
      mode: 'upsert',
      keyField: 'sku',
    });
    expect(summary).toMatchObject({
      inserted: 1,
      updated: 1,
      unchanged: 0,
      deleted: 0,
    });
    expect(ids(api)).toEqual(['001', '002', '003']);
  });
  it('commits as one history entry and emits importCommitted', () => {
    const api = make({ history: {} });
    const seen = vi.fn();
    api.on('importCommitted', seen);
    api.commitImport(file, { mode: 'upsert', keyField: 'sku' });
    expect(ids(api)).toEqual(['001', '002', '003', '009']);
    expect(seen).toHaveBeenCalledOnce();
    expect(seen.mock.calls[0]?.[0]).toMatchObject({
      mode: 'upsert',
      inserted: 1,
      updated: 1,
      changedRowIds: ['009', '002'],
    });
    api.undo();
    expect(api.getState().rows).toEqual(seed());
    expect(api.canUndo()).toBe(false);
  });
  it('undoImport restores rows, order and selection exactly (replace)', () => {
    const api = make();
    api.setSelection(['001', '003']);
    const before = api.getState().rows;
    api.commitImport(file, { mode: 'replace' });
    expect(api.getState().rows).toHaveLength(2);
    expect(api.getState().selection.rowIds).toEqual([]);
    expect(api.getImportUndoState().available).toBe(true);
    expect(api.undoImport()).toBe(true);
    expect(api.getState().rows).toEqual(before);
    expect(api.getState().rows.map((r) => r.sku)).toEqual([
      '001',
      '002',
      '003',
    ]);
    expect(api.getState().selection.rowIds).toEqual(['001', '003']);
    expect(api.getImportUndoState()).toMatchObject({ available: false });
  });
  it('undo becomes unavailable after a conflicting edit, with a reason', () => {
    const api = make();
    api.commitImport(file, { mode: 'upsert', keyField: 'sku' });
    api.setRows(
      api
        .getState()
        .rows.map((r) => (r.sku === '002' ? { ...r, name: 'edited' } : r)),
    );
    const state = api.getImportUndoState();
    expect(state.available).toBe(false);
    expect(state.reason).toMatch(/002/);
    expect(api.undoImport()).toBe(false);
  });
  it('an edit to an untouched row does not block undo and is kept', () => {
    const api = make();
    api.commitImport(file, { mode: 'upsert', keyField: 'sku' });
    api.setRows(
      api
        .getState()
        .rows.map((r) => (r.sku === '001' ? { ...r, name: 'later' } : r)),
    );
    expect(api.getImportUndoState().available).toBe(true);
    api.undoImport();
    expect(api.getState().rows.map((r) => `${r.sku}:${r.name}`)).toEqual([
      '001:later',
      '002:B',
      '003:C',
    ]);
  });
  it('reports no import to undo initially', () => {
    expect(make().getImportUndoState()).toEqual({
      available: false,
      reason: 'There is no import to undo.',
    });
  });
  it('rejects upsert without key through the api', () => {
    expect(() => make().commitImport(file, { mode: 'upsert' })).toThrow(
      ImportCommitError,
    );
  });
  it('server-side sources get a batch change request and rows stay', () => {
    const onBatchChange = vi.fn();
    const api = make({ onBatchChange });
    api.setDataSource({ kind: 'async', getRows: () => ({ rows: [] }) });
    api.setRows(seed());
    const seen = vi.fn();
    api.on('importCommitted', seen);
    api.commitImport(file, { mode: 'upsert', keyField: 'sku' });
    expect(ids(api)).toEqual(['001', '002', '003']);
    expect(onBatchChange).toHaveBeenCalledOnce();
    const request = onBatchChange.mock.calls[0]?.[0] as {
      inserted: unknown[];
      updated: unknown[];
    };
    expect(request.inserted).toHaveLength(1);
    expect(request.updated).toHaveLength(1);
    expect(seen.mock.calls[0]?.[0]).toMatchObject({ remote: true });
    expect(api.getImportUndoState().available).toBe(false);
  });
});
