import { computeWindow, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import { simulatedServer, type Order } from '../../lib/grid-remote-server.js';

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
    const doc = target.ownerDocument;
    const size = doc.createElement('select');
    for (const [name, value] of [
      ['1k', '1000'],
      ['100k', '100000'],
      ['2M', '2000000'],
    ] as const)
      size.add(new Option(name, value));
    size.value = '100000';
    const sizeLabel = doc.createElement('label');
    sizeLabel.append('Dataset size ', size);
    const latency = doc.createElement('input');
    latency.type = 'range';
    latency.min = '0';
    latency.max = '3000';
    latency.value = '300';
    const latencyLabel = doc.createElement('label');
    latencyLabel.append('Simulated latency (ms) ', latency);
    const showLog = doc.createElement('input');
    showLog.type = 'checkbox';
    showLog.checked = true;
    const logLabel = doc.createElement('label');
    logLabel.append(showLog, ' Show request log');
    const log = doc.createElement('ol');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Request log');
    showLog.addEventListener('change', () => {
      log.hidden = !showLog.checked;
    });
    const gridEl = doc.createElement('div');
    gridEl.setAttribute('role', 'grid');
    gridEl.setAttribute('aria-label', 'Orders');
    const empty = doc.createElement('p');
    empty.setAttribute('role', 'status');
    empty.setAttribute('aria-live', 'polite');

    let grid = createGrid<Order>({ rows: [], columns: [] });
    let top = 0;
    const started = new Map<number, number>();

    const refresh = () => {
      const total = grid.getRemoteRowCount();
      gridEl.setAttribute('aria-rowcount', String((total ?? -1) + 1));
      const header = doc.createElement('div');
      header.setAttribute('role', 'row');
      for (const name of ['Order', 'Customer', 'Total']) {
        const cell = doc.createElement('span');
        cell.setAttribute('role', 'columnheader');
        cell.textContent = name;
        header.append(cell, ' ');
      }
      const rows: HTMLElement[] = [header];
      const last =
        total === undefined ? top + VISIBLE : Math.min(total, top + VISIBLE);
      for (let index = top; index < last; index++) {
        const data = grid.getRemoteRow(index);
        const row = doc.createElement('div');
        row.setAttribute('role', 'row');
        const values = data
          ? [String(data.id), data.customer, String(data.total)]
          : ['Loading…', 'Loading…', 'Loading…'];
        for (const value of values) {
          const cell = doc.createElement('span');
          cell.setAttribute('role', 'gridcell');
          cell.textContent = value;
          row.append(cell, ' ');
        }
        rows.push(row);
      }
      gridEl.replaceChildren(...rows);
      empty.textContent = total === 0 ? 'No rows' : '';
    };
    const load = () => {
      const total = grid.getRemoteRowCount();
      const { startIndex, endIndex } = computeWindow(
        top,
        top + VISIBLE - 1,
        BUFFER,
        total,
      );
      if (endIndex > startIndex) grid.requestWindow(startIndex, endIndex);
      refresh();
    };
    const moveTo = (next: number) => {
      const total = grid.getRemoteRowCount();
      const max = total === undefined ? next : Math.max(0, total - VISIBLE);
      top = Math.max(0, Math.min(next, max));
      load();
    };
    const append = (text: string) => {
      const line = doc.createElement('li');
      line.textContent = text;
      log.append(line);
    };
    const mount = () => {
      grid.dispose();
      const count = Number(size.value);
      const server = simulatedServer(count, () => Number(latency.value));
      const instance = createGrid<Order>({
        rows: [],
        columns: [
          { id: 'id', field: 'id' },
          { id: 'customer', field: 'customer' },
          { id: 'total', field: 'total' },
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
      grid = instance;
      top = 0;
      started.clear();
      log.replaceChildren();
      gridEl.setAttribute('aria-busy', 'true');
      instance.on('remoteWindowLoaded', (event) => {
        gridEl.setAttribute('aria-busy', 'false');
        const ms = Date.now() - (started.get(event.requestId) ?? Date.now());
        append(
          `#${event.requestId}: startIndex ${event.startIndex}, endIndex ${event.endIndex}, ${ms} ms`,
        );
        refresh();
      });
      instance.on('remoteWindowFailed', (event) => {
        gridEl.setAttribute('aria-busy', 'false');
        append(
          `#${event.requestId}: startIndex ${event.startIndex}, endIndex ${event.endIndex} failed`,
        );
      });
      load();
    };
    size.addEventListener('change', mount);
    target.append(
      sizeLabel,
      latencyLabel,
      logLabel,
      action(doc, 'Scroll down 10 rows', () => moveTo(top + 10)),
      action(doc, 'Jump to index 50,000', () => moveTo(50000)),
      gridEl,
      empty,
      log,
    );
    mount();
  },
} satisfies Example;
