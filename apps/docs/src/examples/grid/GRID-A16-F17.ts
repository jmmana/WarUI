import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo } from './_demo/grouping-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const sales = Array.from({ length: 240 }, (_, i) => ({
  id: i,
  region: ['North', 'South', 'East', 'West'][(i * 5) % 4]!,
  rep: ['Ada', 'Bruno', 'Celia'][(i * 3) % 3]!,
  revenue: (1 + ((i * 7) % 23)) * (10 + ((i * 13) % 40)),
}));
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.rowData = sales;
warGrid.columns = [
  { id: 'region', header: 'Region' },
  { id: 'rep', header: 'Rep' },
  { id: 'revenue', header: 'Revenue', aggregate: 'sum' },
];
const group = (hideEmptyGroups: boolean) =>
  (warGrid.grouping = { groupBy: ['region'], hideEmptyGroups, groupMatchShowsChildren: true });
group(true);

const search = document.createElement('input');
search.type = 'search';
search.setAttribute('aria-label', 'Search');
search.addEventListener('input', () => warGrid.groupingApi!.setQuickFilter(search.value));
const hide = document.createElement('input');
hide.type = 'checkbox';
hide.checked = true;
hide.setAttribute('aria-label', 'Hide empty groups');
hide.addEventListener('change', () => {
  group(hide.checked);
  warGrid.groupingApi!.setQuickFilter(search.value);
});
target.append(search, hide, warGrid);
`;

export default {
  featureId: 'GRID-A16-F17',
  title: 'Filtering inside groups',
  description:
    'Filters apply to leaf rows, and the group structure and aggregates recompute. Options control whether empty groups are hidden and whether aggregates reflect the filtered or the full data.',
  expectedBehavior:
    'Filtering changes leaf rows, counts and aggregates. Typing a region or rep name shows all of its rows.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'options.filter',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.hideEmptyGroups',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.aggregateScope (filtered | all)',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.groupMatchShowsChildren',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let hide = true;
    let host: ReturnType<typeof mountGroupingDemo> | undefined;
    let text = '';
    const frame = document.createElement('div');
    const build = () => {
      frame.replaceChildren();
      host = mountGroupingDemo(frame, {
        grouping: {
          groupBy: ['region'],
          hideEmptyGroups: hide,
          groupMatchShowsChildren: true,
        },
      });
      host.kit.setQuickFilter(text);
      host.demo.input('Search', { type: 'search', value: text }, (value) => {
        text = value;
        host!.kit.setQuickFilter(value);
      });
      host.demo.toggle('Hide empty groups', hide, (on) => {
        hide = on;
        build();
      });
    };
    target.append(frame);
    build();
  },
} satisfies Example;
