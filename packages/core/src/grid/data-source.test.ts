import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import {
  AsyncDataSource,
  ClientDataSource,
  type DataRequest,
  type DataResponse,
} from './data-source.js';

type Row = { id: number };
const tick = () => new Promise((resolve) => setTimeout(resolve));
const make = (rows: Row[] = []) =>
  createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [{ id: 'id', field: 'id' }],
    getRowId: (row) => row.id,
  });

function mockServer() {
  const calls: {
    request: DataRequest;
    resolve: (response: DataResponse<Row>) => void;
    reject: (error: unknown) => void;
  }[] = [];
  const source = new AsyncDataSource<Row>(
    (request) =>
      new Promise((resolve, reject) => {
        calls.push({ request, resolve, reject });
      }),
    { pageSize: 2 },
  );
  return { calls, source };
}

it('aborts superseded requests and discards out-of-order responses', async () => {
  const { calls, source } = mockServer();
  const api = make();
  const loaded = vi.fn();
  api.on('data:loaded', loaded);
  api.setDataSource(source);
  expect(api.getDataState().loading).toBe(true);
  api.refreshData();
  expect(calls[0]?.request.signal.aborted).toBe(true);
  expect(calls[1]?.request.signal.aborted).toBe(false);
  calls[1]?.resolve({ rows: [{ id: 2 }], totalCount: 1 });
  calls[0]?.resolve({ rows: [{ id: 1 }], totalCount: 1 });
  await tick();
  expect(api.getVisibleRows()).toEqual([{ id: 2 }]);
  expect(loaded).toHaveBeenCalledOnce();
  expect(api.getDataState().loading).toBe(false);
});

it('reports synchronous throws and rejections as data:error', async () => {
  const api = make();
  const errors: unknown[] = [];
  api.on('data:error', (event) => errors.push(event.error));
  const problem = new Error('sync');
  api.setDataSource(
    new AsyncDataSource<Row>(() => {
      throw problem;
    }),
  );
  expect(errors).toEqual([problem]);
  expect(api.getDataState().error).toBe(problem);
  const { calls, source } = mockServer();
  api.setDataSource(source);
  const late = new Error('late');
  calls[0]?.reject(late);
  await tick();
  expect(errors).toEqual([problem, late]);
  api.refreshData();
  calls[1]?.resolve({ rows: [{ id: 5 }] });
  await tick();
  expect(api.getDataState().error).toBeUndefined();
  expect(api.getVisibleRows()).toEqual([{ id: 5 }]);
});

it('discards the response of a source that was swapped during loading', async () => {
  const { calls, source } = mockServer();
  const api = make();
  api.setDataSource(source);
  api.setDataSource(new ClientDataSource([{ id: 9 }]));
  expect(calls[0]?.request.signal.aborted).toBe(true);
  calls[0]?.resolve({ rows: [{ id: 1 }] });
  await tick();
  expect(api.getVisibleRows()).toEqual([{ id: 9 }]);
});

it('pages on demand and stops on a short page or the known total', async () => {
  const { calls, source } = mockServer();
  const api = make();
  api.setDataSource(source);
  calls[0]?.resolve({ rows: [{ id: 1 }, { id: 2 }] });
  await tick();
  expect(api.getDataState().hasMore).toBe(true);
  api.loadMoreData();
  expect(calls[1]?.request.startRow).toBe(2);
  expect(calls[1]?.request.pageSize).toBe(2);
  calls[1]?.resolve({ rows: [{ id: 3 }] });
  await tick();
  expect(api.getRowCount()).toBe(3);
  expect(api.getDataState().hasMore).toBe(false);
  api.loadMoreData();
  expect(calls).toHaveLength(2);
  api.refreshData();
  calls[2]?.resolve({ rows: [{ id: 1 }, { id: 2 }], totalCount: 2 });
  await tick();
  expect(api.getDataState()).toMatchObject({ hasMore: false, totalCount: 2 });
});

it('keeps column state and resets selection, focus and scroll on swap', () => {
  const api = make([{ id: 1 }, { id: 2 }]);
  api.setSort([{ columnId: 'id', direction: 'desc' }]);
  api.setColumnWidth('id', 200);
  api.setSelection(['1']);
  api.focusCell('1', 'id');
  api.setDataSource(new ClientDataSource([{ id: 3 }, { id: 4 }]));
  const state = api.getState();
  expect(state.columns[0]?.width).toBe(200);
  expect(state.query.sort).toHaveLength(1);
  expect(state.selection.rowIds).toEqual([]);
  expect(state.focusedCell).toBeUndefined();
  expect(api.getVisibleRows()).toEqual([{ id: 4 }, { id: 3 }]);
});

it('applies add, update and remove transactions to a client source', () => {
  const api = make();
  api.setDataSource(new ClientDataSource([{ id: 1 }, { id: 2 }]));
  api.applyTransaction({ add: [{ id: 3 }], remove: ['1'] });
  expect(api.getVisibleRows()).toEqual([{ id: 2 }, { id: 3 }]);
  const updated = { id: 2 };
  api.applyTransaction({ update: [updated] });
  expect(api.getRowById('2')?.data).toBe(updated);
  expect(() => api.applyTransaction({ add: [{ id: 3 }] })).toThrow();
  expect(api.getRowCount()).toBe(2);
  api.setDataSource(mockServer().source);
  expect(() => api.applyTransaction({ add: [] })).toThrow(GridConfigError);
});

it('requires a data source for refresh', () => {
  expect(() => make().refreshData()).toThrow(GridConfigError);
});
