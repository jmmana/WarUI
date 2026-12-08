import {
  createGrid,
  createPagination,
  mountGridPager,
  type ColumnDef,
  type PaginationOptions,
} from '@warlockcode/warui-core';
import { mountGridDemo, type GridDemoOptions } from './index.js';

export interface PageRow {
  readonly id: number;
  readonly subject: string;
  readonly owner: string;
  readonly amount: number;
}

export const pageRows: readonly PageRow[] = Array.from(
  { length: 500 },
  (_, i) => ({
    id: i + 1,
    subject: `Ticket ${i + 1}`,
    owner: ['Ana', 'Ben', 'Cleo', 'Dev'][(i * 7) % 4] ?? 'Ana',
    amount: (i * 7919) % 900,
  }),
);

export const pageColumns: readonly ColumnDef<PageRow>[] = [
  { id: 'id', header: 'Id', field: 'id', width: 80 },
  { id: 'subject', header: 'Subject', field: 'subject', width: 220 },
  { id: 'owner', header: 'Owner', field: 'owner', width: 120 },
  { id: 'amount', header: 'Amount', field: 'amount', width: 120 },
];

/** A real grid; with `paging` it also gets the shared pager under the toolbar. */
export function mountPageDemo(
  target: HTMLElement,
  config: {
    readonly rows?: readonly PageRow[];
    readonly columns?: readonly ColumnDef<PageRow>[];
    readonly paging?: PaginationOptions;
    readonly view?: Partial<GridDemoOptions<PageRow>>;
  } = {},
) {
  const grid = createGrid<PageRow>({
    batching: 'sync',
    rows: config.rows ?? pageRows,
    columns: config.columns ?? pageColumns,
    getRowId: (row) => row.id,
    defaultColDef: { sortable: true },
  });
  const pager = createPagination(grid, {
    pagination: Boolean(config.paging),
    ...config.paging,
  });
  const demo = mountGridDemo(target, { grid, editable: [], ...config.view });
  let update = () => demo.refresh();
  if (config.paging) {
    const view = mountGridPager(demo.panel, pager);
    update = () => {
      view.refresh();
      demo.refresh();
    };
    grid.subscribe((s) => s.version, update);
  }
  return { grid, pager, demo, update };
}
