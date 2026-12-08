import type { Example } from '../../lib/examples.js';
import {
  createGrid,
  createRemoteGrouping,
  type RemoteGroupRow,
} from '@warlockcode/warui-core';
import { mountGridDemo, type GridDemo } from './_demo/index.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createGrid,
  createRemoteGrouping,
  defineWarGrid,
  type RemoteGroupRow,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const warGrid = document.createElement('war-grid') as WarGridElement<any>;
const refused = document.createElement('output');
const remote = createRemoteGrouping({
  groupBy: ['region'],
  aggregates: { revenue: 'sum' },
  capabilities: { maxGroupDepth: 1, aggregators: ['sum', 'count'], expandAll: false },
  getRows: async () => ({
    rows: ['East', 'North', 'South', 'West'].map((key) => ({ key, count: 60 })),
  }),
  onChange: () => warGrid.api?.setRows(remote.getDisplayRows()),
  onCapabilityViolation: (message) => (refused.value = message),
});
warGrid.label = 'Remote groups';
warGrid.grid = createGrid<RemoteGroupRow>({
  rows: remote.getDisplayRows(),
  getRowId: (row) => row.id,
  columns: [{ id: 'key', header: 'Region', width: 240, valueGetter: (row) => row.data?.key ?? 'Loading…' }],
});
const button = (label: string, run: () => void) => {
  const element = target.appendChild(document.createElement('button'));
  element.type = 'button';
  element.textContent = label;
  element.addEventListener('click', run);
};
button('Group by region and rep', () => remote.setGroupBy(['region', 'rep']));
button('Expand all', () => remote.expandAll());
target.append(warGrid, refused);
`;

export default {
  featureId: 'GRID-A16-F26',
  title: 'Remote grouping capability limits',
  description:
    'Remote data sources declare which features they support, including groupable columns, aggregators, max depth, group sort by aggregate and filter-in-group. The UI disables or hides unsupported options instead of failing silently.',
  expectedBehavior:
    'The server declares one grouping level and only sum and count; anything beyond that is refused with a reason and sends no request.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'dataSource.capabilities {groupableColumns, aggregators, maxGroupDepth, sortGroupsByAggregate, grandTotal, expandAll}',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'events.capabilityViolation',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    let requests = 0;
    let reason: HTMLOutputElement | undefined;
    let demo: GridDemo<RemoteGroupRow> | undefined;
    const remote = createRemoteGrouping({
      groupBy: ['region'],
      aggregates: { revenue: 'sum' },
      capabilities: {
        maxGroupDepth: 1,
        aggregators: ['sum', 'count'],
        expandAll: false,
      },
      getRows: () => {
        requests++;
        return Promise.resolve({
          rows: ['East', 'North', 'South', 'West'].map((key) => ({
            key,
            count: 60,
          })),
        });
      },
      onChange: () => demo?.grid.setRows(remote.getDisplayRows()),
      onCapabilityViolation: (message) => {
        if (reason) reason.value = message;
      },
    });
    type Row = RemoteGroupRow;
    demo = mountGridDemo<Row>(target, {
      label: 'Remote groups',
      grid: createGrid<Row>({
        batching: 'sync',
        rows: remote.getDisplayRows(),
        getRowId: (row) => row.id,
        columns: [
          {
            id: 'key',
            header: 'Region',
            width: 240,
            valueGetter: (row) => row.data?.key ?? 'Loading…',
          },
        ],
      }),
      selection: 'none',
      editable: false,
    });
    reason = demo.output('Refused', 'Nothing refused yet');
    const sent = demo.output('Requests sent', '1');
    const after = () => (sent.value = String(requests));
    demo.button('Group by region and rep', () => {
      remote.setGroupBy(['region', 'rep']);
      after();
    });
    demo.button('Expand all', () => {
      remote.expandAll();
      after();
    });
    demo.select(
      'Aggregate',
      remote
        .supportedAggregators(['sum', 'avg', 'min', 'count'])
        .map((n) => [n, n] as [string, string]),
      (name) => {
        remote.setAggregate('revenue', name);
        after();
      },
    );
  },
} satisfies Example;
