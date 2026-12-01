import {
  createGrid,
  createOverlay,
  createRowDataLoader,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
    const doc = target.ownerDocument;
    const region = doc.createElement('select');
    for (const name of Object.keys(counts)) region.add(new Option(name, name));
    const regionLabel = doc.createElement('label');
    regionLabel.append('Region ', region);
    const latency = doc.createElement('input');
    latency.type = 'range';
    latency.min = '0';
    latency.max = '2000';
    latency.value = '100';
    const latencyLabel = doc.createElement('label');
    latencyLabel.append('Latency (ms) ', latency);
    const random = doc.createElement('input');
    random.type = 'checkbox';
    const randomLabel = doc.createElement('label');
    randomLabel.append(random, ' Randomise latency (300-2000 ms)');
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Load status');
    status.setAttribute('aria-live', 'polite');
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Orders');
    const log = doc.createElement('ul');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Event log');

    const api = createGrid<Order>({
      batching: 'sync',
      rows: [],
      columns: [
        { id: 'id', field: 'id' },
        { id: 'name', field: 'name' },
      ],
      getRowId: (row) => row.id,
    });
    const overlay = createOverlay(api, { loadingDelayMs: 0 });
    const regions = new Map<number, string>();
    let current = 'EU';
    const note = (text: string) => {
      const li = doc.createElement('li');
      li.textContent = text;
      log.append(li);
    };
    const draw = () => {
      const rows = api.getVisibleRows().map((row) => {
        const tr = doc.createElement('tr');
        for (const text of [String(row.id), row.name]) {
          const td = doc.createElement('td');
          td.textContent = text;
          tr.append(td);
        }
        return tr;
      });
      table.replaceChildren(...rows);
    };
    const loader = createRowDataLoader<Order>(api, {
      overlay,
      rowDataLoader: (signal) => {
        const name = current;
        const ms = random.checked
          ? 300 + Math.floor(Math.random() * 1700)
          : Number(latency.value);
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
        table.setAttribute('aria-busy', 'true');
        status.textContent = `Loading ${current}`;
        note(`${current}: started`);
      },
      onRowDataLoaded: ({ requestId, rowCount }) => {
        table.setAttribute('aria-busy', 'false');
        draw();
        status.textContent = `Loaded ${rowCount} rows`;
        note(`${regions.get(requestId)}: loaded`);
      },
      onRowDataLoadError: ({ requestId }) => {
        table.setAttribute('aria-busy', 'false');
        status.textContent = 'Failed to load';
        note(`${regions.get(requestId)}: failed`);
      },
      onRowDataLoadCancelled: ({ requestId }) =>
        note(`${regions.get(requestId)}: cancelled`),
    });
    region.addEventListener('change', () => {
      current = region.value;
      loader.reload();
    });
    target.append(regionLabel, latencyLabel, randomLabel, status, table, log);
  },
} satisfies Example;
