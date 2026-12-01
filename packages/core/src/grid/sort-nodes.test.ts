import { expect, it } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import { QueryEngine } from './query.js';
import type { WarQueryAst } from './query-ast.js';

type Row = { id: number; name: string; amount: number | null };
const rows: Row[] = [
  { id: 1, name: 'b', amount: 5 },
  { id: 2, name: 'a', amount: null },
  { id: 3, name: 'c', amount: 9 },
  { id: 4, name: 'a', amount: null },
];
const make = (
  extra: {
    maxSortKeys?: number;
    defaultNullsOrder?: 'first' | 'last' | 'backend-default';
  } = {},
) =>
  createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [
      { id: 'id', field: 'id' },
      { id: 'name', field: 'name' },
      { id: 'amount', field: 'amount' },
    ],
    getRowId: (row) => row.id,
    ...extra,
  });
const ids = (api: ReturnType<typeof make>) =>
  api.getVisibleRows().map((row) => row.id);
const empty = {
  v: 1,
  filter: null,
  page: { mode: 'offset', offset: 0, limit: 25 },
} as const;

it('keeps the nulls property explicit in the AST', () => {
  const api = make();
  api.setSort([
    { columnId: 'amount', direction: 'desc' },
    { columnId: 'name', direction: 'asc', nulls: 'first' },
  ]);
  expect(api.getQueryAst().sort).toEqual([
    { columnId: 'amount', direction: 'desc', nulls: 'first' },
    { columnId: 'name', direction: 'asc', nulls: 'first' },
  ]);
  const json = JSON.parse(JSON.stringify(api.getQueryAst())) as WarQueryAst;
  expect(json.sort.every((node) => 'nulls' in node)).toBe(true);
  api.setSort([{ columnId: 'amount', direction: 'asc' }]);
  expect(api.getQueryAst().sort[0]?.nulls).toBe('last');
  expect(
    make({ defaultNullsOrder: 'first' }).getQueryAst().sort.concat(),
  ).toEqual([]);
  const first = make({ defaultNullsOrder: 'first' });
  first.setSort([{ columnId: 'amount', direction: 'asc' }]);
  expect(first.getQueryAst().sort[0]?.nulls).toBe('first');
});

it('places nulls the same way regardless of direction', () => {
  const api = make();
  api.setSort([{ columnId: 'amount', direction: 'desc', nulls: 'last' }]);
  expect(ids(api)).toEqual([3, 1, 2, 4]);
  api.setSort([{ columnId: 'amount', direction: 'asc', nulls: 'first' }]);
  expect(ids(api)).toEqual([2, 4, 1, 3]);
  api.setSort([{ columnId: 'amount', direction: 'asc', nulls: 'last' }]);
  expect(ids(api)).toEqual([1, 3, 2, 4]);
});

it('uses backend-default and defaultNullsOrder when a node has no nulls', () => {
  const api = make();
  api.setSort([{ columnId: 'amount', direction: 'asc' }]);
  expect(ids(api)).toEqual([1, 3, 2, 4]);
  api.setSort([{ columnId: 'amount', direction: 'desc' }]);
  expect(ids(api)).toEqual([2, 4, 3, 1]);
  const last = make({ defaultNullsOrder: 'last' });
  last.setSort([{ columnId: 'amount', direction: 'desc' }]);
  expect(ids(last)).toEqual([3, 1, 2, 4]);
});

it('preserves priority order across multiple keys', () => {
  const api = make();
  api.setSort([
    { columnId: 'name', direction: 'asc', nulls: 'last' },
    { columnId: 'amount', direction: 'desc', nulls: 'last' },
  ]);
  expect(api.getQueryAst().sort.map((node) => node.columnId)).toEqual([
    'name',
    'amount',
  ]);
  expect(ids(api)).toEqual([2, 4, 1, 3]);
});

it('rejects too many keys and duplicates in setQueryAst', () => {
  const api = make({ maxSortKeys: 2 });
  const node = (columnId: string) =>
    ({ columnId, direction: 'asc', nulls: 'last' }) as const;
  expect(() =>
    api.setQueryAst({
      ...empty,
      sort: [node('id'), node('name'), node('amount')],
    }),
  ).toThrow('at most 2');
  expect(() =>
    api.setQueryAst({
      ...empty,
      sort: [node('amount'), { ...node('amount'), direction: 'desc' }],
    }),
  ).toThrow('duplicate');
  expect(api.getQueryAst().sort).toEqual([]);
  api.setQueryAst({ ...empty, sort: [node('id'), node('name')] });
  expect(api.getQueryAst().sort).toHaveLength(2);
  expect(() => api.setSort([node('id'), node('name'), node('amount')])).toThrow(
    GridConfigError,
  );
});

it('validates options and nulls values', () => {
  expect(() => make({ maxSortKeys: 0 })).toThrow(GridConfigError);
  expect(() =>
    make({ defaultNullsOrder: 'middle' as unknown as 'first' }),
  ).toThrow(GridConfigError);
  const api = make();
  expect(() =>
    api.setSort([
      { columnId: 'amount', direction: 'asc', nulls: 'middle' as never },
    ]),
  ).toThrow(GridConfigError);
  expect(() =>
    api.setQueryAst({
      ...empty,
      sort: [{ columnId: 'amount', direction: 'asc', nulls: 'x' as never }],
    }),
  ).toThrow('nulls');
});

it('emits sortChange with explicit nulls once per change', () => {
  const api = make();
  const events: WarQueryAst['sort'][] = [];
  api.on('sortChange', (event) => events.push(event.sort));
  api.setSort([{ columnId: 'amount', direction: 'desc' }]);
  api.setSort([{ columnId: 'amount', direction: 'desc' }]);
  expect(events).toEqual([
    [{ columnId: 'amount', direction: 'desc', nulls: 'first' }],
  ]);
});

it('handles fields that contain only nulls and server evaluation', () => {
  const api = createGrid<Row>({
    batching: 'sync',
    rows: [
      { id: 1, name: 'a', amount: null },
      { id: 2, name: 'b', amount: null },
    ],
    columns: [{ id: 'amount', field: 'amount' }],
    getRowId: (row) => row.id,
  });
  api.setSort([{ columnId: 'amount', direction: 'desc', nulls: 'last' }]);
  expect(api.getVisibleRows().map((row) => row.id)).toEqual([1, 2]);
  const engine = new QueryEngine<Row>((row, id) => row[id as keyof Row]);
  const result = engine.evaluate(rows, {
    version: 1,
    sort: [{ columnId: 'amount', direction: 'desc', nulls: 'last' }],
  });
  expect(result.rows.map((row) => row.id)).toEqual([3, 1, 2, 4]);
});
