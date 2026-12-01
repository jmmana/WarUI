import {
  ariaRowCount,
  computeWindow,
  createGrid,
  rowIndexAtScroll,
  virtualHeight,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

interface Row {
  id: number;
  customer: string;
  total: number;
}

const source = `const api = createGrid({
  rows: [],
  columns,
  rowModel: 'remote',
  remoteSource: {
    async fetchWindow({ startIndex, endIndex, signal }) {
      const res = await fetch(\`/audit?from=\${startIndex}&to=\${endIndex}\`, { signal });
      const { rows, total } = await res.json();
      return { rows, totalCount: total, countKind: 'exact' };
    },
  },
});
api.on('totalCountChanged', ({ previous, next }) => update(previous, next));
grid.setAttribute('aria-rowcount', String(ariaRowCount(api.getTotalCount(), api.getCountKind())));`;

const VISIBLE = 10;
const BUFFER = 10;
const ROW_HEIGHT = 24;
const MAX_HEIGHT = 16_000_000;

export default {
  featureId: 'GRID-A04-F02',
  title: 'Server-driven total count',
  description:
    'Size the scrollbar from a server-reported total that is exact, estimated or unknown.',
  expectedBehavior:
    'With an exact count, dragging to 50% requests a window near row 600,000. An estimate shows ~1.1M and adjusts once the real end is found. Unknown grows as data arrives. Adding rows updates the count without moving the top row.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'WindowResult.countKind',
      description: "'exact', 'estimate' or 'unknown'.",
    },
    {
      kind: 'Method',
      name: 'getTotalCount',
      description: 'The reported total, or undefined while unknown.',
    },
    {
      kind: 'Event',
      name: 'totalCountChanged',
      description: 'Reports the previous and next count.',
    },
    {
      kind: 'Option',
      name: 'maxVirtualHeightStrategy',
      description: "'scale' compresses huge heights, 'clamp' cuts them.",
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
    let actual = 1_200_000;
    const kind = doc.createElement('select');
    for (const name of ['exact', 'estimate', 'unknown'])
      kind.add(new Option(name, name));
    const kindLabel = doc.createElement('label');
    kindLabel.append('Count kind ', kind);
    const showStatus = doc.createElement('input');
    showStatus.type = 'checkbox';
    showStatus.checked = true;
    const statusToggle = doc.createElement('label');
    statusToggle.append(showStatus, ' Status bar count');
    const slider = doc.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '100';
    slider.value = '0';
    const sliderLabel = doc.createElement('label');
    sliderLabel.append('Scroll position (%) ', slider);
    const status = doc.createElement('output');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Row count');
    showStatus.addEventListener('change', () => {
      status.hidden = !showStatus.checked;
    });
    const live = doc.createElement('p');
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    live.setAttribute('aria-label', 'Count announcements');
    const log = doc.createElement('ol');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Request log');
    const gridEl = doc.createElement('div');
    gridEl.setAttribute('role', 'grid');
    gridEl.setAttribute('aria-label', 'Audit log');

    let grid = createGrid<Row>({ rows: [], columns: [] });
    let top = 0;
    let loadedMax = 0;
    let last = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const text = () => {
      const n = grid.getTotalCount();
      const k = grid.getCountKind();
      if (n === undefined || k === 'unknown') return 'Rows: unknown';
      if (k === 'estimate') {
        const m = (n / 1e6).toFixed(1);
        return `Rows: ~${m}M (about ${m} million rows)`;
      }
      return `Rows: ${n.toLocaleString('en-US')}`;
    };
    const announce = (message: string) => {
      clearTimeout(timer);
      const wait = Math.max(0, last + 2000 - Date.now());
      timer = setTimeout(() => {
        last = Date.now();
        live.textContent = message;
      }, wait);
    };
    const refresh = () => {
      const total = grid.getTotalCount();
      gridEl.setAttribute(
        'aria-rowcount',
        String(ariaRowCount(total, grid.getCountKind())),
      );
      status.value = text();
      const header = doc.createElement('div');
      header.setAttribute('role', 'row');
      for (const name of ['Event', 'Customer', 'Total']) {
        const cell = doc.createElement('span');
        cell.setAttribute('role', 'columnheader');
        cell.textContent = name;
        header.append(cell, ' ');
      }
      const rows: HTMLElement[] = [header];
      const end =
        total === undefined ? top + VISIBLE : Math.min(total, top + VISIBLE);
      for (let index = top; index < end; index++) {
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
    };
    const load = () => {
      const total = grid.getTotalCount();
      const cap = grid.getCountKind() === 'estimate' ? undefined : total;
      const { startIndex, endIndex } = computeWindow(
        top,
        top + VISIBLE - 1,
        BUFFER,
        cap,
      );
      if (endIndex > startIndex) grid.requestWindow(startIndex, endIndex);
      refresh();
    };
    const setTop = (next: number) => {
      const total = grid.getTotalCount();
      const max = total === undefined ? next : Math.max(0, total - VISIBLE);
      top = Math.max(0, Math.min(next, max));
      load();
    };
    slider.addEventListener('input', () => {
      const count = grid.getTotalCount() ?? loadedMax;
      const { height } = virtualHeight(count, ROW_HEIGHT, MAX_HEIGHT);
      const physical =
        (Number(slider.value) / 100) *
        Math.max(0, height - VISIBLE * ROW_HEIGHT);
      setTop(
        rowIndexAtScroll(
          physical,
          VISIBLE * ROW_HEIGHT,
          count,
          ROW_HEIGHT,
          MAX_HEIGHT,
        ),
      );
    });
    const mount = () => {
      grid.dispose();
      const instance = createGrid<Row>({
        rows: [],
        columns: [
          { id: 'id', field: 'id' },
          { id: 'customer', field: 'customer' },
          { id: 'total', field: 'total' },
        ],
        batching: 'sync',
        rowModel: 'remote',
        remoteSource: {
          fetchWindow: ({ startIndex, endIndex }) =>
            new Promise((resolve) =>
              setTimeout(() => {
                const rows: Row[] = [];
                for (let i = startIndex; i < Math.min(endIndex, actual); i++)
                  rows.push({
                    id: i + 1,
                    customer: `Customer ${i + 1}`,
                    total: (i % 90) + 10,
                  });
                if (kind.value === 'exact')
                  resolve({ rows, totalCount: actual, countKind: 'exact' });
                else if (kind.value === 'estimate')
                  resolve({
                    rows,
                    totalCount: Math.round((actual * 0.95) / 100000) * 100000,
                    countKind: 'estimate',
                  });
                else resolve({ rows, countKind: 'unknown' });
              }, 50),
            ),
        },
      });
      grid = instance;
      top = 0;
      loadedMax = 0;
      slider.value = '0';
      log.replaceChildren();
      instance.on('remoteWindowLoaded', (event) => {
        loadedMax = Math.max(loadedMax, event.startIndex + event.rowCount);
        const line = doc.createElement('li');
        line.textContent = `#${event.requestId}: startIndex ${event.startIndex}, endIndex ${event.endIndex}`;
        log.append(line);
        refresh();
      });
      instance.on('totalCountChanged', () => announce(text()));
      load();
    };
    kind.addEventListener('change', mount);
    target.append(
      kindLabel,
      statusToggle,
      action(doc, 'Server adds 500 rows', () => {
        actual += 500;
        grid.resetRemote();
        load();
      }),
      action(doc, 'Jump to last row', () => {
        const total = grid.getTotalCount() ?? loadedMax;
        setTop(total);
      }),
      sliderLabel,
      status,
      live,
      gridEl,
      log,
    );
    mount();
  },
} satisfies Example;
