import { AsyncDataSource, ClientDataSource } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeople,
  createPeopleGrid,
  mountGridDemo,
  type Person,
} from './_demo/index.js';

const source = `const api = createGrid({ rows: [], columns });
api.setDataSource(new ClientDataSource(rows));
api.setDataSource(
  new AsyncDataSource((request) => fetchPage(request), { pageSize: 50 }),
);
api.on('data:error', ({ error }) => showRetry(error));`;
const all = createPeople(500);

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
    const api = createPeopleGrid(0, { rows: [] });
    const demo = mountGridDemo(target, { grid: api });
    const status = demo.output('Data status', '', 'Data loading');
    status.setAttribute('aria-live', 'polite');
    const choice = demo.select(
      'Data source',
      [
        ['client', 'Client'],
        ['async', 'Simulated async server'],
      ],
      () => apply(),
    );
    const latency = demo.input(
      'Latency (ms)',
      { type: 'number', min: '0', value: '20' },
      () => undefined,
    );
    const errors = demo.toggle('Simulate errors', false, () => undefined);
    demo.button('Refresh', () => api.refreshData());
    const more = demo.button('Load more', () => api.loadMoreData());
    const retry = demo.button('Retry', () => api.refreshData());
    retry.hidden = true;
    api.on('data:loading', () => {
      demo.view.gridElement.setAttribute('aria-busy', 'true');
      retry.hidden = true;
      status.value = 'Loading…';
    });
    api.on('data:loaded', (event) => {
      demo.view.gridElement.setAttribute('aria-busy', 'false');
      status.value = `Loaded ${event.rowCount} of ${event.totalCount ?? 'unknown'} rows`;
      more.hidden = !event.hasMore;
    });
    api.on('data:error', (event) => {
      demo.view.gridElement.setAttribute('aria-busy', 'false');
      status.value = `Error: ${
        event.error instanceof Error ? event.error.message : 'unknown'
      }`;
      retry.hidden = false;
    });
    const server = new AsyncDataSource<Person>(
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
        choice.value === 'client' ? new ClientDataSource(all) : server,
      );
    apply();
  },
} satisfies Example;
