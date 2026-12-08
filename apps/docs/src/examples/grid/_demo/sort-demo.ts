import {
  createGrid,
  createSortController,
  sortModelToQuery,
  type ColumnDef,
  type SortControllerOptions,
} from '@warlockcode/warui-core';
import { mountGridDemo } from './index.js';
import type { GridViewOptions } from './view.js';

/** A real grid whose row order is decided by `createSortController`. */
export function mountSortDemo<TRow extends { readonly id: number }>(
  target: HTMLElement,
  rows: readonly TRow[],
  columns: readonly ColumnDef<TRow>[],
  options: SortControllerOptions<TRow> = {},
  view: Partial<GridViewOptions<TRow>> = {},
) {
  const grid = createGrid<TRow>({
    batching: 'sync',
    manualSorting: true,
    maxSortKeys: 6,
    defaultColDef: { sortable: true },
    rows,
    columns,
    getRowId: (row) => row.id,
  });
  let stat: { set(text: string): void } | undefined;
  let refresh = () => {};
  const sort = createSortController(grid, {
    ...options,
    onSortChanged: (model) => {
      options.onSortChanged?.(model);
      stat?.set(sortModelToQuery(model) || 'none');
      refresh();
    },
  });
  const demo = mountGridDemo(target, {
    grid,
    getRows: () => sort.rows(),
    ...view,
  });
  stat = demo.stat('Sort', sortModelToQuery(sort.getSortModel()) || 'none');
  refresh = () => demo.refresh();
  grid.onDispose(() => sort.dispose());
  return { grid, sort, demo };
}

export interface SortSample {
  readonly id: number;
  readonly name: string | null;
  readonly file: string;
  readonly amount: number;
  readonly due: Date;
  readonly done: boolean;
  readonly priority: string;
}

const names = ['Åsa', 'Zoe', 'Émile', 'adam', 'Örjan', 'Noah', '', null];

export const sortSamples: readonly SortSample[] = Array.from(
  { length: 120 },
  (_, i) => ({
    id: i + 1,
    name: names[(i * 3) % names.length] ?? null,
    file: `file${(i * 37) % 120}`,
    amount: i % 11 === 5 ? NaN : (i * 7919) % 500,
    due: new Date(2024, (i * 5) % 12, ((i * 11) % 27) + 1),
    done: i % 3 === 0,
    priority: ['High', 'Low', 'Medium'][i % 3] ?? 'Low',
  }),
);

export const sortColumns: readonly ColumnDef<SortSample>[] = [
  { id: 'id', header: 'Id', field: 'id', width: 70 },
  { id: 'name', header: 'Name', field: 'name' },
  { id: 'file', header: 'File', field: 'file' },
  { id: 'amount', header: 'Amount', field: 'amount' },
  {
    id: 'due',
    header: 'Due',
    field: 'due',
    valueFormatter: (value) =>
      (value as Date).toLocaleDateString('en', {
        month: 'short',
        year: 'numeric',
      }),
  },
  { id: 'done', header: 'Done', field: 'done', width: 90 },
  { id: 'priority', header: 'Priority', field: 'priority' },
];
