import { GridConfigError, type GridApi } from './create-grid.js';

export type PaginationPosition = 'top' | 'bottom' | 'both';

export interface PageChanged {
  readonly pageIndex: number;
  readonly pageSize: number;
  readonly pageCount: number;
}

export interface PaginationOptions {
  /** Defaults to false. */
  readonly pagination?: boolean;
  /** Defaults to 25. */
  readonly paginationPageSize?: number;
  /** Defaults to 'bottom'. */
  readonly paginationPosition?: PaginationPosition;
  /** Initial zero-based page index. Defaults to 0. */
  readonly pageIndex?: number;
  readonly onPageChange?: (event: PageChanged) => void;
  /** Sizes offered by the selector. Defaults to 10, 25, 50, 100. Invalid entries are dropped with a warning. */
  readonly paginationPageSizeOptions?: readonly number[];
  /** Show the page size selector. Defaults to true. */
  readonly paginationPageSizeSelector?: boolean;
  /** Keep the first visible row in view when the size changes. Defaults to true. */
  readonly preserveAnchorRow?: boolean;
  readonly onPageSizeChange?: (event: PageSizeChanged) => void;
  readonly onWarning?: (message: string) => void;
  /** Fires once per state change with the previous state, the next state and the source. */
  readonly onPaginationStateChange?: (event: PaginationStateChange) => void;
}

export interface PageSizeChanged {
  readonly previousSize: number;
  readonly pageSize: number;
  readonly pageIndex: number;
}

/** Origin of a pagination change. */
export type PaginationSource = 'api' | 'ui';

/** Immutable snapshot of the pagination state. `pageIndex` is zero-based. */
export interface PaginationState {
  readonly enabled: boolean;
  readonly pageIndex: number;
  readonly pageSize: number;
  readonly totalRows: number;
  readonly totalPages: number;
}

export interface PaginationStateChange {
  readonly previous: PaginationState;
  readonly next: PaginationState;
  readonly source: PaginationSource;
}

export interface PagerState {
  readonly visible: boolean;
  readonly position: PaginationPosition;
  /** For example 'Rows 1–25 of 500'. */
  readonly rangeLabel: string;
  /** For example 'Page 1 of 20', or 'Page 0 of 0' when empty. */
  readonly pageLabel: string;
  readonly canFirst: boolean;
  readonly canPrevious: boolean;
  readonly canNext: boolean;
  readonly canLast: boolean;
  /** Sizes for the 'Rows per page' selector. */
  readonly pageSizeOptions: readonly number[];
  /** True when the selector should render (enabled, selector on, more than one option). */
  readonly pageSizeSelectorVisible: boolean;
  readonly pageSizeLabel: string;
}

export interface Pagination {
  isPaginationEnabled(): boolean;
  setPagination(enabled: boolean): void;
  getPageSize(): number;
  /** Changes the size. With anchor preservation the page containing the first visible row is shown. */
  setPageSize(size: number, source?: PaginationSource): void;
  getPageSizeOptions(): readonly number[];
  setPageSizeOptions(options: readonly number[]): void;
  isPageSizeSelectorVisible(): boolean;
  setPageSizeSelector(show: boolean): void;
  setPreserveAnchorRow(preserve: boolean): void;
  /** Polite live-region text of the last size change. */
  getPageSizeAnnouncement(): string;
  getPaginationPosition(): PaginationPosition;
  setPaginationPosition(position: PaginationPosition): void;
  /** Zero-based, clamped to the existing pages. */
  getPageIndex(): number;
  setPageIndex(index: number): void;
  getPageCount(): number;
  first(): void;
  previous(): void;
  next(): void;
  last(): void;
  getPager(): PagerState;
  /** Frozen snapshot: zero-based pageIndex, pageSize, totalRows and totalPages. */
  getState(): PaginationState;
  /** Goes to a zero-based page index. Out-of-range values are clamped. */
  goToPage(pageIndex: number, source?: PaginationSource): void;
  dispose(): void;
}

const positions: readonly string[] = ['top', 'bottom', 'both'];

