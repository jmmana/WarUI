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
const toolbar = target.appendChild(document.createElement('div'));
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addSelect = (
  label: string,
  choices: readonly (readonly [string, string])[],
  onChange: (value: string) => void,
  initial?: string,
) => {
  const list = document.createElement('select');
  for (const [value, text] of choices)
    list.appendChild(
      Object.assign(document.createElement('option'), {
        value,
        textContent: text,
      }),
    );
  if (initial !== undefined) list.value = initial;
  list.addEventListener('change', () => onChange(list.value));
  addField(label, list);
  return list;
};
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Sales';
warGrid.rowData = createSales();
warGrid.columns = salesColumns;
warGrid.grouping = {
  defaultExpanded: 1,
  groupBy: ['region', 'rep'],
};
target.append(warGrid);
addSelect(
  'Order groups by',
  [
    ['key', 'Name A to Z'],
    ['keyDesc', 'Name Z to A'],
    ['revenue', 'Highest revenue'],
    ['units', 'Fewest units'],
  ],
  (value) => {
    if (value === 'revenue')
      warGrid.groupingApi!.setGroupSort([
        { column: 'revenue', by: 'aggregate', direction: 'desc' },
      ]);
    else if (value === 'units')
      warGrid.groupingApi!.setGroupSort([
        { column: 'units', by: 'aggregate', direction: 'asc' },
      ]);
    else
      warGrid.groupingApi!.setGroupSort(
        ['region', 'rep'].map((column) => ({
          column,
          by: 'key' as const,
          direction: value === 'key' ? ('asc' as const) : ('desc' as const),
        })),
      );
  },
);
`;

export default {
  featureId: 'GRID-A16-F16',
  title: 'Sorting groups and rows inside groups',
  description:
    "Groups can be sorted by key or by an aggregate value, independently of how leaf rows are sorted within each group. This allows views such as 'regions by highest revenue, orders by date'.",
  expectedBehavior:
    'Order regions by key or by their revenue, independently of the row sort you set with the column headers.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'options.grouping.groupSort [{column, by: key|aggregate, direction}]',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.sort',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'events.sortChanged',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { kit, demo } = mountGroupingDemo(target, {
      grouping: { groupBy: ['region', 'rep'] },
    });
    demo.select(
      'Order groups by',
      [
        ['key', 'Name A to Z'],
        ['keyDesc', 'Name Z to A'],
        ['revenue', 'Highest revenue'],
        ['units', 'Fewest units'],
      ],
      (value) => {
        if (value === 'revenue')
          kit.setGroupSort([
            { column: 'revenue', by: 'aggregate', direction: 'desc' },
          ]);
        else if (value === 'units')
          kit.setGroupSort([
            { column: 'units', by: 'aggregate', direction: 'asc' },
          ]);
        else
          kit.setGroupSort(
            ['region', 'rep'].map((column) => ({
              column,
              by: 'key' as const,
              direction: value === 'key' ? ('asc' as const) : ('desc' as const),
            })),
          );
      },
    );
  },
} satisfies Example;
