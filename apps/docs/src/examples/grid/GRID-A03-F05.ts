import {
  createGrid,
  createOverlay,
  createRowDataLoader,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Order {
  id: number;
  name: string;
}

const counts: Record<string, number> = { EU: 3, US: 4, APAC: 5 };

const source = `const loader = createRowDataLoader(api, {
  rowDataLoader: (signal) => fetchOrders(region, { signal }),
  onRowDataLoaded: ({ rowCount }) => announce('Loaded ' + rowCount + ' rows'),
  overlay,
});
loader.reload(); // supersedes the request in flight`;

export default {
  featureId: 'GRID-A03-F05',
  title: 'Async data loading from a promise',
  description:
    'Row data comes from a promise or an async loader. The grid shows the loading state, binds the latest result and ignores stale responses.',
  expectedBehavior:
    'Each region change shows the loading state. If responses arrive out of order, only the latest request rows are bound. Superseded requests receive an aborted signal and appear as cancelled in the event log.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'rowData',
      description: 'A promise or array of rows.',
    },
    {
      kind: 'Option',
      name: 'rowDataLoader',
      description: 'Function from an AbortSignal to rows or a promise of rows.',
    },
    {
      kind: 'Callback',
      name: 'onRowDataLoadStart',
      description: 'Fires when a load starts.',
    },
    {
      kind: 'Callback',
      name: 'onRowDataLoaded',
      description: 'Fires once per successful latest load.',
    },
    {
      kind: 'Callback',
      name: 'onRowDataLoadError',
      description: 'Fires when the latest load fails.',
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
    const api = createGrid<Order>({
      batching: 'sync',
      rows: [],
      columns: [
        { id: 'id', field: 'id', header: 'Id', width: 90 },
        { id: 'name', field: 'name', header: 'Name', width: 260 },
      ],
      getRowId: (row) => row.id,
      defaultColDef: { sortable: true },
    });
    const demo = mountGridDemo(target, {
      grid: api,
      label: 'Orders',
      selection: 'none',
      height: 260,
    });
    const status = demo.output('Load status', '', 'Load status');
    const log = demo.log('Event log', 'Events');
    const overlay = createOverlay(api, { loadingDelayMs: 0 });
    const regions = new Map<number, string>();
    let current = 'EU';
    let random: HTMLInputElement | undefined;
    let latency = 100;
    const loader = createRowDataLoader<Order>(api, {
      overlay,
      rowDataLoader: (signal) => {
        const name = current;
        const ms = random?.checked
          ? 300 + Math.floor(Math.random() * 1700)
          : latency;
        return new Promise<Order[]>((resolve, reject) => {
          const timer = setTimeout(
            () =>
              resolve(
                Array.from({ length: counts[name] ?? 0 }, (_, i) => ({
                  id: i + 1,
                  name: `${name} order ${i + 1}`,
                })),
              ),
            ms,
          );
          signal.addEventListener('abort', () => {
            clearTimeout(timer);
            reject(new Error('aborted'));
          });
        });
      },
      onRowDataLoadStart: ({ requestId }) => {
        regions.set(requestId, current);
        demo.view.setBusy('dim', `Loading ${current}`);
        status.value = `Loading ${current}`;
        log.add(`${current}: started`);
      },
      onRowDataLoaded: ({ requestId, rowCount }) => {
        demo.view.setBusy('off');
        status.value = `Loaded ${rowCount} rows`;
        log.add(`${regions.get(requestId)}: loaded`);
      },
      onRowDataLoadError: ({ requestId }) => {
        demo.view.setBusy('off');
        status.value = 'Failed to load';
        log.add(`${regions.get(requestId)}: failed`);
      },
      onRowDataLoadCancelled: ({ requestId }) =>
        log.add(`${regions.get(requestId)}: cancelled`),
    });
    demo.select(
      'Region',
      Object.keys(counts).map((name) => [name, name] as const),
      (value) => {
        current = value;
        loader.reload();
      },
    );
    demo.input(
      'Latency (ms)',
      { type: 'range', min: '0', max: '2000', value: '100' },
      (value) => {
        latency = Number(value);
      },
    );
    random = demo.toggle(
      'Randomise latency (300-2000 ms)',
      false,
      () => undefined,
    );
  },
} satisfies Example;
