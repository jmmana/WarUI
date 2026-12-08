import type { Example } from '../../lib/examples.js';
import {
  createGrid,
  createRemoteGrouping,
  type RemoteGroupRow,
} from '@warlockcode/warui-core';
import { mountGridDemo, type GridDemo } from './_demo/index.js';

const source =
  "import { createGrid, createRemoteGrouping } from '@warlockcode/warui-core';\nimport { mountGridDemo } from './_demo/index.js';\n\n    let requests = 0;\n    let reason: HTMLOutputElement | undefined;\n    let demo: GridDemo<RemoteGroupRow> | undefined;\n    const remote = createRemoteGrouping({\n      groupBy: ['region'],\n      aggregates: { revenue: 'sum' },\n      capabilities: { maxGroupDepth: 1, aggregators: ['sum', 'count'], expandAll: false },\n      getRows: () => {\n        requests++;\n        return Promise.resolve({ rows: ['East', 'North', 'South', 'West'].map((key) => ({ key, count: 60 })) });\n      },\n      onChange: () => demo?.grid.setRows(remote.getDisplayRows()),\n      onCapabilityViolation: (message) => {\n        if (reason) reason.value = message;\n      },\n    });\n    type Row = RemoteGroupRow;\n    demo = mountGridDemo<Row>(target, {\n      label: 'Remote groups',\n      grid: createGrid<Row>({\n        batching: 'sync',\n        rows: remote.getDisplayRows(),\n        getRowId: (row) => row.id,\n        columns: [{ id: 'key', header: 'Region', width: 240, valueGetter: (row) => row.data?.key ?? 'Loading\u2026' }],\n      }),\n      selection: 'none',\n      editable: false,\n    });\n    reason = demo.output('Refused', 'Nothing refused yet');\n    const sent = demo.output('Requests sent', '1');\n    const after = () => (sent.value = String(requests));\n    demo.button('Group by region and rep', () => {\n      remote.setGroupBy(['region', 'rep']);\n      after();\n    });\n    demo.button('Expand all', () => {\n      remote.expandAll();\n      after();\n    });\n    demo.select('Aggregate', remote.supportedAggregators(['sum', 'avg', 'min', 'count']).map((n) => [n, n] as [string, string]), (name) => {\n      remote.setAggregate('revenue', name);\n      after();\n    });";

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
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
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
