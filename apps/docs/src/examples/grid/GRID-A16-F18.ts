import type { Example } from '../../lib/examples.js';
import { groupBuckets } from '@warlockcode/warui-core';
import { mountGroupingDemo } from './_demo/grouping-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  groupBuckets,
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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Sales';
warGrid.rowData = createSales();
warGrid.columns = salesColumns;
warGrid.grouping = {
  defaultExpanded: 1,
  groupBy: [
    {
      columnId: 'date',
      id: 'year',
      header: 'Year',
      groupKeyGetter: groupBuckets.dateYear(
        (row: { date: string }) => row.date,
      ),
    },
    {
      columnId: 'date',
      id: 'quarter',
      header: 'Quarter',
      groupKeyGetter: groupBuckets.dateQuarter(
        (row: { date: string }) => row.date,
      ),
    },
    {
      columnId: 'revenue',
      id: 'band',
      header: 'Band',
      groupKeyGetter: groupBuckets.numericRange(
        (row: { revenue: number }) => row.revenue,
        [0, 200, 500],
      ),
      groupKeyFormatter: (key) => \`from \${String(key)}\`,
    },
  ],
};
target.append(warGrid);
`;

export default {
  featureId: 'GRID-A16-F18',
  title: 'Derived group keys: value getters, date buckets and ranges',
  description:
    'Rows can be grouped by a computed key instead of a raw value, for example by year, quarter or month of a date, or by numeric bands. A key formatter controls the label shown for each group.',
  expectedBehavior:
    'Rows are grouped by the year of their date and then by revenue band; both bands sort by their value, not their label.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columns[].groupKeyGetter',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'columns[].groupKeyFormatter',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'built-in bucketers: dateYear, dateQuarter, dateMonth, numericRange(bands)',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    mountGroupingDemo(target, {
      grouping: {
        groupBy: [
          {
            columnId: 'date',
            id: 'year',
            header: 'Year',
            groupKeyGetter: groupBuckets.dateYear(
              (row: { date: string }) => row.date,
            ),
          },
          {
            columnId: 'date',
            id: 'quarter',
            header: 'Quarter',
            groupKeyGetter: groupBuckets.dateQuarter(
              (row: { date: string }) => row.date,
            ),
          },
          {
            columnId: 'revenue',
            id: 'band',
            header: 'Band',
            groupKeyGetter: groupBuckets.numericRange(
              (row: { revenue: number }) => row.revenue,
              [0, 200, 500],
            ),
            groupKeyFormatter: (key) => `from ${String(key)}`,
          },
        ],
      },
    });
  },
} satisfies Example;
