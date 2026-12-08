import type {
  ColumnDef,
  FilterStore,
  FilterStoreOptions,
} from '@warlockcode/warui-core';
import { mountPageDemo } from './page-demo.js';
import type { GridDemoOptions } from './index.js';

export interface FilterRow {
  readonly id: number;
  readonly product: string | null;
  readonly category: string;
  readonly price: number;
  readonly shipped: string;
}

const products = [
  'Monitor',
  'Keyboard',
  'Café grinder',
  'Cable',
  'Écran',
  'Chair',
  'Desk lamp',
  '',
  null,
];

export const filterRows: readonly FilterRow[] = Array.from(
  { length: 300 },
  (_, i) => ({
    id: i + 1,
    product: products[(i * 5) % products.length] ?? null,
    category: ['Office', 'Hardware', 'Kitchen'][i % 3] ?? 'Office',
    price: (i * 7919) % 500,
    shipped: new Date(
      Date.UTC(2024, i % 12, (i % 27) + 1, (i * 7) % 24),
    ).toISOString(),
  }),
);

export const filterColumns: readonly ColumnDef<FilterRow>[] = [
  { id: 'id', header: 'Id', field: 'id', width: 70 },
  { id: 'product', header: 'Product', field: 'product', width: 180 },
  { id: 'category', header: 'Category', field: 'category', width: 130 },
  { id: 'price', header: 'Price', field: 'price', width: 110 },
  { id: 'shipped', header: 'Shipped (UTC)', field: 'shipped', width: 220 },
];

/** `<war-grid>` with its `filters` property: the element owns the store and filters its rows. */
export function mountFilterDemo(
  target: HTMLElement,
  options: FilterStoreOptions<FilterRow> = {},
  view: Partial<GridDemoOptions<FilterRow>> = {},
  rows: readonly FilterRow[] = filterRows,
) {
  let redraw = () => {};
  const page = mountPageDemo(target, {
    rows: rows as never,
    columns: filterColumns as never,
    view: view as never,
    props: {
      filters: {
        ...options,
        onChange: (
          state: Parameters<NonNullable<typeof options.onChange>>[0],
        ) => {
          redraw();
          options.onChange?.(state);
        },
      },
    },
  });
  const demo = page.demo;
  const element = demo.view.element.closest('war-grid') as unknown as {
    filterApi: FilterStore<FilterRow>;
  };
  const filters = element.filterApi;
  const count = demo.stat('Matching', String(rows.length));
  redraw = () => {
    demo.refresh();
    count.set(String(filters.apply(rows).length));
  };
  return { filters, demo, redraw: () => redraw() };
}
