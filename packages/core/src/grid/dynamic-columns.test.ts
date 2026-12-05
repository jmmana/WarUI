import { expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import { createDynamicColumns, deriveColIds } from './dynamic-columns.js';

const defs = (...ids: string[]) => ids.map((field) => ({ field }));

it('derives colId from colId, then field, and suffixes duplicates', () => {
  expect(
    deriveColIds([
      { field: 'a' },
      { field: 'a' },
      { colId: 'a_2', field: 'a' },
      {},
    ]),
  ).toEqual(['a', 'a_3', 'a_2', 'col']);
  expect(deriveColIds([{ colId: 'x' }, { field: 'x' }])).toEqual(['x', 'x_2']);
});

it('new defs render without re-binding row data', () => {
  const rows = [{ id: 1 }];
  const api = createGrid<{ id: number }>({
    batching: 'sync',
    rows,
    columns: [{ id: 'id', field: 'id' }],
    getRowId: (r) => r.id,
  });
  const before = api.getState().rows;
  const cols = createDynamicColumns({ columnDefs: defs('id') });
  cols.setColumnDefs(defs('id', 'extra'));
  expect(api.getState().rows).toBe(before);
  expect(cols.getColumnIds()).toEqual(['id', 'extra']);
});

it('keeps width, sort, pin and filter for matching colIds', () => {
  const cols = createDynamicColumns({ columnDefs: defs('a', 'b') });
  cols.setColumnWidth('a', 300);
  cols.setSort('b', 'desc');
  cols.setFilter('a', 'x');
  cols.setColumnDefs(defs('a', 'b', 'c'));
  const state = Object.fromEntries(
    cols.getColumnState().map((s) => [s.colId, s]),
  );
  expect(state.a).toMatchObject({ width: 300, filter: 'x' });
  expect(state.b!.sort).toBe('desc');
  expect(state.c).toMatchObject({ width: 120, sort: null });
});

it('removed columns release their state and filters, and re-adding starts fresh', () => {
  const cols = createDynamicColumns({ columnDefs: defs('a', 'b') });
  cols.setColumnWidth('b', 500);
  cols.setFilter('b', 'q');
  cols.setColumnDefs(defs('a'));
  expect(cols.getColumnState().map((s) => s.colId)).toEqual(['a']);
  cols.setColumnDefs(defs('a', 'b'));
  expect(cols.getColumnState()[1]).toMatchObject({ width: 120, filter: null });
});

it('onColumnsChanged reports added and removed ids', () => {
  const onColumnsChanged = vi.fn();
  const cols = createDynamicColumns({
    columnDefs: defs('a', 'b'),
    onColumnsChanged,
  });
  cols.setColumnDefs(defs('b', 'c'));
  expect(onColumnsChanged).toHaveBeenCalledWith({
    added: ['c'],
    removed: ['a'],
    renamed: [],
  });
});

it('a headerName change alone updates the label without a state reset', () => {
  const cols = createDynamicColumns({
    columnDefs: [{ colId: 'a', headerName: 'Old' }],
  });
  cols.setColumnWidth('a', 250);
  const event = cols.setColumnDefs([{ colId: 'a', headerName: 'New' }]);
  expect(cols.getHeaderName('a')).toBe('New');
  expect(cols.getColumnState()[0]!.width).toBe(250);
  expect(event).toEqual({ added: [], removed: [], renamed: ['a'] });
});

it('removing the sorted column clears the sort', () => {
  const cols = createDynamicColumns({ columnDefs: defs('a', 'b') });
  cols.setSort('a', 'asc');
  cols.setColumnDefs(defs('b'));
  expect(cols.getColumnState().every((s) => s.sort === null)).toBe(true);
});

it('replacing the defs with an empty array leaves no columns', () => {
  const cols = createDynamicColumns({ columnDefs: defs('a') });
  cols.setFocusedColumn('a');
  const event = cols.setColumnDefs([]);
  expect(event.removed).toEqual(['a']);
  expect(cols.getColumnCount()).toBe(0);
  expect(cols.getFocusedColumn()).toBeUndefined();
});

it('maintainColumnOrder keeps the dragged order', () => {
  const keep = createDynamicColumns({
    columnDefs: defs('a', 'b', 'c'),
    maintainColumnOrder: true,
  });
  keep.moveColumn('c', 0);
  keep.setColumnDefs(defs('a', 'b', 'c', 'd'));
  expect(keep.getColumnIds()).toEqual(['c', 'a', 'b', 'd']);
  const reset = createDynamicColumns({ columnDefs: defs('a', 'b', 'c') });
  reset.moveColumn('c', 0);
  reset.setColumnDefs(defs('a', 'b', 'c', 'd'));
  expect(reset.getColumnIds()).toEqual(['a', 'b', 'c', 'd']);
});

it('moves focus to the adjacent column and announces the removal', () => {
  const announce = vi.fn();
  const cols = createDynamicColumns({
    columnDefs: [
      { colId: 'a', headerName: 'Alpha' },
      { colId: 'b', headerName: 'Beta' },
      { colId: 'c', headerName: 'Gamma' },
    ],
    announce,
  });
  cols.setFocusedColumn('b');
  cols.setColumnDefs([{ colId: 'a' }, { colId: 'c' }]);
  expect(cols.getFocusedColumn()).toBe('c');
  expect(announce).toHaveBeenCalledWith('Column Beta removed');
  cols.setFocusedColumn('c');
  cols.setColumnDefs([{ colId: 'a' }]);
  expect(cols.getFocusedColumn()).toBe('a');
});

it('aria-colcount follows the definitions and reset restores defaults', () => {
  const cols = createDynamicColumns({
    columnDefs: [{ field: 'a', width: 90 }],
  });
  cols.setColumnWidth('a', 400);
  cols.setColumnDefs([{ field: 'a', width: 90 }, { field: 'b' }]);
  expect(cols.getColumnCount()).toBe(2);
  cols.resetColumnState();
  expect(cols.getColumnState()[0]!.width).toBe(90);
});

it('two columns with the same field and no colId stay independent', () => {
  const cols = createDynamicColumns({ columnDefs: defs('x', 'x') });
  cols.setColumnWidth('x_2', 333);
  expect(cols.getColumnState().map((s) => s.width)).toEqual([120, 333]);
});
