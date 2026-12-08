import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo } from './_demo/grouping-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Sales';
warGrid.rowData = createSales();
warGrid.columns = salesColumns;
warGrid.grouping = {
  defaultExpanded: 1,
  groupBy: ['region'],
  columns: [
    { id: 'region', header: 'Region' },
    {
      id: 'date',
      header: 'Date',
      aggregate: 'last',
      aggregateLabel: 'last',
    },
    {
      id: 'rep',
      header: 'Rep',
      aggregate: 'first',
      aggregateLabel: 'first',
    },
    {
      id: 'units',
      header: 'Units',
      aggregate: 'first',
      aggregateLabel: 'opening',
    },
    {
      id: 'revenue',
      header: 'Revenue',
      aggregate: 'last',
      aggregateLabel: 'closing',
    },
  ],
};
target.append(warGrid);
warGrid.groupingApi!.setSort([{ columnId: 'date', direction: 'asc' }]);
`;

export default {
  featureId: 'GRID-A16-F09',
  title: 'First and last aggregators',
  description:
    'The first and last aggregators return the value from the first or last leaf row of a group, in the current sort order. They suit snapshot values such as opening and closing balances.',
  expectedBehavior:
    'Opening and Closing show the first and last units of each group in the current sort order; click the Date header to change it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].aggregate ('first'|'last')",
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.firstLastOrder (sorted | source)',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { kit } = mountGroupingDemo(target, {
      grouping: {
        groupBy: ['region'],
        columns: [
          { id: 'region', header: 'Region' },
          {
            id: 'date',
            header: 'Date',
            aggregate: 'last',
            aggregateLabel: 'last',
          },
          {
            id: 'rep',
            header: 'Rep',
            aggregate: 'first',
            aggregateLabel: 'first',
          },
          {
            id: 'units',
            header: 'Units',
            aggregate: 'first',
            aggregateLabel: 'opening',
          },
          {
            id: 'revenue',
            header: 'Revenue',
            aggregate: 'last',
            aggregateLabel: 'closing',
          },
        ],
      },
    });
    kit.setSort([{ columnId: 'date', direction: 'asc' }]);
  },
} satisfies Example;
