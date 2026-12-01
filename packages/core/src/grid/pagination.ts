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
}

export interface Pagination {
  isPaginationEnabled(): boolean;
  setPagination(enabled: boolean): void;
  getPageSize(): number;
  setPageSize(size: number): void;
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

  const count = () => {
    const rows = api.getRowCount();
    return rows === 0 ? 0 : Math.ceil(rows / size);
  };
  const clamp = (i: number) =>
    Math.min(Math.max(i, 0), Math.max(0, count() - 1));

  const sync = (): void => {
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

  const off = api.subscribe((s) => s.version, sync);
  const ctl: Pagination = {
    isPaginationEnabled: () => enabled,
    setPagination(v) {
      enabled = v;
      sync();
    },
    getPageSize: () => size,
    setPageSize(v) {
      checkSize(v);
      size = v;
      sync();
    },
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
