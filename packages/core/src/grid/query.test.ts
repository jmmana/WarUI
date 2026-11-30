import { expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import { QueryEngine, type QueryDescriptor } from './query.js';

type Row = { id: string; name: string; price: number; kind: string };
const rows: Row[] = [
  { id: 'a', name: 'Pencil', price: 3, kind: 'x' },
  { id: 'b', name: 'Pen', price: 5, kind: 'y' },
  { id: 'c', name: 'Notebook', price: 5, kind: 'x' },
  { id: 'd', name: 'Marker', price: 2, kind: 'y' },
  { id: 'e', name: 'Eraser', price: 1, kind: 'x' },
];
const make = () =>
  createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [
      { id: 'name', field: 'name' },
      { id: 'price', field: 'price' },
      { id: 'kind', field: 'kind' },
    ],
    getRowId: (row) => row.id,
  });
const engine = new QueryEngine<Row>((row, id) => row[id as keyof Row]);

it('round-trips the descriptor through JSON without loss', () => {
  const api = make();
  const query: QueryDescriptor = {
    version: 1,
    sort: [
      { columnId: 'price', direction: 'desc' },
      { columnId: 'name', direction: 'asc' },
    ],
    filter: { columnId: 'name', text: 'pen' },
    groupBy: 'kind',
    page: { index: 0, size: 5 },
  };
  api.setQuery(query);
  const stored = JSON.parse(JSON.stringify(api.getQuery())) as QueryDescriptor;
  expect(stored).toEqual(query);
  const listener = vi.fn();
  api.on('query:changed', listener);
  api.setQuery(stored);
  expect(listener).not.toHaveBeenCalled();
  expect(make().getQuery()).toEqual({ version: 1, sort: [] });
});

it('validates against columns, duplicates and the version', () => {
  const api = make();
  const base: QueryDescriptor = { version: 1, sort: [] };
  expect(() =>
    api.setQuery({
      ...base,
      sort: [{ columnId: 'nope', direction: 'asc' }],
    }),
  ).toThrow('query.sort[0].columnId: unknown column "nope"');
  expect(() =>
    api.setQuery({ ...base, filter: { columnId: 'gone', text: 'x' } }),
  ).toThrow(GridConfigError);
  expect(() =>
    api.setQuery({
      ...base,
      sort: [
        { columnId: 'price', direction: 'asc' },
        { columnId: 'price', direction: 'desc' },
      ],
    }),
  ).toThrow('duplicate sort column');
  expect(() =>
    api.setQuery({ ...base, version: 2 } as unknown as QueryDescriptor),
  ).toThrow('query.version');
  expect(() => api.setQuery({ ...base, page: { index: 0, size: 0 } })).toThrow(
    'query.page.size',
  );
  expect(api.getQuery()).toEqual(base);
});

it('produces identical row ids for client and engine evaluation', () => {
  const queries: QueryDescriptor[] = [
    { version: 1, sort: [{ columnId: 'price', direction: 'desc' }] },
    {
      version: 1,
      sort: [
        { columnId: 'price', direction: 'asc' },
        { columnId: 'name', direction: 'desc' },
      ],
      filter: { columnId: 'name', text: 'PEN' },
    },
    {
      version: 1,
      sort: [{ columnId: 'name', direction: 'asc' }],
      groupBy: 'kind',
      page: { index: 1, size: 2 },
    },
  ];
  for (const query of queries) {
    const api = make();
    api.setQuery(query);
    const result = engine.evaluate(rows, query);
    expect(result.rows.map((row) => row.id)).toEqual(
      api.getVisibleRows().map((row) => row.id),
    );
    expect(result.total).toBe(api.getRowCount());
  }
});

it('merges patches shallowly and emits one event per change', () => {
  const api = make();
  const listener = vi.fn();
  api.on('query:changed', listener);
  api.setQuery({
    version: 1,
    sort: [{ columnId: 'price', direction: 'asc' }],
    filter: { columnId: 'name', text: 'pen' },
  });
  api.patchQuery({ page: { index: 0, size: 1 } });
  expect(api.getQuery()).toEqual({
    version: 1,
    sort: [{ columnId: 'price', direction: 'asc' }],
    filter: { columnId: 'name', text: 'pen' },
    page: { index: 0, size: 1 },
  });
  api.patchQuery({ sort: [{ columnId: 'name', direction: 'desc' }] });
  expect(api.getQuery().filter).toEqual({ columnId: 'name', text: 'pen' });
  api.patchQuery({ filter: null, page: null, sort: null });
  expect(api.getQuery()).toEqual({ version: 1, sort: [] });
  expect(listener).toHaveBeenCalledTimes(4);
  expect(() => api.patchQuery({ version: 3 })).toThrow('query.version');
  expect(() => api.patchQuery({ groupBy: 'nope' })).toThrow(GridConfigError);
});
