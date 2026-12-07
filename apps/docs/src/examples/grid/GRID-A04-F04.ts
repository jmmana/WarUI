import {
  ariaRowCount,
  createGrid,
  type WindowResult,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountRemoteDemo } from './_demo/remote-demo.js';

interface Row {
  id: number;
  summary: string;
}

const TOTAL = 2350;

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
    let blockSize = 100;
    let flag = false;
    let cursorMode = false;
    let loadedMax = 0;
    let endCount = 0;
    let onRequest: (line: string) => void = () => undefined;
    let onChange: (ended?: boolean) => void = () => undefined;
    const build = () => {
      const cursors = cursorMode;
      const explicit = flag;
      const grid = createGrid<Row>({
        rows: [],
        columns: [
          { id: 'id', field: 'id', header: 'Event' },
          { id: 'summary', field: 'summary', header: 'Summary', width: 260 },
        ],
        batching: 'sync',
        rowModel: 'remote',
        blockSize,
        infiniteGrowthRows: blockSize,
        remoteSource: {
          fetchWindow: (request) => {
            onRequest(
              `#${request.requestId}: startIndex ${request.startIndex}, endIndex ${request.endIndex}, cursor ${String(request.cursor ?? 'none')}`,
            );
            return new Promise<WindowResult<Row>>((resolve, reject) => {
              setTimeout(() => {
                if (cursors) {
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
                  ...(cursors && { nextCursor: `c${request.endIndex}` }),
                  ...(explicit &&
                    request.endIndex >= TOTAL && { isLastBlock: true }),
                });
              }, 20);
            });
          },
        },
      });
      grid.on('remoteWindowLoaded', (event) => {
        loadedMax = Math.max(loadedMax, event.startIndex + event.rowCount);
        onChange();
      });
      grid.on('endOfDataReached', () => {
        endCount++;
        onChange(true);
      });
      return grid;
    };
    let grid = build();
    const remote = mountRemoteDemo(target, grid, {
      label: 'Activity feed',
      hideStatus: true,
      request: (instance, top, visible) =>
        instance.requestWindow(top, top + visible),
    });
    const { demo } = remote;
    const aria = demo.stat('aria-rowcount');
    const status = demo.output('Data status', '', 'Feed');
    const events = demo.output('End events', '', 'Events');
    const live = demo.output('Announcements', '', 'Screen reader');
    const log = demo.log('Request log', 'Requests');
    const update = () => {
      const total = grid.getTotalCount();
      const kind = grid.getCountKind();
      aria.set(String(ariaRowCount(total, kind)));
      status.value =
        kind === 'exact' && total !== undefined
          ? `All rows loaded: ${total}`
          : `Loaded ${loadedMax} rows`;
      events.value = `endOfDataReached fired ${endCount} time${endCount === 1 ? '' : 's'}`;
    };
    onRequest = (line) => log.add(line);
    onChange = (ended) => {
      if (ended) live.value = 'All rows loaded';
      update();
    };
    const mount = () => {
      const previous = grid;
      loadedMax = 0;
      endCount = 0;
      live.value = '';
      log.clear();
      grid = build();
      remote.useGrid(grid);
      previous.dispose();
      update();
    };
    demo.select(
      'Block size',
      [
        ['25', '25'],
        ['100', '100'],
        ['500', '500'],
      ],
      (value) => {
        blockSize = Number(value);
        mount();
      },
      String(blockSize),
    );
    demo.select(
      'End signalling',
      [
        ['short', 'short block'],
        ['flag', 'explicit isLastBlock'],
      ],
      (value) => {
        flag = value === 'flag';
        mount();
      },
    );
    demo.select(
      'Pagination style',
      [
        ['offset', 'offset'],
        ['cursor', 'cursor'],
      ],
      (value) => {
        cursorMode = value === 'cursor';
        mount();
      },
    );
    demo.button('Scroll to bottom', () =>
      remote.scrollTo(
        Math.max(0, grid.getScrollableRowCount() - remote.visibleCount()),
      ),
    );
    demo.button('Jump to index 1,000', () => {
      // The feed is shorter than the target: ask the engine for it directly.
      grid.requestWindow(1000, 1000 + remote.visibleCount());
      remote.scrollTo(1000);
    });
    update();
    remote.load();
  },
} satisfies Example;
