import {
  AsyncDataSource,
  ClientDataSource,
  createGrid,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action, productColumns } from '../../lib/grid-demo.js';

const source = `const api = createGrid({ rows: [], columns });
api.setDataSource(new ClientDataSource(rows));
api.setDataSource(
  new AsyncDataSource((request) => fetchPage(request), { pageSize: 50 }),
);
api.on('data:error', ({ error }) => showRetry(error));`;
const all = Array.from({ length: 500 }, (_, i) => ({
  id: i + 1,
  name: `Product ${i + 1}`,
  price: 5 + (i % 25),
  stock: i % 10,
}));

export default {
  featureId: 'GRID-A01-F14',
  title: 'Data engine boundary',
  description:
    'Switch between an in-memory source and a simulated async server without changing columns or the grid.',
  expectedBehavior:
    'Async shows a loading state and fetches pages on demand. Errors raise data:error with a retry button. Stale responses are discarded.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'setDataSource',
      description:
        'Sets the row source, keeping column state and resetting selection, focus and scroll.',
    },
    {
      kind: 'Event',
      name: 'data:loading',
      description: 'A request started.',
    },
    {
      kind: 'Event',
      name: 'data:loaded',
      description: 'The latest request delivered rows.',
    },
    {
      kind: 'Event',
      name: 'data:error',
      description: 'The latest request failed.',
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
    const doc = target.ownerDocument;
    const api = createGrid({
      batching: 'sync',
      rows: [] as (typeof all)[number][],
      columns: productColumns,
      getRowId: (row) => row.id,
    });
    const mode = doc.createElement('select');
    mode.add(new Option('Client', 'client'));
    mode.add(new Option('Simulated async server', 'async'));
    const modeLabel = doc.createElement('label');
    modeLabel.append('Data source ', mode);
    const latency = doc.createElement('input');
    latency.type = 'number';
    latency.min = '0';
    latency.value = '20';
    const latencyLabel = doc.createElement('label');
    latencyLabel.append('Latency (ms) ', latency);
    const errors = doc.createElement('input');
    errors.type = 'checkbox';
    const errorsLabel = doc.createElement('label');
    errorsLabel.append(errors, ' Simulate errors');
    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Data status');
    status.setAttribute('aria-live', 'polite');
    const region = doc.createElement('div');
    region.setAttribute('role', 'region');
    region.setAttribute('aria-label', 'Grid data');
    const count = doc.createElement('p');
    region.append(count);
    const retry = action(doc, 'Retry', () => api.refreshData());
    retry.hidden = true;
    const more = action(doc, 'Load more', () => api.loadMoreData());
    const showCount = () => {
      count.textContent = `Rows in grid: ${api.getRowCount()}`;
    };
    api.on('data:loading', () => {
      region.setAttribute('aria-busy', 'true');
      retry.hidden = true;
      status.value = 'Loading…';
    });
    api.on('data:loaded', (event) => {
      region.setAttribute('aria-busy', 'false');
      status.value = `Loaded ${event.rowCount} of ${event.totalCount ?? 'unknown'} rows`;
      more.hidden = !event.hasMore;
      showCount();
    });
    api.on('data:error', (event) => {
      region.setAttribute('aria-busy', 'false');
      status.value = `Error: ${
        event.error instanceof Error ? event.error.message : 'unknown'
      }`;
      retry.hidden = false;
    });
    const server = new AsyncDataSource<(typeof all)[number]>(
      (request) =>
        new Promise((resolve, reject) => {
          const timer = setTimeout(
            () => {
              if (errors.checked) reject(new Error('Server unavailable'));
              else
                resolve({
                  rows: all.slice(request.startRow, request.startRow + 50),
                  totalCount: all.length,
                });
            },
            Math.max(0, latency.valueAsNumber || 0),
          );
          request.signal.addEventListener('abort', () => {
            clearTimeout(timer);
            reject(new DOMException('Aborted', 'AbortError'));
          });
        }),
      { pageSize: 50 },
    );
    const apply = () =>
      api.setDataSource(
        mode.value === 'client' ? new ClientDataSource(all) : server,
      );
    mode.addEventListener('change', apply);
    target.append(
      modeLabel,
      latencyLabel,
      errorsLabel,
      action(doc, 'Refresh', () => api.refreshData()),
      more,
      retry,
      status,
      region,
    );
    apply();
  },
} satisfies Example;
