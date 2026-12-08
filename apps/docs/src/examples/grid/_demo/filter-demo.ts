import {
  createFilterStore,
  type ColumnDef,
  type FilterStoreOptions,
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

/** A real grid showing `filters.apply(rows)`, with the matching count above it. */
export function mountFilterDemo(
  target: HTMLElement,
  options: FilterStoreOptions<FilterRow> = {},
  view: Partial<GridDemoOptions<FilterRow>> = {},
  rows: readonly FilterRow[] = filterRows,
) {
  let redraw = () => {};
  const filters = createFilterStore<FilterRow>({
    ...options,
    onChange: (state) => {
      redraw();
      options.onChange?.(state);
    },
  });
  const page = mountPageDemo(target, {
    rows: rows as never,
    columns: filterColumns as never,
    view: {
      getRows: () => filters.apply(rows) as never,
      ...(view as object),
    },
  });
  const demo = page.demo;
  const count = demo.stat('Matching', String(rows.length));
  redraw = () => {
    demo.refresh();
    count.set(String(filters.apply(rows).length));
  };
  return { filters, demo, redraw: () => redraw() };
}
