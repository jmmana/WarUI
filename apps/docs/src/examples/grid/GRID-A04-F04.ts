import {
  ariaRowCount,
  createGrid,
  type WindowResult,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

interface Row {
  id: number;
  summary: string;
}

const source = `const api = createGrid({
  rows: [],
  columns,
  rowModel: 'remote',
  blockSize: 100,
  infiniteGrowthRows: 100,
  remoteSource: {
    async fetchWindow({ startIndex, endIndex, cursor, signal }) {
      const res = await fetch(\`/feed?limit=\${endIndex - startIndex}&cursor=\${cursor ?? ''}\`, { signal });
      const { rows, next, last } = await res.json();
      return { rows, nextCursor: next, isLastBlock: last };
    },
  },
});
api.on('endOfDataReached', ({ totalCount }) => announce('All rows loaded'));`;

const TOTAL = 2350;
const VISIBLE = 10;

export default {
  featureId: 'GRID-A04-F04',
  title: 'Infinite scroll blocks with unknown total',
  description:
    'Load fixed-size blocks from a feed with no total and detect the end of data.',
  expectedBehavior:
    'The scroll area covers loaded rows plus a growth zone. Scrolling near the bottom loads the next block. When a short block or an explicit last-block flag arrives, the row count becomes exact, the growth zone is removed and endOfDataReached fires once.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'blockSize',
      description: 'Aligns every request to blocks of this size.',
    },
    {
      kind: 'Option',
      name: 'infiniteGrowthRows',
      description: 'Rows added to the scroll area while the total is unknown.',
    },
    {
      kind: 'Property',
      name: 'WindowResult.isLastBlock',
      description: 'Marks the final block.',
    },
    {
      kind: 'Property',
      name: 'WindowRequest.cursor',
      description: "The previous block's nextCursor.",
    },
    {
      kind: 'Event',
      name: 'endOfDataReached',
      description: 'Fires once when the end of data is known.',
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
    const field = (
      label: string,
      options: readonly (readonly [string, string])[],
      value: string,
    ) => {
      const el = doc.createElement('select');
      for (const [name, v] of options) el.add(new Option(name, v));
      el.value = value;
      const wrap = doc.createElement('label');
      wrap.append(label + ' ', el);
      return { el, wrap };
    };
    const size = field(
      'Block size',
      [
        ['25', '25'],
        ['100', '100'],
        ['500', '500'],
      ],
      '100',
    );
    const signal = field(
      'End signalling',
      [
        ['short block', 'short'],
        ['explicit isLastBlock', 'flag'],
      ],
      'short',
    );
    const style = field(
      'Pagination style',
      [
        ['offset', 'offset'],
        ['cursor', 'cursor'],
      ],
      'offset',
    );
    const status = doc.createElement('output');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Data status');
    const events = doc.createElement('p');
    events.setAttribute('role', 'status');
    events.setAttribute('aria-label', 'End events');
    const live = doc.createElement('p');
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    live.setAttribute('aria-label', 'Announcements');
    const log = doc.createElement('ol');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Request log');
    const gridEl = doc.createElement('div');
    gridEl.setAttribute('role', 'grid');
    gridEl.setAttribute('aria-label', 'Activity feed');

    let grid = createGrid<Row>({ rows: [], columns: [] });
    let top = 0;
    let loadedMax = 0;
    let endCount = 0;

    const refresh = () => {
      const total = grid.getTotalCount();
      const kind = grid.getCountKind();
      gridEl.setAttribute('aria-rowcount', String(ariaRowCount(total, kind)));
      status.value =
        kind === 'exact' && total !== undefined
          ? `All rows loaded: ${total}`
          : `Loaded ${loadedMax} rows`;
      events.textContent = `endOfDataReached fired ${endCount} time${endCount === 1 ? '' : 's'}`;
      const header = doc.createElement('div');
      header.setAttribute('role', 'row');
      for (const name of ['Event', 'Summary']) {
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
          ? [String(data.id), data.summary]
          : ['Loading…', 'Loading…'];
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
      grid.requestWindow(top, top + VISIBLE);
      refresh();
    };
    const moveTo = (next: number) => {
      const total = grid.getTotalCount();
      const max = total === undefined ? next : Math.max(0, total - VISIBLE);
      top = Math.max(0, Math.min(next, max));
      load();
    };
    const mount = () => {
      grid.dispose();
      const blockSize = Number(size.el.value);
      const cursorMode = style.el.value === 'cursor';
      const flag = signal.el.value === 'flag';
      const instance = createGrid<Row>({
        rows: [],
        columns: [
          { id: 'id', field: 'id' },
          { id: 'summary', field: 'summary' },
        ],
        batching: 'sync',
        rowModel: 'remote',
        blockSize,
        infiniteGrowthRows: blockSize,
        remoteSource: {
          fetchWindow: (request) => {
            const line = doc.createElement('li');
            line.textContent = `#${request.requestId}: startIndex ${request.startIndex}, endIndex ${request.endIndex}, cursor ${String(request.cursor ?? 'none')}`;
            log.append(line);
            return new Promise<WindowResult<Row>>((resolve, reject) => {
              setTimeout(() => {
                if (cursorMode) {
                  const expected =
                    request.startIndex === 0
                      ? undefined
                      : `c${request.startIndex}`;
                  if (request.cursor !== expected) {
                    reject(new Error('Cursor expired'));
                    return;
                  }
                }
                const rows: Row[] = [];
                for (
                  let i = request.startIndex;
                  i < Math.min(request.endIndex, TOTAL);
                  i++
                )
                  rows.push({ id: i + 1, summary: `Activity ${i + 1}` });
                resolve({
                  rows,
                  ...(cursorMode && { nextCursor: `c${request.endIndex}` }),
                  ...(flag &&
                    request.endIndex >= TOTAL && { isLastBlock: true }),
                });
              }, 20);
            });
          },
        },
      });
      grid = instance;
      top = 0;
      loadedMax = 0;
      endCount = 0;
      live.textContent = '';
      log.replaceChildren();
      instance.on('remoteWindowLoaded', (event) => {
        loadedMax = Math.max(loadedMax, event.startIndex + event.rowCount);
        refresh();
      });
      instance.on('remoteWindowFailed', refresh);
      instance.on('endOfDataReached', () => {
        endCount++;
        live.textContent = 'All rows loaded';
        refresh();
      });
      load();
    };
    for (const control of [size, signal, style])
      control.el.addEventListener('change', mount);
    target.append(
      size.wrap,
      signal.wrap,
      style.wrap,
      action(doc, 'Scroll to bottom', () =>
        moveTo(Math.max(0, grid.getScrollableRowCount() - VISIBLE)),
      ),
      action(doc, 'Jump to index 1,000', () => moveTo(1000)),
      status,
      events,
      live,
      gridEl,
      log,
    );
    mount();
  },
} satisfies Example;
