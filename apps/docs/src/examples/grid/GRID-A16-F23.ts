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
const addCode = (title: string, initial = '') => {
  const pre = panel.appendChild(document.createElement('pre'));
  pre.setAttribute('aria-label', title);
  pre.textContent = initial;
  return pre;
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
  groupBy: ['region', 'rep'],
  defaultExpanded: 1,
};
target.append(warGrid, panel);
const out = addCode('Saved state');
let saved = JSON.stringify(warGrid.groupingApi!.getState());
out.textContent = saved;
addButton(
  'Save',
  () =>
    (out.textContent = saved = JSON.stringify(warGrid.groupingApi!.getState())),
);
addButton('Group by product', () =>
  warGrid.groupingApi!.setGroupBy(['product']),
);
addButton('Restore', () =>
  warGrid.groupingApi!.setState(
    JSON.parse(saved) as ReturnType<
      NonNullable<typeof warGrid.groupingApi>['getState']
    >,
  ),
);
`;

export default {
  featureId: 'GRID-A16-F23',
  title: 'Grouping state save and restore',
  description:
    'The grouping configuration, the expanded paths and the group sort can be serialized and restored, for example from local storage or a URL, so users can return to the same view.',
  expectedBehavior:
    'Save the grouping, expanded groups and group order, change the view, then restore it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'api.getGroupingState',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'api.setGroupingState',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.stateKey',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'events.groupingStateChanged',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { kit, demo } = mountGroupingDemo(target);
    const out = demo.code('Saved state');
    let saved = JSON.stringify(kit.getState());
    out.textContent = saved;
    demo.button(
      'Save',
      () => (out.textContent = saved = JSON.stringify(kit.getState())),
    );
    demo.button('Group by product', () => kit.setGroupBy(['product']));
    demo.button('Restore', () =>
      kit.setState(JSON.parse(saved) as ReturnType<typeof kit.getState>),
    );
  },
} satisfies Example;
