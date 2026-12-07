import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { simulatedServer, type Order } from '../../lib/grid-remote-server.js';
import { mountRemoteDemo } from './_demo/remote-demo.js';

const source = `const api = createGrid({
  rows: [],
  columns,
  rowModel: 'remote',
  remoteSource: {
    async fetchWindow({ startIndex, endIndex, signal }) {
      const res = await fetch(\`/orders?from=\${startIndex}&to=\${endIndex}\`, { signal });
      const { rows, total } = await res.json();
      return { rows, totalCount: total };
    },
  },
});
api.requestWindow(0, 20);`;

const VISIBLE = 10;
const BUFFER = 10;

export default {
  featureId: 'GRID-A04-F01',
  title: 'Remote data source contract',
  description:
    'Load rows by index window from a simulated server without holding the full dataset.',
  expectedBehavior:
    'On mount one request covers the viewport plus buffer. Scrolling to an unloaded region requests only that range, and the log shows each range and its time to resolve.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'rowModel',
      description: "Set to 'remote' to load rows through remoteSource.",
    },
    {
      kind: 'Method',
      name: 'remoteSource.fetchWindow',
      description:
        'Receives startIndex (inclusive), endIndex (exclusive) and requestId, and resolves rows and an optional totalCount.',
    },
    {
      kind: 'Method',
      name: 'requestWindow',
      description: 'Fetches only the uncached, not in-flight rows of a range.',
    },
    {
      kind: 'Event',
      name: 'remoteWindowLoaded',
      description: 'Reports the range, row count and known total.',
    },
    {
      kind: 'Event',
      name: 'remoteWindowFailed',
      description: 'Reports the range and the error of a failed request.',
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
    let size = 100000;
    let latency = 300;
    const started = new Map<number, number>();
    let addLine: (text: string) => void = () => undefined;
    const build = () => {
      const server = simulatedServer(size, () => latency);
      const grid = createGrid<Order>({
        rows: [],
        columns: [
          { id: 'id', field: 'id', header: 'Order' },
          { id: 'customer', field: 'customer', header: 'Customer', width: 220 },
          { id: 'total', field: 'total', header: 'Total' },
        ],
        batching: 'sync',
        rowModel: 'remote',
        remoteSource: {
          fetchWindow(request) {
            started.set(request.requestId, Date.now());
            return server.fetchWindow(request);
          },
        },
      });
      grid.on('remoteWindowLoaded', (event) => {
        const ms = Date.now() - (started.get(event.requestId) ?? Date.now());
        addLine(
          `#${event.requestId}: startIndex ${event.startIndex}, endIndex ${event.endIndex}, ${ms} ms`,
        );
      });
      grid.on('remoteWindowFailed', (event) => {
        addLine(
          `#${event.requestId}: startIndex ${event.startIndex}, endIndex ${event.endIndex} failed`,
        );
      });
      return grid;
    };
    let grid = build();
    const remote = mountRemoteDemo(target, grid, {
      label: 'Orders',
      hideStatus: true,
      buffer: 10,
      height: 370,
    });
    const { demo } = remote;
    const log = demo.log('Request log', 'Requests');
    addLine = (text) => log.add(text);
    demo.select(
      'Dataset size',
      [
        ['1000', '1k'],
        ['100000', '100k'],
        ['2000000', '2M'],
      ],
      (value) => {
        size = Number(value);
        const previous = grid;
        started.clear();
        log.clear();
        grid = build();
        remote.useGrid(grid);
        previous.dispose();
      },
      String(size),
    );
    demo.input(
      'Simulated latency (ms)',
      { type: 'range', min: '0', max: '3000', value: String(latency) },
      (value) => {
        latency = Number(value);
      },
    );
    demo.toggle('Show request log', true, (on) => {
      demo.box('Requests').hidden = !on;
    });
    demo.button('Scroll down 10 rows', () =>
      remote.scrollTo(remote.topIndex() + 10),
    );
    demo.button('Jump to index 50,000', () => remote.scrollTo(50000));
    remote.load();
  },
} satisfies Example;
