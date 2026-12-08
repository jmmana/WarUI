import {
  createGrid,
  type ColumnDef,
  type Pagination,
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

/** `<war-grid>` over the ticket rows; with `paging` its `pagination` property draws the pager. */
export function mountPageDemo(
  target: HTMLElement,
  config: {
    readonly rows?: readonly PageRow[];
    readonly columns?: readonly ColumnDef<PageRow>[];
    readonly paging?: PaginationOptions;
    readonly view?: Partial<GridDemoOptions<PageRow>>;
    /** More properties of the element (`filters`, ...). */
    readonly props?: Readonly<Record<string, unknown>>;
  } = {},
) {
  // The example owns the grid: its timers may still call it after the element left.
  const grid = createGrid<PageRow>({
    batching: 'sync',
    rows: config.rows ?? pageRows,
    columns: config.columns ?? pageColumns,
    getRowId: (row) => row.id,
    defaultColDef: { sortable: true },
  });
  const demo = mountGridDemo<PageRow>(target, {
    grid,
    editable: [],
    ...config.view,
    props: {
      ...(config.paging && { pagination: config.paging }),
      ...config.props,
    },
  });
  const element = demo.view.element.closest('war-grid') as unknown as {
    paginationApi: Pagination | undefined;
  };
  return {
    grid,
    get pager() {
      return element.paginationApi as Pagination;
    },
    demo,
    update: () => demo.refresh(),
  };
}
