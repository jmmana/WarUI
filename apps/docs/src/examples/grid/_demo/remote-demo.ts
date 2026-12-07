/**
 * Shows a remote-row-model grid (`rowModel: 'remote'`) through the real demo view.
 * The view gets a sliding window of the dataset: loaded rows are real rows,
 * indices that are not loaded yet are "Loading…" placeholder rows. Scrolling
 * requests the windows the engine needs, exactly like a server-backed grid.
 */
import { computeWindow, type GridApi } from '@warlockcode/warui-core';
import { mountGridDemo, type GridDemo, type GridDemoOptions } from './index.js';

const EVENTS = [
  'remoteWindowLoaded',
  'remoteWindowFailed',
  'blockEvicted',
  'totalCountChanged',
  'endOfDataReached',
] as const;

export interface RemoteDemoOptions<TRow extends object> extends Omit<
  GridDemoOptions<TRow>,
  'grid' | 'getRows' | 'rowId'
> {
  /** Stand-in row for an index that is not loaded. Defaults to 'Loading…' cells. */
  readonly placeholder?: (index: number) => TRow;
  /** Rows requested beyond the viewport on each side. Defaults to 20. */
  readonly buffer?: number;
  /** Most rows the view holds at once; huge datasets slide a window of this size. Defaults to 2000. */
  readonly span?: number;
  /** Row count the view should size to. Defaults to `grid.getScrollableRowCount()`. */
  readonly count?: (grid: GridApi<TRow>) => number;
  /** Asks the engine for rows. Defaults to one window around the viewport. */
  readonly request?: (
    grid: GridApi<TRow>,
    top: number,
    visible: number,
    total: number,
  ) => void;
  /** Row id for a loaded row. Defaults to its absolute index. */
  readonly rowId?: (row: TRow, index: number) => string;
}

export interface RemoteDemo<TRow extends object> {
  readonly demo: GridDemo<TRow>;
  /** Absolute index of the first visible row. */
  topIndex(): number;
  /** Rows that fit in the viewport. */
  visibleCount(): number;
  /** Scrolls so that `index` is the first visible row and loads around it. */
  scrollTo(index: number): void;
  /** Requests the windows for the current viewport. */
  load(): void;
  /** Shows a rebuilt grid and loads it from the top. */
  useGrid(next: GridApi<TRow>): void;
  /** Redraws the rows from the engine. */
  refresh(): void;
}

