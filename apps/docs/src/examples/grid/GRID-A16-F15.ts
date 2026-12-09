import type { Example } from '../../lib/examples.js';
import { attachStickyGroups } from '@warlockcode/warui-core';
import { mountGroupingDemo } from './_demo/grouping-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  attachStickyGroups,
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
  defaultExpanded: true,
};
target.append(warGrid);
const sticky = attachStickyGroups(warGrid.view!.gridElement, {
  getRows: () => warGrid.groupingApi!.getDisplayRows(),
  rowHeight: () =>
    warGrid.view!.gridElement.querySelector<HTMLElement>('[role=row][data-row]')
      ?.offsetHeight || 34,
  label: (row) => (row.kind === 'group' ? \`\${row.label} (\${row.count})\` : ''),
  onToggle: (row) => {
    if (row.kind === 'group') warGrid.groupingApi!.toggle(row.path);
    sticky.update();
  },
  maxLevels: 2,
});
`;

export default {
  featureId: 'GRID-A16-F15',
  title: 'Sticky group headers',
  description:
    'While scrolling inside a long group, its header row (and its ancestors) stick below the column header, so users always know which group they are reading. Stacked sticky headers follow the nesting depth.',
  expectedBehavior:
    'Scroll down: the region and rep being read stay under the column header. Their toggle collapses the right group.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'options.grouping.stickyHeaders (boolean)',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.stickyMaxLevels',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { kit, demo } = mountGroupingDemo(target, {
      grouping: { defaultExpanded: true },
    });
    const sticky = attachStickyGroups(demo.view.gridElement, {
      getRows: () => kit.getDisplayRows(),
      rowHeight: () =>
        demo.view.gridElement.querySelector<HTMLElement>('[role=row][data-row]')
          ?.offsetHeight || 34,
      label: (row) =>
        row.kind === 'group' ? `${row.label} (${row.count})` : '',
      onToggle: (row) => {
        if (row.kind === 'group') kit.toggle(row.path);
        sticky.update();
      },
      maxLevels: 2,
    });
  },
} satisfies Example;
