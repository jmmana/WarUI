/** A real grid drawing the display rows of `createRowGrouping`. */
import type {
  GroupDisplayRow,
  RowGrouping,
  RowGroupingOptions,
  WarGridGroupingOptions,
} from '@warlockcode/warui-core';
import { mountGridDemo, type GridDemo, type GridDemoOptions } from './index.js';

export interface Sale {
  id: number;
  region: string;
  rep: string;
  product: string;
  date: string;
  units: number;
  price: number;
  revenue: number;
}

export const createSales = (count = 240): Sale[] =>
  Array.from({ length: count }, (_, i) => {
    const units = 1 + ((i * 7) % 23);
    const price = 10 + ((i * 13) % 40);
    return {
      id: i,
      region: ['North', 'South', 'East', 'West'][(i * 5) % 4]!,
      rep: ['Ada', 'Bruno', 'Celia', 'Diego', 'Elena'][(i * 3) % 5]!,
      product: ['Anvil', 'Bolt', 'Crate'][i % 3]!,
      date: new Date(Date.UTC(2025, i % 18, 1 + (i % 27)))
        .toISOString()
        .slice(0, 10),
      units,
      price,
      revenue: units * price,
    };
  });

export const salesColumns: RowGroupingOptions<Sale>['columns'] = [
  { id: 'region', header: 'Region' },
  { id: 'rep', header: 'Rep' },
  { id: 'product', header: 'Product' },
  { id: 'date', header: 'Date' },
  { id: 'units', header: 'Units', aggregate: 'sum' },
  { id: 'revenue', header: 'Revenue', aggregate: 'sum' },
];

export interface GroupingDemoOptions {
  readonly grouping?: Partial<RowGroupingOptions<Sale>>;
  readonly view?: Partial<GridDemoOptions<GroupDisplayRow<Sale>>>;
  /** Draws a group cell; return false for the default toggle. */
  readonly renderGroup?: WarGridGroupingOptions<Sale>['renderGroup'];
  /** Adds a header menu with the group and ungroup actions. */
  readonly columnMenu?: boolean;
  /** Adds a tri-state checkbox to groups and rows. */
  readonly checkboxes?: boolean;
}

export interface GroupingDemo {
  readonly kit: RowGrouping<Sale>;
  readonly demo: GridDemo<GroupDisplayRow<Sale>>;
  readonly rows: Sale[];
}

/** A `<war-grid>` with its `grouping` property: the element owns the kit and draws the groups. */
export function mountGroupingDemo(
  target: HTMLElement,
  options: GroupingDemoOptions = {},
): GroupingDemo {
  const rows = createSales();
  const demo = mountGridDemo<GroupDisplayRow<Sale>>(target, {
    label: 'Sales',
    selection: 'none',
    editable: false,
    hideStatus: true,
    ...options.view,
    props: {
      rowData: rows,
      columns: salesColumns,
      grouping: {
        groupBy: ['region', 'rep'],
        defaultExpanded: 1,
        ...options.grouping,
        ...(options.renderGroup && { renderGroup: options.renderGroup }),
        ...(options.columnMenu && { columnMenu: true }),
        ...(options.checkboxes && { checkboxes: true }),
      } satisfies WarGridGroupingOptions<Sale>,
    },
  });
  const element = demo.view.element.closest('war-grid') as unknown as {
    groupingApi: RowGrouping<Sale>;
  };
  return {
    get kit() {
      return element.groupingApi;
    },
    demo,
    rows,
  };
}
