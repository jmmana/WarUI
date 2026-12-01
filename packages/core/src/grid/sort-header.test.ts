import { expect, it } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';

type Row = { id: number; name: string; salary: number };
const rows: Row[] = [
  { id: 1, name: 'b', salary: 30 },
  { id: 2, name: 'a', salary: 10 },
  { id: 3, name: 'c', salary: 20 },
];
const make = (data: Row[] = rows, locked = false) =>
  createGrid<Row>({
    batching: 'sync',
    rows: data,
    defaultColDef: { sortable: true },
    columns: [
      { id: 'name', field: 'name' },
      { id: 'salary', field: 'salary' },
      { id: 'id', field: 'id', sortable: locked ? true : false },
    ],
    getRowId: (row) => row.id,
  });
const ids = (api: ReturnType<typeof make>) =>
  api.getVisibleRows().map((row) => row.id);

it('sorts ascending on the first click and descending on the second', () => {
  const api = make();
  expect(api.getSortModel()).toEqual([]);
  expect(api.toggleSort('salary')).toBe(true);
  expect(api.getSortModel()).toEqual([
    { columnId: 'salary', direction: 'asc' },
  ]);
  expect(ids(api)).toEqual([2, 3, 1]);
  expect(api.getAriaSort('salary')).toBe('ascending');
  api.toggleSort('salary');
  expect(api.getSortModel()).toEqual([
    { columnId: 'salary', direction: 'desc' },
  ]);
  expect(ids(api)).toEqual([1, 3, 2]);
  expect(api.getAriaSort('salary')).toBe('descending');
});

it('replaces the sort when another column is clicked', () => {
  const api = make();
  api.toggleSort('salary');
  api.toggleSort('name');
  expect(api.getSortModel()).toEqual([{ columnId: 'name', direction: 'asc' }]);
  expect(api.getAriaSort('salary')).toBe('none');
  expect(api.getAriaSort('name')).toBe('ascending');
});

it('ignores clicks on a non-sortable column', () => {
  const api = make();
  expect(api.isSortable('id')).toBe(false);
  expect(api.toggleSort('id')).toBe(false);
  expect(api.getSortModel()).toEqual([]);
  expect(make(rows, true).isSortable('id')).toBe(true);
});

it('is not sortable by default without defaultColDef', () => {
  const api = createGrid<Row>({
    rows,
    columns: [{ id: 'name', field: 'name' }],
  });
  expect(api.isSortable('name')).toBe(false);
});

it('handles an empty dataset and a single row', () => {
  const empty = make([]);
  expect(() => empty.toggleSort('name')).not.toThrow();
  expect(empty.getSortModel()).toEqual([
    { columnId: 'name', direction: 'asc' },
  ]);
  const one = make([rows[0] as Row]);
  one.toggleSort('name');
  expect(ids(one)).toEqual([1]);
});

it('emits sortChanged once per click and rejects unknown columns', () => {
  const api = make();
  let count = 0;
  api.on('sortChanged', () => count++);
  api.toggleSort('name');
  api.toggleSort('name');
  expect(count).toBe(2);
  expect(() => api.toggleSort('nope')).toThrow(GridConfigError);
  expect(() => api.getAriaSort('nope')).toThrow(GridConfigError);
});

it('validates sortable options', () => {
  expect(() =>
    createGrid<Row>({
      rows,
      columns: [{ id: 'name', sortable: 'yes' as unknown as boolean }],
    }),
  ).toThrow(GridConfigError);
  expect(() =>
    createGrid<Row>({
      rows,
      columns: [{ id: 'name' }],
      defaultColDef: { sortable: 1 as unknown as boolean },
    }),
  ).toThrow(GridConfigError);
});
