import type { Example } from '../../lib/examples.js';
import { createRowGrouping } from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';
import { createSales, salesColumns } from './_demo/grouping-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createRowGrouping,
  defineWarGrid,
  type GroupingColumn,
  type WarGridColumn,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const createSales = (count = 240) =>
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
const salesColumns: (GroupingColumn<any> & WarGridColumn<any>)[] = [
  { id: 'region', header: 'Region' },
  { id: 'rep', header: 'Rep' },
  { id: 'product', header: 'Product' },
  { id: 'date', header: 'Date' },
  { id: 'units', header: 'Units', aggregate: 'sum' },
  { id: 'revenue', header: 'Revenue', aggregate: 'sum' },
];
const rows = createSales();
const total = createRowGrouping({
  rows,
  getRowId: (r) => String(r.id),
  columns: salesColumns,
});
const average = createRowGrouping({
  rows,
  getRowId: (r) => String(r.id),
  columns: salesColumns.map((c) =>
    c.aggregate ? { ...c, aggregate: 'avg' } : c,
  ),
});
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Sales';
warGrid.rowData = rows;
warGrid.columns = salesColumns.map((c) => ({
  id: c.id,
  field: c.id as 'region',
  header: c.header ?? c.id,
  width: 190,
}));
warGrid.selectionMode = 'multiple';
warGrid.viewOptions = {
  pinnedBottomRows: () => [{ id: -1 } as never, { id: -2 } as never],
  pinnedText(row, columnId) {
    const isTotal = row.id === -1;
    if (columnId === 'region') return isTotal ? 'Total' : 'Average';
    const kit = isTotal ? total : average;
    const value = kit.getGrandTotal()[columnId];
    return value === undefined
      ? ''
      : kit.formatAggregate(columnId, value, {
          level: 0,
          path: [],
          count: rows.length,
        });
  },
};
target.append(warGrid);
`;

export default {
  featureId: 'GRID-A16-F13',
  title: 'Pinned total rows',
  description:
    'Grand totals or custom summary rows can be pinned to the top or bottom of the viewport, so they stay visible while the body scrolls. Several pinned rows, such as Total and Average, can be stacked.',
  expectedBehavior:
    'A Total row and an Average row stay pinned at the bottom while the body scrolls in both directions.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'options.pinnedRows.top',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.pinnedRows.bottom',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'pinnedRow.type (grandTotal | custom)',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'pinnedRow.aggregates',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = createSales();
    const total = createRowGrouping({
      rows,
      getRowId: (r) => String(r.id),
      columns: salesColumns,
    });
    const average = createRowGrouping({
      rows,
      getRowId: (r) => String(r.id),
      columns: salesColumns.map((c) =>
        c.aggregate ? { ...c, aggregate: 'avg' } : c,
      ),
    });
    mountGridDemo(target, {
      label: 'Sales',
      data: rows,
      columns: salesColumns.map((c) => ({
        id: c.id,
        field: c.id as 'region',
        header: c.header ?? c.id,
        width: 190,
      })),
      pinnedBottomRows: () => [{ id: -1 } as never, { id: -2 } as never],
      pinnedText(row, columnId) {
        const isTotal = row.id === -1;
        if (columnId === 'region') return isTotal ? 'Total' : 'Average';
        const kit = isTotal ? total : average;
        const value = kit.getGrandTotal()[columnId];
        return value === undefined
          ? ''
          : kit.formatAggregate(columnId, value, {
              level: 0,
              path: [],
              count: rows.length,
            });
      },
    });
  },
} satisfies Example;
