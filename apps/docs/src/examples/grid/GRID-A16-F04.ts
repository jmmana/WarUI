import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo, salesColumns } from './_demo/grouping-demo.js';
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
const panel = target.appendChild(document.createElement('div'));
const addOutput = (label: string, initial = '', _title?: string) => {
  const result = panel.appendChild(document.createElement('output'));
  result.setAttribute('aria-label', label);
  result.value = initial;
  return result;
};
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Sales';
warGrid.rowData = createSales();
warGrid.columns = salesColumns;
warGrid.grouping = {
  groupBy: ['region', 'rep'],
  defaultExpanded: 1,
  columns: salesColumns.map((c) =>
    c.id === 'product' ? { ...c, groupable: false } : c,
  ),
  columnMenu: true,
};
target.append(warGrid, panel);
const state = addOutput(
  'Grouped by',
  warGrid.groupingApi!.getGroupBy().join(', '),
);
warGrid.groupingApi!.on(
  'changed',
  () =>
    (state.value = warGrid.groupingApi!.getGroupBy().join(', ') || '(nothing)'),
);
warGrid.view!.refresh();
`;

export default {
  featureId: 'GRID-A16-F04',
  title: 'Grouping from column menus',
  description:
    "Column header menus offer 'Group by this column' and 'Ungroup' actions. This gives a discoverable, keyboard-friendly path that works even when the group panel is hidden.",
  expectedBehavior:
    'Open the menu button on a header to group by that column or ungroup it. Product is not groupable, so it has no menu.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'options.columnMenu.items',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'columnMenu item ids: groupBy, ungroup',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'columns[].groupable',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { kit, demo } = mountGroupingDemo(target, {
      grouping: {
        columns: salesColumns.map((c) =>
          c.id === 'product' ? { ...c, groupable: false } : c,
        ),
      },
      columnMenu: true,
    });
    const state = demo.output('Grouped by', kit.getGroupBy().join(', '));
    kit.on(
      'changed',
      () => (state.value = kit.getGroupBy().join(', ') || '(nothing)'),
    );
    demo.view.refresh();
  },
} satisfies Example;
