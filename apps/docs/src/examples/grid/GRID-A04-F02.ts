import {
  ariaRowCount,
  createGrid,
  rowIndexAtScroll,
  virtualHeight,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountRemoteDemo } from './_demo/remote-demo.js';

interface Row {
  id: number;
  customer: string;
  total: number;
}

const VISIBLE = 10;
const ROW_HEIGHT = 24;
const MAX_HEIGHT = 16_000_000;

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
    let actual = 1_200_000;
    let kind = 'exact';
    let loadedMax = 0;
    let last = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let onLoaded: (line: string) => void = () => undefined;
    let onCount: () => void = () => undefined;
    const build = () => {
      const grid = createGrid<Row>({
        rows: [],
        columns: [
          { id: 'id', field: 'id', header: 'Event' },
          { id: 'customer', field: 'customer', header: 'Customer', width: 220 },
          { id: 'total', field: 'total', header: 'Total' },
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
                if (kind === 'exact')
                  resolve({ rows, totalCount: actual, countKind: 'exact' });
                else if (kind === 'estimate')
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
      grid.on('remoteWindowLoaded', (event) => {
        loadedMax = Math.max(loadedMax, event.startIndex + event.rowCount);
        onLoaded(
          `#${event.requestId}: startIndex ${event.startIndex}, endIndex ${event.endIndex}`,
        );
      });
      grid.on('totalCountChanged', () => onCount());
      return grid;
    };
    let grid = build();
    const remote = mountRemoteDemo(target, grid, {
      label: 'Audit log',
      hideStatus: true,
      buffer: 10,
      height: 370,
    });
    const { demo } = remote;
    const aria = demo.stat('aria-rowcount');
    const status = demo.output('Row count', '', 'Server total');
    const live = demo.output('Count announcements', '', 'Announcements');
    const log = demo.log('Request log', 'Requests');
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
    const update = () => {
      status.value = text();
      aria.set(String(ariaRowCount(grid.getTotalCount(), grid.getCountKind())));
    };
    onLoaded = (line) => {
      log.add(line);
      update();
    };
    onCount = () => {
      clearTimeout(timer);
      const wait = Math.max(0, last + 2000 - Date.now());
      timer = setTimeout(() => {
        last = Date.now();
        live.value = text();
      }, wait);
    };
    const kinds = ['exact', 'estimate', 'unknown'] as const;
    demo.select(
      'Count kind',
      kinds.map((k) => [k, k] as const),
      (value) => {
        kind = value;
        const previous = grid;
        loadedMax = 0;
        log.clear();
        grid = build();
        remote.useGrid(grid);
        previous.dispose();
        update();
      },
    );
    demo.toggle('Status bar count', true, (on) => {
      status.hidden = !on;
    });
    demo.button('Server adds 500 rows', () => {
      actual += 500;
      grid.resetRemote();
      remote.load();
    });
    demo.button('Jump to last row', () =>
      remote.scrollTo((grid.getTotalCount() ?? loadedMax) - 1),
    );
    demo.input(
      'Scroll position (%)',
      { type: 'range', min: '0', max: '100', value: '0' },
      (value) => {
        const count = grid.getTotalCount() ?? loadedMax;
        const { height } = virtualHeight(count, ROW_HEIGHT, MAX_HEIGHT);
        const physical =
          (Number(value) / 100) * Math.max(0, height - VISIBLE * ROW_HEIGHT);
        remote.scrollTo(
          rowIndexAtScroll(
            physical,
            VISIBLE * ROW_HEIGHT,
            count,
            ROW_HEIGHT,
            MAX_HEIGHT,
          ),
        );
      },
    );
    update();
    remote.load();
  },
} satisfies Example;
