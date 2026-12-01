import { expect, it } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import type { GridEventMap } from './events.js';
import { astVersion, type WarQueryAst } from './query-ast.js';

type Row = { id: number; name: string; price: number };
const rows: Row[] = Array.from({ length: 60 }, (_, i) => ({
  id: i,
  name: i % 2 ? `Pen ${i}` : `Pencil ${i}`,
  price: 100 - i,
}));
const make = () =>
  createGrid<Row>({
    batching: 'sync',
    rows,
    columns: [
      { id: 'name', field: 'name' },
      { id: 'price', field: 'price' },
    ],
    getRowId: (row) => row.id,
  });
const empty: WarQueryAst = {
  v: 1,
  sort: [],
  filter: null,
  page: { mode: 'offset', offset: 0, limit: 25 },
};

it('starts with the empty AST and a numeric version', () => {
  const ast = make().getQueryAst();
  expect(ast).toEqual(empty);
  expect(typeof ast.v).toBe('number');
  expect(astVersion).toBe(1);
  expect(JSON.parse(JSON.stringify(ast))).toEqual(ast);
});

it('emits exactly one queryChange per sort, filter or page action', () => {
  const api = make();
  const events: GridEventMap['queryChange'][] = [];
  api.on('queryChange', (event) => events.push(event));
  api.setSort([{ columnId: 'price', direction: 'asc' }]);
  expect(events).toHaveLength(1);
  api.setPipeline({ filterText: { columnId: 'name', text: 'pen' } });
  expect(events).toHaveLength(2);
  api.patchQuery({ page: { index: 1, size: 10 } });
  expect(events).toHaveLength(3);
  expect(events[2]?.ast.page.offset).toBe(10);
  expect(events.at(-1)?.ast).toEqual(api.getQueryAst());
  api.setSort([{ columnId: 'price', direction: 'asc' }]);
  expect(events).toHaveLength(3);
});

it('keeps rapid changes ordered without dropped states', () => {
  const api = make();
  const seen: string[] = [];
  api.on('queryChange', ({ ast }) => seen.push(ast.sort[0]?.direction ?? '-'));
  api.setSort([{ columnId: 'price', direction: 'asc' }]);
  api.setSort([{ columnId: 'price', direction: 'desc' }]);
  api.setSort([]);
  expect(seen).toEqual(['asc', 'desc', '-']);
});

it('returns a deep-frozen copy that cannot affect grid state', () => {
  const api = make();
  api.setSort([{ columnId: 'price', direction: 'asc' }]);
  const ast = api.getQueryAst();
  expect(Object.isFrozen(ast)).toBe(true);
  expect(Object.isFrozen(ast.sort[0])).toBe(true);
  expect(() => (ast.sort as unknown[]).push(1)).toThrow(TypeError);
  expect(() => {
    (ast.page as { limit: number }).limit = 1;
  }).toThrow(TypeError);
  expect(api.getQueryAst()).toEqual(ast);
  expect(api.getQueryAst()).not.toBe(ast);
});

it('applies setQueryAst to the grid and round-trips', () => {
  const api = make();
  const ast: WarQueryAst = {
    v: 1,
    sort: [{ columnId: 'price', direction: 'asc', nulls: 'last' }],
    filter: { columnId: 'name', text: 'pen' },
    page: { mode: 'offset', offset: 10, limit: 10 },
  };
  api.setQueryAst(ast);
  expect(api.getQueryAst()).toEqual(ast);
  expect(api.getState().query.sort).toEqual(ast.sort);
  expect(api.getVisibleRows()).toHaveLength(10);
  api.setQueryAst(empty);
  expect(api.getQueryAst()).toEqual(empty);
  expect(api.getState().query.sort).toEqual([]);
});

it('rejects invalid ASTs without changing state', () => {
  const api = make();
  const before = api.getState();
  expect(() => api.setQueryAst({ ...empty, v: 2 } as never)).toThrow('ast.v');
  expect(() =>
    api.setQueryAst({
      ...empty,
      page: { mode: 'offset', offset: 3, limit: 2 },
    }),
  ).toThrow(GridConfigError);
  expect(() =>
    api.setQueryAst({
      ...empty,
      sort: [{ columnId: 'nope', direction: 'asc', nulls: 'last' }],
    }),
  ).toThrow('unknown column');
  expect(api.getState()).toBe(before);
});
