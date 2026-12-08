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
  groupBy: ['region', 'rep'],
  defaultExpanded: 1,
  grandTotal: 'bottom',
  columns: [
    { id: 'region', header: 'Region' },
    { id: 'units', header: 'Units', aggregate: 'sum' },
    {
      id: 'price',
      header: 'Price (weighted avg)',
      width: 180,
      aggregate: { type: 'weightedAvg', weightField: 'units' },
    },
    { id: 'revenue', header: 'Revenue', aggregate: 'sum' },
  ],
};
target.append(warGrid);
`;

export default {
  featureId: 'GRID-A16-F20',
  title: 'Weighted aggregators',
  description:
    'A built-in weighted average computes sum(value*weight)/sum(weight) using another column as the weight. Correct roll-ups across levels avoid the common error of averaging averages.',
  expectedBehavior:
    'Price shows the average weighted by units, rolled up from the rows and not by averaging averages.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].aggregate: {type: 'weightedAvg', weightField}",
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: "columns[].aggregate: {type: 'weightedSum', weightField}",
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    mountGroupingDemo(target, {
      grouping: {
        grandTotal: 'bottom',
        columns: [
          { id: 'region', header: 'Region' },
          { id: 'units', header: 'Units', aggregate: 'sum' },
          {
            id: 'price',
            header: 'Price (weighted avg)',
            width: 180,
            aggregate: { type: 'weightedAvg', weightField: 'units' },
          },
          { id: 'revenue', header: 'Revenue', aggregate: 'sum' },
        ],
      },
    });
  },
} satisfies Example;
