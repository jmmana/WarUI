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
      id: 'rep',
      header: 'Rep',
      aggregate: 'distinct',
      aggregateLabel: 'reps',
    },
    {
      id: 'units',
      header: 'Units',
      aggregate: 'median',
      aggregateLabel: 'median',
    },
    { id: 'revenue', header: 'Revenue', aggregate: 'sum' },
  ],
  onWarning: () => {},
};
target.append(warGrid);
warGrid.groupingApi!.registerAggregator('median', {
  init: () => [] as number[],
  add: (state, value) => [...(state as number[]), value as number],
  merge: (a, b) => [...(a as number[]), ...(b as number[])],
  result: (state) => {
    const list = [...(state as number[])].sort((a, b) => a - b);
    const mid = list.length >> 1;
    return list.length % 2 ? list[mid] : (list[mid - 1]! + list[mid]!) / 2;
  },
});
warGrid.groupingApi!.registerAggregator('distinct', {
  init: () => new Set(),
  add: (state, value) => (state as Set<unknown>).add(value),
  merge: (into, from) =>
    new Set([...(into as Set<unknown>), ...(from as Set<unknown>)]),
  result: (state) => (state as Set<unknown>).size,
});
warGrid.refresh();
`;

export default {
  featureId: 'GRID-A16-F19',
  title: 'Custom aggregators',
  description:
    'Developers can register named aggregator functions, such as median, distinct count or concatenation, and use them like the built-ins. The contract supports both full recomputation and incremental add/remove.',
  expectedBehavior:
    'Units use a registered median aggregator and Rep a distinct count, both used by name like the built-ins.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'api.registerAggregator(name, def)',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'AggregatorDef {init, add, remove?, merge?, result}',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'columns[].aggregate (custom name or function)',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { kit, demo } = mountGroupingDemo(target, {
      grouping: {
        groupBy: ['region'],
        columns: [
          { id: 'region', header: 'Region' },
          {
            id: 'rep',
            header: 'Rep',
            aggregate: 'distinct',
            aggregateLabel: 'reps',
          },
          {
            id: 'units',
            header: 'Units',
            aggregate: 'median',
            aggregateLabel: 'median',
          },
          { id: 'revenue', header: 'Revenue', aggregate: 'sum' },
        ],
        onWarning: () => {},
      },
    });
    kit.registerAggregator('median', {
      init: () => [] as number[],
      add: (state, value) => [...(state as number[]), value as number],
      merge: (a, b) => [...(a as number[]), ...(b as number[])],
      result: (state) => {
        const list = [...(state as number[])].sort((a, b) => a - b);
        const mid = list.length >> 1;
        return list.length % 2 ? list[mid] : (list[mid - 1]! + list[mid]!) / 2;
      },
    });
    kit.registerAggregator('distinct', {
      init: () => new Set(),
      add: (state, value) => (state as Set<unknown>).add(value),
      merge: (into, from) =>
        new Set([...(into as Set<unknown>), ...(from as Set<unknown>)]),
      result: (state) => (state as Set<unknown>).size,
    });
    demo.refresh();
  },
} satisfies Example;
