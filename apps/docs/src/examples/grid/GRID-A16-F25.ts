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
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  createGrid,
  createRemoteGrouping,
  defineWarGrid,
  type RemoteGroupRow,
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
const remote = createRemoteGrouping({
  groupBy: ['region'],
  aggregates: { revenue: 'sum' },
  // Your server call: group rows at the top level, leaf rows below a group.
  getRows: async (request) => {
    const rows = request.groupKeys.length
      ? sales.filter((s) => s.region === request.groupKeys[0])
      : [...new Set(sales.map((s) => s.region))].sort().map((region) => {
          const own = sales.filter((s) => s.region === region);
          return { key: region, count: own.length, revenue: own.reduce((sum, s) => sum + s.revenue, 0) };
        });
    return { rows: rows as never };
  },
  onChange: () => warGrid.api?.setRows(remote.getDisplayRows()),
});
warGrid.label = 'Remote sales';
warGrid.grid = createGrid<RemoteGroupRow>({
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
            ? \`\${String(row.data?.key)} (\${String(row.data?.count)})\`
            : row.kind === 'leaf'
              ? row.data?.rep
              : row.kind === 'loading'
                ? 'Loading…'
                : row.message,
        ),
    },
    { id: 'revenue', header: 'Revenue', width: 160, valueGetter: (row) => row.data?.revenue ?? '' },
  ],
});
warGrid.viewOptions = {
  renderCell(host, row, columnId, value) {
    if (columnId !== 'name' || (row.kind !== 'group' && row.kind !== 'error')) return false;
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = row.kind === 'error' ? 'Retry' : row.expanded ? '▾' : '▸';
    button.setAttribute('aria-label', row.kind === 'error' ? 'Retry' : \`Toggle \${String(row.data?.key)}\`);
    button.addEventListener('click', () => (row.kind === 'error' ? remote.retry(row.path) : remote.toggle(row.path)));
    host.append(button, \` \${String(value)}\`);
    return true;
  },
};
target.append(warGrid);
`;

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
  sources: gridSources(snippet),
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
