import { expect, it, vi } from 'vitest';
import { createGrid, type GridOptions } from './create-grid.js';
import type { BatchInfo } from './state.js';

const rows = [
  { id: 'one', price: 2 },
  { id: 'two', price: 1 },
];
type Row = (typeof rows)[number];
const base: GridOptions<Row> = {
  rows,
  batching: 'sync',
  columns: [{ id: 'price', field: 'price' }],
  getRowId: (row) => row.id,
};
const sort = [{ columnId: 'price', direction: 'asc' }] as const;

it('commits a nested batch once and delivers changes before the commit event', () => {
  const api = createGrid(base);
  const visits: string[] = [];
  const commits: BatchInfo[] = [];
  api.subscribe(
    (state) => state.version,
    () => visits.push('snapshot'),
  );
  api.on('selectionChanged', () => visits.push('selection'));
  api.on('sortChanged', () => visits.push('sort'));
  api.on('batch:committed', (info) => {
    visits.push('commit');
    commits.push(info);
  });
  api.batch(() => {
    api.setSelection(['one']);
    api.batch(() => api.setSort(sort));
    api.flush();
    expect(visits).toEqual([]);
    expect(api.getState().version).toBe(0);
  });
  expect(visits).toEqual(['snapshot', 'selection', 'sort', 'commit']);
  expect(commits).toEqual([{ version: 1, operations: 2, mode: 'sync' }]);
  api.flush();
  expect(commits).toHaveLength(1);
});

it('coalesces microtask operations and flushes them synchronously on demand', async () => {
  const api = createGrid({ rows: base.rows, columns: base.columns });
  const committed = vi.fn();
  api.on('batch:committed', committed);
  api.setSelection(['one']);
  api.setSort(sort);
  expect(api.getState().version).toBe(0);
  api.flush();
  expect(api.getState().version).toBe(1);
  expect(committed).toHaveBeenCalledWith({
    version: 1,
    operations: 2,
    mode: 'microtask',
  });
  await Promise.resolve();
  expect(committed).toHaveBeenCalledOnce();
  api.setSelection(['two']);
  await Promise.resolve();
  expect(api.getState().version).toBe(2);
});

it('rolls back both state and events after a failed batch', () => {
  const api = createGrid({ ...base, commandLog: true });
  const original = api.getState();
  const event = vi.fn();
  api.on('selectionChanged', event);
  expect(() =>
    api.batch(() => {
      api.setSelection(['one']);
      api.batch(() => api.setSort(sort));
      throw new Error('Rollback');
    }),
  ).toThrow('Rollback');
  expect(api.getState()).toBe(original);
  expect(event).not.toHaveBeenCalled();
  expect(api.getCommandLog()).toEqual([]);
});

it('replays seeded batches with the same state and emits no network calls', () => {
  const fetch = vi.spyOn(globalThis, 'fetch');
  const record = createGrid({ ...base, commandLog: true });
  let seed = 69123;
  for (let index = 0; index < 100; index++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    record.batch(() => {
      record.setColumnWidth('price', 50 + (seed % 300));
      record.setSelection([seed % 2 ? 'one' : 'two']);
      record.setSort([
        { columnId: 'price', direction: seed % 4 ? 'asc' : 'desc' },
      ]);
    });
  }
  const captured = record.getCommandLog();
  const serialized = JSON.stringify(captured);
  const copy = createGrid({ ...base, commandLog: true, batching: 'microtask' });
  copy.replay(captured);
  expect(JSON.stringify(copy.getState())).toBe(
    JSON.stringify(record.getState()),
  );
  expect(JSON.stringify(record.getCommandLog())).toBe(serialized);
  expect(copy.getCommandLog()).toEqual([]);
  expect(fetch).not.toHaveBeenCalled();
  fetch.mockRestore();
  record.clearCommandLog();
  expect(record.getCommandLog()).toEqual([]);
});

it('keeps logging opt-in and applies the redaction hook to copies of commands', () => {
  const silent = createGrid(base);
  silent.setSort(sort);
  expect(silent.getCommandLog()).toEqual([]);
  const api = createGrid({
    ...base,
    commandLog: {
      redact: (command) => (command.type === 'selection' ? undefined : command),
    },
  });
  api.batch(() => {
    api.setSelection(['one']);
    api.setSort(sort);
  });
  expect(api.getCommandLog()).toEqual([
    { schemaVersion: 1, sequence: 1, commands: [{ type: 'sort', sort }] },
  ]);
  expect(api.getState().selection.rowIds).toEqual(['one']);
});

it('rejects asynchronous batch bodies and rolls back synchronous thenable callbacks', () => {
  const api = createGrid(base);
  expect(() =>
    api.batch(async () => {
      api.setSelection(['one']);
      return Promise.resolve();
    }),
  ).toThrow('expected a synchronous callback');
  expect(() =>
    api.batch(() => {
      api.setSelection(['two']);
      return Promise.resolve();
    }),
  ).toThrow('expected a synchronous callback');
  expect(api.getState().selection.rowIds).toEqual([]);
});

it('captures declarative filters and row replacements and bounds the log by whole batches', () => {
  const api = createGrid({ ...base, commandLog: { maxBatches: 2 } });
  api.setPipeline({ filterText: { columnId: 'price', text: '2' } });
  expect(api.getVisibleRows().map((row) => row.id)).toEqual(['one']);
  api.setRows([{ id: 'three', price: 12 }]);
  api.setSort(sort);
  const log = api.getCommandLog();
  expect(log.map(({ sequence }) => sequence)).toEqual([2, 3]);
  expect(JSON.parse(JSON.stringify(log))).toEqual(log);
  api.setCommandLogLimit(1);
  expect(api.getCommandLog().map(({ sequence }) => sequence)).toEqual([3]);
  expect(() => api.setPipeline({ filter: () => false })).toThrow(
    'requires declarative filterText',
  );
});