export function mountRemoteDemo<TRow extends object>(
  target: HTMLElement,
  grid: GridApi<TRow>,
  options: RemoteDemoOptions<TRow> = {},
): RemoteDemo<TRow> {
  const buffer = options.buffer ?? 20;
  const span = options.span ?? 2000;
  const rowHeight = 34;
  let base = 0;
  let current = grid;
  let stubs: TRow[] = [];
  // Positions without data in the last read. Reading them again would disturb the
  // engine's least-recently-used block order.
  const loading = new Set<number>();
  let detach: (() => void)[] = [];
  let timer = 0;

  const totalOf = () => {
    try {
      return Math.max(
        0,
        options.count
          ? options.count(current)
          : current.getScrollableRowCount(),
      );
    } catch {
      return 0;
    }
  };
  const stubFor = (index: number): TRow => {
    if (options.placeholder) return options.placeholder(index);
    const row: Record<string, unknown> = {};
    for (const column of current.getColumns())
      row[column.field ? String(column.field) : column.id] = 'Loading…';
    return row as TRow;
  };
  const getRows = (): readonly TRow[] => {
    const total = totalOf();
    const length = Math.max(0, Math.min(span, total - base));
    if (stubs.length < length) {
      const extra: TRow[] = [];
      for (let i = stubs.length; i < length; i++) extra.push(stubFor(i));
      stubs = stubs.concat(extra);
    }
    const rows: TRow[] = [];
    loading.clear();
    for (let i = 0; i < length; i++) {
      const row = current.getRemoteRow(base + i);
      if (row === undefined) loading.add(i);
      rows.push(row ?? (stubs[i] as TRow));
    }
    return rows;
  };

  const demo = mountGridDemo<TRow>(target, {
    selection: 'none',
    editable: [],
    ...options,
    grid,
    getRows,
    rowId: options.rowId
      ? options.rowId
      : (_row, index) => String(base + index),
  });

  const frame = () => demo.view.gridElement;
  const topIndex = () =>
    base + Math.max(0, Math.floor(frame().scrollTop / rowHeight));
  const visibleCount = () =>
    Math.max(1, Math.ceil((frame().clientHeight || 400) / rowHeight) - 1);

  const load = () => {
    const total = totalOf();
    const top = topIndex();
    const visible = visibleCount();
    if (options.request) options.request(current, top, visible, total);
    else {
      const known =
        current.getCountKind() === 'estimate'
          ? undefined
          : current.getTotalCount();
      const { startIndex, endIndex } = computeWindow(
        top,
        top + visible - 1,
        buffer,
        known,
      );
      if (endIndex > startIndex) current.requestWindow(startIndex, endIndex);
    }
  };
  // The view only holds a window of rows: report the dataset's own row count
  // and mark the rows that are still loading.
  const describe = () => {
    const el = frame();
    const total = current.getTotalCount();
    const count = String(
      current.getCountKind() === 'exact' && total !== undefined
        ? total + 1
        : -1,
    );
    if (el.getAttribute('aria-rowcount') !== count)
      el.setAttribute('aria-rowcount', count);
    for (const row of el.querySelectorAll<HTMLElement>('[data-row]')) {
      const index = Number(row.dataset['row']);
      const busy = loading.has(index);
      if (busy !== row.hasAttribute('aria-busy')) {
        if (busy) row.setAttribute('aria-busy', 'true');
        else row.removeAttribute('aria-busy');
      }
    }
  };
  new MutationObserver(describe).observe(frame(), {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['aria-rowcount', 'data-row'],
  });
  const refresh = () => {
    demo.refresh();
    describe();
  };
  const slide = () => {
    const total = totalOf();
    if (total <= span) return;
    const top = topIndex();
    const rel = top - base;
    const margin = 40;
    let next = base;
    if (rel > span - visibleCount() - margin && base + span < total)
      next = Math.min(total - span, base + Math.floor(span / 2));
    else if (rel < margin && base > 0)
      next = Math.max(0, base - Math.floor(span / 2));
    if (next === base) return;
    base = next;
    stubs = [];
    demo.refresh();
    frame().scrollTop = (top - base) * rowHeight;
  };
  const onScroll = () => {
    if (timer) return;
    timer = window.setTimeout(() => {
      timer = 0;
      slide();
      load();
    }, 30);
  };
  frame().addEventListener('scroll', onScroll);

  const attach = (instance: GridApi<TRow>) => {
    for (const stop of detach) stop();
    detach = [];
    for (const name of EVENTS) {
      const off = instance.on(name, refresh) as unknown;
      if (typeof off === 'function') detach.push(off as () => void);
    }
  };
  attach(grid);

  return {
    demo,
    topIndex,
    visibleCount,
    load,
    refresh,
    scrollTo(index) {
      const total = totalOf();
      const clamped = Math.max(0, Math.min(index, Math.max(0, total - 1)));
      if (clamped < base || clamped >= base + span - visibleCount()) {
        base = Math.max(
          0,
          Math.min(clamped - Math.floor(span / 4), Math.max(0, total - span)),
        );
        stubs = [];
        demo.refresh();
      }
      frame().scrollTop = (clamped - base) * rowHeight;
      load();
      refresh();
    },
    useGrid(next) {
      current = next;
      base = 0;
      stubs = [];
      attach(next);
      demo.setGrid(next);
      frame().scrollTop = 0;
      load();
      refresh();
    },
  };
}
