import { describe, expect, it, vi } from 'vitest';
import { createGrid } from './create-grid.js';
import {
  createRowSorter,
  createSortController,
  initialSortModel,
  queryToSortModel,
  sortGroupedRows,
  sortModelToQuery,
  sortRowsInChunks,
  sortTreeRows,
} from './sort-kit.js';

interface Row {
  id: number;
  name: string | null;
  size: number;
}
const rows: Row[] = [
  { id: 1, name: 'file10', size: 2 },
  { id: 2, name: null, size: 1 },
  { id: 3, name: 'file2', size: 2 },
];
const value = (row: Row, id: string) => row[id as keyof Row];
const ids = (list: readonly Row[]) => list.map((row) => row.id);
const grid = () =>
  createGrid<Row>({
    batching: 'sync',
    manualSorting: true,
    maxSortKeys: 5,
    rows,
    getRowId: (row) => row.id,
    defaultColDef: { sortable: true },
    columns: [
      { id: 'name', field: 'name' },
      { id: 'size', field: 'size' },
    ],
  });
const asc = (columnId: string) => ({ columnId, direction: 'asc' as const });

describe('sort kit', () => {
  it('sorts naturally, places blanks and breaks ties', () => {
    const natural = createRowSorter(value, {
      rules: { name: { naturalSort: true } },
    });
    expect(ids(natural(rows, [asc('name')]))).toEqual([3, 1, 2]);
    const first = createRowSorter(value, { nullsPosition: 'first' });
    expect(ids(first(rows, [asc('name')]))).toEqual([2, 1, 3]);
    const tie = createRowSorter(value, {
      sortTieBreaker: (a: Row, b: Row) => b.id - a.id,
    });
    expect(ids(tie(rows, [asc('size')]))).toEqual([2, 3, 1]);
  });

  it('applies custom comparators, accessors and initial models', () => {
    const sorter = createRowSorter(value, {
      rules: { name: { sortValueGetter: (row: Row) => row.size } },
    });
    expect(ids(sorter(rows, [asc('name')]))).toEqual([2, 1, 3]);
    expect(
      initialSortModel([
        { id: 'a', initialSort: 'asc', initialSortIndex: 1 },
        { id: 'b', initialSort: 'desc', initialSortIndex: 0 },
      ]).map((key) => key.columnId),
    ).toEqual(['b', 'a']);
  });

  it('round-trips queries and reports bad entries', () => {
    const query = sortModelToQuery([asc('name')]);
    expect(queryToSortModel(`${query},x:up,name:desc`, ['name'])).toEqual({
      sort: [asc('name')],
      rejected: ['x:up', 'name:desc'],
    });
  });

  it('controls multi sort, locks, limits and cancellation', () => {
    const api = grid();
    let block = false;
    const controller = createSortController(api, {
      lockedSortModel: [asc('size')],
      maxSortColumns: 2,
      onSortChanging: (event) => block && event.preventDefault(),
    });
    controller.sortColumn('name', true);
    expect(controller.priority('name')).toBe(2);
    controller.clearSort();
    expect(controller.getSortModel()).toEqual([asc('size')]);
    block = true;
    controller.sortColumn('name', true);
    expect(api.getSortModel()).toEqual([asc('size')]);
    expect(ids(controller.rows())).toEqual([2, 1, 3]);
  });

  it('defers re-sorting and asks the server', async () => {
    const api = grid();
    const controller = createSortController(api, { resortOnChange: 'defer' });
    api.setSort([asc('size')]);
    expect(ids(controller.rows())).toEqual([2, 1, 3]);
    api.setRows([{ ...rows[0]!, size: 0 }, rows[1]!, rows[2]!]);
    expect(ids(controller.rows())).toEqual([2, 1, 3]);
    expect(controller.getStaleRows().size).toBe(1);
    controller.refreshSort();
    expect(ids(controller.rows())).toEqual([1, 2, 3]);
    const getRows = vi.fn(() => Promise.resolve([rows[2]!]));
    const remote = createSortController(grid(), {
      sortMode: 'server',
      getRows,
    });
    await remote.whenLoaded();
    expect(ids(remote.rows())).toEqual([3]);
  });

  it('sorts groups, trees and large sets in chunks', async () => {
    const groups = sortGroupedRows(rows, (row) => `s${row.size}`, {
      aggregate: (list) => list.length,
      direction: 'desc',
    });
    expect(groups.map((g) => g.key)).toEqual(['s2', 's1']);
    const tree = sortTreeRows(rows, {
      getId: (row) => row.id,
      getParentId: (row) => (row.id === 3 ? null : 3),
      sortSiblings: (list) => [...list].sort((a, b) => b.id - a.id),
    });
    expect(tree.map((n) => [n.row.id, n.level])).toEqual([
      [3, 0],
      [2, 1],
      [1, 1],
    ]);
    const progress: number[] = [];
    const out = await sortRowsInChunks([5, 3, 1, 4, 2], (a, b) => a - b, {
      chunkSize: 2,
      onSortProgress: (f) => progress.push(f),
    });
    expect(out).toEqual([1, 2, 3, 4, 5]);
    expect(progress.at(-1)).toBe(1);
  });
});
