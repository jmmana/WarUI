import {
  createGrid,
  type GridApi,
  type WindowRequest,
  type WindowResult,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Product {
  id: number;
  name: string;
  price: number;
}

const TOTAL = 100000;
const VIEW = 10;
const BLOCK = 100;
const DELAY = 300;
const START = 50000;

type Mode = 'visible' | 'all' | 'purge';
type Display = 'staleWhileRevalidate' | 'placeholders';

const source = `const api = createGrid({
  rows: [], columns,
  rowModel: 'remote',
  blockSize: 100,
  refreshDisplay: 'staleWhileRevalidate',
  remoteSource: { fetchWindow },
});
api.on('remoteRefreshed', ({ mode }) => announce('Refreshed ' + mode));
api.refreshRemote({ mode: 'visible' }); // viewport now, other blocks stale
api.invalidateRange(50000, 50100);       // only overlapping blocks`;

export default {
  featureId: 'GRID-A04-F14',
  title: 'Cache invalidation and refresh',
  description:
    'Refresh visible blocks, purge the cache or invalidate a range without losing scroll position or focus.',
  expectedBehavior:
    'Under stale-while-revalidate the old prices stay visible with a refreshing status, then changed cells flash. Purge clears all blocks but keeps the scroll index and refetches. Focus stays on the same row.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'refreshRemote',
      description: 'Refreshes visible blocks, all blocks or purges the cache.',
    },
    {
      kind: 'Method',
      name: 'invalidateRange',
      description: 'Marks a row range stale and refetches the part in view.',
    },
    {
      kind: 'Method',
      name: 'invalidateGroup',
      description: 'Invalidates the rows of a group path.',
    },
    {
      kind: 'Option',
      name: 'refreshDisplay',
      description: 'staleWhileRevalidate or placeholders.',
    },
    {
      kind: 'Event',
      name: 'remoteRefreshed',
      description: 'Fires once a refresh has settled.',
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
    let version = 0;
    const fetchWindow = (request: WindowRequest) => {
      const v = version;
      return new Promise<WindowResult<Product>>((resolve, reject) => {
        const timer = setTimeout(() => {
          const end = Math.min(request.endIndex, TOTAL);
          resolve({
            rows: Array.from(
              { length: Math.max(0, end - request.startIndex) },
              (_, i) => {
                const index = request.startIndex + i;
                return {
                  id: index + 1,
                  name: `Product ${index + 1}`,
                  price: 10 + (index % 7) + v,
                };
              },
            ),
            totalCount: TOTAL,
          });
        }, DELAY);
        request.signal.addEventListener('abort', () => {
          clearTimeout(timer);
          reject(new Error('Aborted'));
        });
      });
    };
    const grid: GridApi<Product> = createGrid<Product>({
      rows: [],
      columns: [
        { id: 'id', field: 'id', header: 'Id' },
        { id: 'name', field: 'name', header: 'Name', width: 220 },
        { id: 'price', field: 'price', header: 'Price' },
      ],
      rowModel: 'remote',
      blockSize: BLOCK,
      remoteSource: { fetchWindow },
    });

    // Every index of the dataset has a row: loaded data, or a stand-in.
    const stub = { id: '', name: 'Loading\u2026', price: '' };
    const stubs = Array.from(
      { length: TOTAL },
      () => ({ ...stub }) as unknown as Product,
    );
    const shown = new Map<number, number>();
    const changed = new Set<number>();
    const demo = mountGridDemo<Product>(target, {
      grid,
      label: 'Products',
      hideStatus: true,
      selection: 'none',
      getRows: () =>
        stubs.map((row, i) => grid.getRemoteRowNode(i).data ?? row),
      rowId: (_row, index) => String(index),
      renderCell: (host: HTMLElement, row: Product, columnId: string) => {
        if (columnId !== 'price' || !changed.has(row.id)) return false;
        const mark = doc.createElement('mark');
        mark.dataset['changed'] = 'true';
        mark.textContent = String(row.price);
        host.append(mark);
        return true;
      },
    });
    const status = demo.output('Refresh status', '', 'Refresh');

    let activity: 'refresh' | 'range' | undefined;
    let message = 'Up to date';
    let mode: Mode = 'visible';
    let display: Display = 'staleWhileRevalidate';
    const scroller = demo.view.gridElement;
    const firstVisible = () => {
      const row = scroller.querySelector<HTMLElement>('[data-row]');
      return Math.round(scroller.scrollTop / (row?.offsetHeight || 34));
    };
    const update = () => {
      const busy = grid.isRemoteLoading() || grid.isRemoteRefreshing();
      if (!busy && activity) {
        if (activity === 'range') message = 'Range refreshed';
        activity = undefined;
      }
      status.value = busy
        ? activity
          ? 'Refreshing\u2026'
          : 'Loading\u2026'
        : message;
    };
    const load = () => {
      const first = firstVisible();
      grid.requestWindow(first, Math.min(TOTAL, first + VIEW + 1));
    };
    const render = () => {
      const first = firstVisible();
      for (let i = first; i < Math.min(TOTAL, first + VIEW + 1); i++) {
        const data = grid.getRemoteRowNode(i).data;
        if (!data) continue;
        const before = shown.get(i);
        if (before !== undefined && before !== data.price) {
          changed.add(data.id);
          setTimeout(() => {
            if (changed.delete(data.id)) demo.refresh();
          }, 800);
        }
        shown.set(i, data.price);
      }
      demo.refresh();
    };
    grid.on('remoteWindowLoaded', () => {
      render();
      queueMicrotask(update);
    });
    grid.on('remoteWindowFailed', () => {
      render();
      queueMicrotask(update);
    });
    grid.on('remoteRefreshed', ({ mode: done }) => {
      message = `Refreshed (${done})`;
      update();
    });

    demo.select(
      'Refresh mode',
      [
        ['visible', 'Visible blocks'],
        ['all', 'All loaded blocks'],
        ['purge', 'Purge cache'],
      ],
      (value) => {
        mode = value as Mode;
      },
    );
    demo.select(
      'Display while refreshing',
      [
        ['staleWhileRevalidate', 'Stale while revalidate'],
        ['placeholders', 'Placeholders'],
      ],
      (value) => {
        display = value as Display;
      },
    );
    demo.button('Server mutates prices', () => {
      version++;
    });
    demo.button('Refresh', () => {
      activity = 'refresh';
      grid.refreshRemote({ mode, display });
      update();
      queueMicrotask(render);
    });
    demo.button('Invalidate rows 50,000-50,099', () => {
      activity = 'range';
      grid.invalidateRange(START, START + BLOCK, { display });
      render();
      update();
    });
    scroller.addEventListener('scroll', () => {
      load();
      update();
    });

    demo.view.scrollToRow(START);
    load();
    render();
    update();
  },
} satisfies Example;
