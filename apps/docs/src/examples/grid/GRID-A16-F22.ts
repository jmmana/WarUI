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
let changed = new Set<string>();
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Sales';
warGrid.rowData = createSales();
warGrid.columns = salesColumns;
warGrid.grouping = {
  groupBy: ['region', 'rep'],
  defaultExpanded: 1,
};
warGrid.viewOptions = {
  cellClass: (row, columnId) =>
    row.kind === 'group' && columnId === 'revenue' && changed.has(row.id)
      ? 'changed'
      : undefined,
};
target.append(warGrid, panel);
const log = addLog('aggregatesUpdated');
warGrid.groupingApi!.on('aggregatesUpdated', ({ paths }) => {
  changed = new Set(paths.map((path) => \`group:\${JSON.stringify(path)}\`));
  log.add(
    paths
      .filter((p) => p.length)
      .map((p) => p.join(' / '))
      .join(', '),
  );
  warGrid.view!.refresh();
});
let next = 1000;
addButton('Raise first sale', () => {
  const row = warGrid.groupingApi!.getRow('0')!;
  warGrid.groupingApi!.applyTransaction({
    update: [{ ...row, revenue: row.revenue + 1000 }],
  });
});
addButton('Move first sale to South', () =>
  warGrid.groupingApi!.applyTransaction({
    update: [{ ...warGrid.groupingApi!.getRow('0')!, region: 'South' }],
  }),
);
addButton('Add a sale', () =>
  warGrid.groupingApi!.applyTransaction({
    add: [{ ...(warGrid.rowData as any[])[1]!, id: next++ }],
  }),
);
`;

export default {
  featureId: 'GRID-A16-F22',
  title: 'Incremental recalculation on edits and transactions',
  description:
    'When cells are edited or rows are added, removed or updated, only the affected group paths are re-aggregated, and rows move between groups when their key changes. This keeps large grouped grids responsive under live data.',
  expectedBehavior:
    'Apply live changes: only the affected groups are recalculated, changed totals are marked and open groups stay open.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'api.applyTransaction({add, update, remove})',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.recalcMode (incremental | full)',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'events.aggregatesUpdated',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.flashChangedAggregates',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let changed = new Set<string>();
    const { kit, demo, rows } = mountGroupingDemo(target, {
      view: {
        cellClass: (row, columnId) =>
          row.kind === 'group' && columnId === 'revenue' && changed.has(row.id)
            ? 'changed'
            : undefined,
      },
    });
    const log = demo.log('aggregatesUpdated');
    kit.on('aggregatesUpdated', ({ paths }) => {
      changed = new Set(paths.map((path) => `group:${JSON.stringify(path)}`));
      log.add(
        paths
          .filter((p) => p.length)
          .map((p) => p.join(' / '))
          .join(', '),
      );
      demo.view.refresh();
    });
    let next = 1000;
    demo.button('Raise first sale', () => {
      const row = kit.getRow('0')!;
      kit.applyTransaction({
        update: [{ ...row, revenue: row.revenue + 1000 }],
      });
    });
    demo.button('Move first sale to South', () =>
      kit.applyTransaction({
        update: [{ ...kit.getRow('0')!, region: 'South' }],
      }),
    );
    demo.button('Add a sale', () =>
      kit.applyTransaction({ add: [{ ...rows[1]!, id: next++ }] }),
    );
  },
} satisfies Example;