/** Opt-in client-side pagination over the grid row model. */
export function createPagination<TRow extends object>(
  api: GridApi<TRow>,
  options: PaginationOptions = {},
): Pagination {
  const checkSize = (v: unknown) => {
    if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < 1)
      throw new GridConfigError(
        'paginationPageSize',
        'expected a positive safe integer',
      );
  };
  const checkIndex = (v: unknown) => {
    if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < 0)
      throw new GridConfigError(
        'pageIndex',
        'expected a non-negative safe integer',
      );
  };
  const checkPosition = (v: string) => {
    if (!positions.includes(v))
      throw new GridConfigError(
        'paginationPosition',
        'expected "top", "bottom" or "both"',
      );
  };
  let enabled = options.pagination === true;
  let size = options.paginationPageSize ?? 25;
  let position: PaginationPosition = options.paginationPosition ?? 'bottom';
  let index = options.pageIndex ?? 0;
  checkSize(size);
  checkIndex(index);
  checkPosition(position);
  let disposed = false;
  let last: string | undefined;
  let selector = options.paginationPageSizeSelector !== false;
  let preserve = options.preserveAnchorRow !== false;
  let announcement = '';
  let origin: PaginationSource = 'api';
  const warn = (message: string) => {
    if (options.onWarning) options.onWarning(message);
    else console.warn(message);
  };
  const normalizeOptions = (given: readonly number[] | undefined) => {
    let list: number[] = [];
    if (given !== undefined) {
      if (!Array.isArray(given)) {
        warn('paginationPageSizeOptions: expected an array, using defaults');
      } else {
        for (const v of given as readonly unknown[]) {
          if (typeof v === 'number' && Number.isSafeInteger(v) && v > 0) {
            if (!list.includes(v)) list.push(v);
          } else
            warn(
              `paginationPageSizeOptions: ignored invalid option ${String(v)}`,
            );
        }
      }
    }
    if (!list.length) list = [10, 25, 50, 100];
    if (!list.includes(size)) {
      list.push(size);
      list.sort((a, b) => a - b);
    }
    return list;
  };
  let sizeOptions = normalizeOptions(options.paginationPageSizeOptions);

  const count = () => {
    const rows = api.getRowCount();
    return rows === 0 ? 0 : Math.ceil(rows / size);
  };
  const clamp = (i: number) =>
    Math.min(Math.max(i, 0), Math.max(0, count() - 1));

  const syncCore = (): void => {
    if (disposed || api.isDisposed()) return;
    index = clamp(index);
    const current = api.getState().query.pipeline;
    const before =
      current.pageSize === undefined
        ? ''
        : `${current.pageSize}:${current.pageIndex ?? 0}`;
    const rest: Record<string, unknown> = { ...current };
    delete rest.pageSize;
    delete rest.pageIndex;
    const wanted = enabled ? `${size}:${index}` : '';
    if (before !== wanted)
      api.setPipeline(
        enabled ? { ...rest, pageSize: size, pageIndex: index } : rest,
      );
    const signature = `${enabled}:${size}:${index}`;
    if (signature !== last) {
      const first = last === undefined;
      last = signature;
      if (!first && enabled) {
        try {
          options.onPageChange?.({
            pageIndex: index,
            pageSize: size,
            pageCount: count(),
          });
        } catch (error) {
          console.error(error);
        }
      }
    }
  };

  const stateOf = (): PaginationState =>
    Object.freeze({
      enabled,
      pageIndex: clamp(index),
      pageSize: size,
      totalRows: api.getRowCount(),
      totalPages: count(),
    });
  let lastState: PaginationState | undefined;
  const emitState = (): void => {
    if (disposed || api.isDisposed()) return;
    const next = stateOf();
    const previous = lastState;
    const source = origin;
    origin = 'api';
    lastState = next;
    if (!previous || JSON.stringify(previous) === JSON.stringify(next)) return;
    try {
      options.onPaginationStateChange?.({ previous, next, source });
    } catch (error) {
      console.error(error);
    }
  };
  const sync = (): void => {
    syncCore();
    emitState();
  };
  lastState = stateOf();
  const off = api.subscribe((s) => s.version, sync);
  const ctl: Pagination = {
    isPaginationEnabled: () => enabled,
    setPagination(v) {
      enabled = v;
      sync();
    },
    getPageSize: () => size,
    setPageSize(v, source = 'api') {
      checkSize(v);
      if (v === size) return;
      origin = source;
      const previousSize = size;
      const anchor = clamp(index) * previousSize;
      size = v;
      index = preserve ? Math.floor(anchor / v) : 0;
      announcement = `Rows per page set to ${v}`;
      sync();
      try {
        options.onPageSizeChange?.({
          previousSize,
          pageSize: v,
          pageIndex: clamp(index),
        });
      } catch (error) {
        console.error(error);
      }
    },
    getPageSizeOptions: () => sizeOptions,
    setPageSizeOptions(list) {
      sizeOptions = normalizeOptions(list);
    },
    isPageSizeSelectorVisible: () =>
      enabled && selector && sizeOptions.length > 1,
    setPageSizeSelector(show) {
      selector = show;
    },
    setPreserveAnchorRow(value) {
      preserve = value;
    },
    getPageSizeAnnouncement: () => announcement,
    getPaginationPosition: () => position,
    setPaginationPosition(v) {
      checkPosition(v);
      position = v;
    },
    getPageIndex: () => clamp(index),
    setPageIndex(v) {
      checkIndex(v);
      index = v;
      sync();
    },
    getPageCount: () => count(),
    getState: () => stateOf(),
    goToPage(n, source = 'api') {
      if (typeof n !== 'number' || Number.isNaN(n))
        throw new GridConfigError('pageIndex', 'expected a number');
      index = clamp(Math.trunc(n));
      origin = source;
      sync();
    },
    first: () => ctl.setPageIndex(0),
    previous: () => ctl.setPageIndex(Math.max(0, ctl.getPageIndex() - 1)),
    next: () => ctl.setPageIndex(ctl.getPageIndex() + 1),
    last: () => ctl.setPageIndex(Math.max(0, count() - 1)),
    getPager() {
      const total = api.getRowCount();
      const pages = count();
      const at = clamp(index);
      const from = total === 0 ? 0 : at * size + 1;
      const to = Math.min(total, (at + 1) * size);
      return {
        visible: enabled,
        position,
        rangeLabel:
          total === 0 ? 'Rows 0 of 0' : `Rows ${from}–${to} of ${total}`,
        pageLabel: `Page ${pages === 0 ? 0 : at + 1} of ${pages}`,
        canFirst: pages > 0 && at > 0,
        canPrevious: pages > 0 && at > 0,
        canNext: pages > 0 && at < pages - 1,
        canLast: pages > 0 && at < pages - 1,
        pageSizeOptions: sizeOptions,
        pageSizeSelectorVisible: enabled && selector && sizeOptions.length > 1,
        pageSizeLabel: 'Rows per page',
      };
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      off();
    },
  };
  api.onDispose(() => ctl.dispose());
  sync();
  return ctl;
}
