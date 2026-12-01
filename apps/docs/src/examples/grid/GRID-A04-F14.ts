import {
  createGrid,
  type GridApi,
  type WindowRequest,
  type WindowResult,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

interface Product {
  id: number;
  name: string;
  price: number;
}

const TOTAL = 100000;
const ROW = 24;
const VIEW = 10;
const BLOCK = 100;
const DELAY = 300;
const START = 50000;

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

type RowEl = { row: HTMLElement; cells: HTMLElement[] };
type Mode = 'visible' | 'all' | 'purge';
type Display = 'staleWhileRevalidate' | 'placeholders';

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
    const reduce =
      doc.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches ??
      false;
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
        { id: 'id', field: 'id' },
        { id: 'name', field: 'name' },
        { id: 'price', field: 'price' },
      ],
      rowModel: 'remote',
      blockSize: BLOCK,
      remoteSource: { fetchWindow },
    });

    const select = (label: string, entries: [string, string][]) => {
      const el = doc.createElement('select');
      for (const [value, text] of entries) el.add(new Option(text, value));
      const wrap = doc.createElement('label');
      wrap.append(label + ' ', el);
      return { el, wrap };
    };
    const button = (label: string, run: () => void) => {
      const el = doc.createElement('button');
      el.type = 'button';
      el.textContent = label;
      el.addEventListener('click', run);
      return el;
    };
    const mode = select('Refresh mode', [
      ['visible', 'Visible blocks'],
      ['all', 'All loaded blocks'],
      ['purge', 'Purge cache'],
    ]);
    const display = select('Display while refreshing', [
      ['staleWhileRevalidate', 'Stale while revalidate'],
      ['placeholders', 'Placeholders'],
    ]);
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Refresh status');
    const scroller = doc.createElement('div');
    scroller.setAttribute('role', 'grid');
    scroller.setAttribute('aria-label', 'Products');
    scroller.setAttribute('aria-rowcount', String(TOTAL));
    scroller.style.cssText = `height:${VIEW * ROW}px;overflow:auto;position:relative;border:1px solid #8886`;
    const spacer = doc.createElement('div');
    spacer.style.cssText = `position:relative;height:${TOTAL * ROW}px`;
    scroller.append(spacer);

    const rows = new Map<number, RowEl>();
    const shown = new Map<number, string>();
    let first = START;
    let activity: 'refresh' | 'range' | undefined;
    let message = 'Up to date';

    const update = () => {
      const busy = grid.isRemoteLoading() || grid.isRemoteRefreshing();
      if (!busy && activity) {
        if (activity === 'range') message = 'Range refreshed';
        activity = undefined;
      }
      status.textContent = busy
        ? activity
          ? 'Refreshing\u2026'
          : 'Loading\u2026'
        : message;
    };
    const flash = (cell: HTMLElement) => {
      cell.dataset.changed = 'true';
      cell.style.background = '#fd04';
      if (!reduce) cell.style.transition = 'background 0.8s';
      setTimeout(() => {
        delete cell.dataset.changed;
        cell.style.background = '';
      }, 800);
    };
    const create = (index: number): RowEl => {
      const row = doc.createElement('div');
      row.setAttribute('role', 'row');
      row.setAttribute('aria-rowindex', String(index + 1));
      row.tabIndex = -1;
      row.style.cssText = `position:absolute;left:0;right:0;display:flex;top:${index * ROW}px;height:${ROW}px`;
      const cells = [0, 1, 2].map(() => {
        const cell = doc.createElement('span');
        cell.setAttribute('role', 'gridcell');
        cell.style.flex = '1';
        row.append(cell);
        return cell;
      });
      spacer.append(row);
      const entry = { row, cells };
      rows.set(index, entry);
      return entry;
    };
    const render = () => {
      const last = Math.min(TOTAL, first + VIEW + 1);
      for (const [i, el] of rows) {
        if (i < first || i >= last) {
          el.row.remove();
          rows.delete(i);
        }
      }
      for (let i = first; i < last; i++) {
        const el = rows.get(i) ?? create(i);
        const data = grid.getRemoteRowNode(i).data;
        el.row.setAttribute('aria-busy', String(!data));
        const values = data
          ? [String(data.id), data.name, String(data.price)]
          : ['', 'Loading\u2026', ''];
        values.forEach((text, c) => {
          const cell = el.cells[c];
          if (cell && cell.textContent !== text) cell.textContent = text;
        });
        const priceCell = el.cells[2];
        if (data && priceCell) {
          const price = String(data.price);
          const before = shown.get(i);
          if (before !== undefined && before !== price) flash(priceCell);
          shown.set(i, price);
        }
      }
    };
    const load = () =>
      grid.requestWindow(first, Math.min(TOTAL, first + VIEW + 1));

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

    const mutate = button('Server mutates prices', () => {
      version++;
    });
    const refresh = button('Refresh', () => {
      activity = 'refresh';
      grid.refreshRemote({
        mode: mode.el.value as Mode,
        display: display.el.value as Display,
      });
      update();
      queueMicrotask(render);
    });
    const invalidate = button('Invalidate rows 50,000-50,099', () => {
      activity = 'range';
      grid.invalidateRange(START, START + BLOCK, {
        display: display.el.value as Display,
      });
      render();
      update();
    });
    scroller.addEventListener('scroll', () => {
      first = Math.max(
        0,
        Math.min(TOTAL - 1, Math.floor(scroller.scrollTop / ROW)),
      );
      load();
      render();
      update();
    });

    target.append(
      mode.wrap,
      display.wrap,
      mutate,
      refresh,
      invalidate,
      status,
      scroller,
    );
    scroller.scrollTop = START * ROW;
    load();
    render();
    update();
  },
} satisfies Example;
