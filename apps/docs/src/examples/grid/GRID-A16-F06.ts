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
const panel = target.appendChild(document.createElement('div'));
const addLog = (label = 'Event log', _title?: string) => {
  const list = panel.appendChild(document.createElement('ol'));
  list.setAttribute('aria-label', label);
  return {
    element: list,
    add: (message: string) =>
      (list.appendChild(document.createElement('li')).textContent = message),
    clear: () => list.replaceChildren(),
    get size() {
      return list.children.length;
    },
  };
};
const toolbar = target.appendChild(document.createElement('div'));
const addButton = (
  label: string,
  run: () => void,
  _options?: { primary?: boolean; pressed?: boolean },
) => {
  const element = toolbar.appendChild(document.createElement('button'));
  element.type = 'button';
  element.textContent = label;
  element.addEventListener('click', run);
  return element;
};
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Sales';
warGrid.rowData = createSales();
warGrid.columns = salesColumns;
warGrid.grouping = {
  defaultExpanded: 1,
  groupBy: ['region', 'rep', 'product'],
};
target.append(warGrid, panel);
const log = addLog('groupExpandedChanged');
warGrid.groupingApi!.on('groupExpandedChanged', (e) =>
  log.add(e.path ? \`\${e.path.join(' / ')}: \${e.expanded}\` : 'bulk change'),
);
addButton('Expand all', () => warGrid.groupingApi!.expandAll());
addButton('Collapse all', () => warGrid.groupingApi!.collapseAll());
addButton('Expand to level 2', () => warGrid.groupingApi!.expandToLevel(2));
`;

export default {
  featureId: 'GRID-A16-F06',
  title: 'Expand all, collapse all and expand to level',
  description:
    'Bulk operations open or close every group, or expand down to a given depth. These are exposed through the API and an optional toolbar button. They help users switch quickly between an overview and full detail.',
  expectedBehavior:
    'Expand all, collapse all or expand to a level; each bulk action sends one event.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'api.expandAll',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'api.collapseAll',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'api.expandToLevel',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.toolbar.items: expandAll, collapseAll',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { kit, demo } = mountGroupingDemo(target, {
      grouping: { groupBy: ['region', 'rep', 'product'] },
    });
    const log = demo.log('groupExpandedChanged');
    kit.on('groupExpandedChanged', (e) =>
      log.add(e.path ? `${e.path.join(' / ')}: ${e.expanded}` : 'bulk change'),
    );
    demo.button('Expand all', () => kit.expandAll());
    demo.button('Collapse all', () => kit.collapseAll());
    demo.button('Expand to level 2', () => kit.expandToLevel(2));
  },
} satisfies Example;
