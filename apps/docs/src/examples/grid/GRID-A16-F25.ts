import type { Example } from '../../lib/examples.js';
import {
  createGrid,
  createRemoteGrouping,
  type RemoteGroupRow,
} from '@warlockcode/warui-core';
import {
  mountGridDemo,
  type GridDemo,
  type GridDemoLog,
} from './_demo/index.js';
import { createSales } from './_demo/grouping-demo.js';

const source =
  "import { createGrid, createRemoteGrouping } from '@warlockcode/warui-core';\nimport { mountGridDemo } from './_demo/index.js';\nimport { createSales } from './_demo/grouping-demo.js';\n\n    const sales = createSales();\n    let failNext = false;\n    let requests = 0;\n    let log: GridDemoLog | undefined;\n    let demo: GridDemo<RemoteGroupRow> | undefined;\n    const remote = createRemoteGrouping({\n      groupBy: ['region'],\n      aggregates: { revenue: 'sum' },\n      getRows: (request) => {\n        requests++;\n        log?.add(`getRows ${JSON.stringify(request.groupKeys)}`);\n        const fail = failNext;\n        failNext = false;\n        return new Promise((resolve, reject) =>\n          setTimeout(() => {\n            if (fail) return reject(new Error('Server unavailable'));\n            const rows = request.groupKeys.length\n              ? sales.filter((s) => s.region === request.groupKeys[0])\n              : [...new Set(sales.map((s) => s.region))].sort().map((region) => ({\n                  key: region,\n                  count: sales.filter((s) => s.region === region).length,\n                  revenue: sales.filter((s) => s.region === region).reduce((sum, s) => sum + s.revenue, 0),\n                }));\n            resolve({ rows: rows as never });\n          }, 150),\n        );\n      },\n      onChange: () => demo?.grid.setRows(remote.getDisplayRows()),\n    });\n    type Row = RemoteGroupRow;\n    demo = mountGridDemo<Row>(target, {\n      label: 'Remote sales',\n      grid: createGrid<Row>({\n        batching: 'sync',\n        rows: remote.getDisplayRows(),\n        getRowId: (row) => row.id,\n        columns: [\n          { id: 'name', header: 'Region / Rep', width: 240, valueGetter: (row) => String(row.kind === 'group' ? `${String(row.data?.key)} (${String(row.data?.count)})` : row.kind === 'leaf' ? row.data?.rep : row.kind === 'loading' ? 'Loading\u2026' : row.message) },\n          { id: 'revenue', header: 'Revenue', width: 160, valueGetter: (row) => row.data?.revenue ?? '' },\n        ],\n      }),\n      selection: 'none',\n      editable: false,\n      renderCell(host, row, columnId, value) {\n        if (columnId !== 'name' || (row.kind !== 'group' && row.kind !== 'error')) return false;\n        const button = document.createElement('button');\n        button.type = 'button';\n        button.tabIndex = -1;\n        button.className = 'wg-toggle';\n        button.textContent = row.kind === 'error' ? 'Retry' : row.expanded ? '\u25be' : '\u25b8';\n        button.setAttribute('aria-label', row.kind === 'error' ? 'Retry' : `${row.expanded ? 'Collapse' : 'Expand'} ${String(row.data?.key)}`);\n        button.addEventListener('click', () => (row.kind === 'error' ? remote.retry(row.path) : remote.toggle(row.path)));\n        host.append(button, ` ${String(value)}`);\n        return true;\n      },\n    });\n    log = demo.log('Server requests');\n    log.add(`getRows [] (request ${requests})`);\n    demo.button('Fail the next request', () => (failNext = true));";

export default {
  featureId: 'GRID-A16-F25',
  title: 'Remote (server-side) grouping',
  description:
    'The grid delegates grouping and aggregation to a server through a documented request/response protocol. It lazily loads group rows and children on expand. This allows grouping of datasets too large for the browser.',
  expectedBehavior:
    'Groups and their rows come from a simulated server: one request per expanded group, cached, with a retry row when a request fails.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "options.dataSource.type='remote'",
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'dataSource.getRows(request)',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'GroupRequest {groupBy, groupKeys, aggregates, sort, filter, startRow, endRow}',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'GroupResponse {rows, rowCount, aggregates}',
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
    const sales = createSales();
    let failNext = false;
    let requests = 0;
    let log: GridDemoLog | undefined;
    let demo: GridDemo<RemoteGroupRow> | undefined;
    const remote = createRemoteGrouping({
      groupBy: ['region'],
      aggregates: { revenue: 'sum' },
      getRows: (request) => {
        requests++;
        log?.add(`getRows ${JSON.stringify(request.groupKeys)}`);
        const fail = failNext;
        failNext = false;
        return new Promise((resolve, reject) =>
          setTimeout(() => {
            if (fail) return reject(new Error('Server unavailable'));
            const rows = request.groupKeys.length
              ? sales.filter((s) => s.region === request.groupKeys[0])
              : [...new Set(sales.map((s) => s.region))]
                  .sort()
                  .map((region) => ({
                    key: region,
                    count: sales.filter((s) => s.region === region).length,
                    revenue: sales
                      .filter((s) => s.region === region)
                      .reduce((sum, s) => sum + s.revenue, 0),
                  }));
            resolve({ rows: rows as never });
          }, 150),
        );
      },
      onChange: () => demo?.grid.setRows(remote.getDisplayRows()),
    });
    type Row = RemoteGroupRow;
    demo = mountGridDemo<Row>(target, {
      label: 'Remote sales',
      grid: createGrid<Row>({
        batching: 'sync',
        rows: remote.getDisplayRows(),
        getRowId: (row) => row.id,
        columns: [
          {
            id: 'name',
            header: 'Region / Rep',
            width: 240,
            valueGetter: (row) =>
              String(
                row.kind === 'group'
                  ? `${String(row.data?.key)} (${String(row.data?.count)})`
                  : row.kind === 'leaf'
                    ? row.data?.rep
                    : row.kind === 'loading'
                      ? 'Loading…'
                      : row.message,
              ),
          },
          {
            id: 'revenue',
            header: 'Revenue',
            width: 160,
            valueGetter: (row) => row.data?.revenue ?? '',
          },
        ],
      }),
      selection: 'none',
      editable: false,
      renderCell(host, row, columnId, value) {
        if (
          columnId !== 'name' ||
          (row.kind !== 'group' && row.kind !== 'error')
        )
          return false;
        const button = document.createElement('button');
        button.type = 'button';
        button.tabIndex = -1;
        button.className = 'wg-toggle';
        button.textContent =
          row.kind === 'error' ? 'Retry' : row.expanded ? '▾' : '▸';
        button.setAttribute(
          'aria-label',
          row.kind === 'error'
            ? 'Retry'
            : `${row.expanded ? 'Collapse' : 'Expand'} ${String(row.data?.key)}`,
        );
        button.addEventListener('click', () =>
          row.kind === 'error'
            ? remote.retry(row.path)
            : remote.toggle(row.path),
        );
        host.append(button, ` ${String(value)}`);
        return true;
      },
    });
    log = demo.log('Server requests');
    log.add(`getRows [] (request ${requests})`);
    demo.button('Fail the next request', () => (failNext = true));
  },
} satisfies Example;
