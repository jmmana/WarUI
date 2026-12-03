import { GridConfigError, type GridApi } from './create-grid.js';

export interface AriaCountsOptions {
  /** Full logical number of data rows, for example a server total. Defaults to the grid row count. */
  readonly totalRowCount?: number;
  /** When true aria-rowcount is -1. Defaults to false. */
  readonly rowCountUnknown?: boolean;
  /** Add header row levels to aria-rowcount. Defaults to true. */
  readonly ariaRowCountIncludesHeaders?: boolean;
  /** Number of header row levels. Defaults to 1. */
  readonly headerRowLevels?: number;
  /** Footer or summary rows rendered inside the grid. Defaults to 0. */
  readonly footerRows?: number;
  /** Detail rows rendered inside the grid. Defaults to 0. */
  readonly detailRows?: number;
  readonly onRowCountChange?: (event: RowCountChange) => void;
}

/** Payload of `rowCountChange`. */
export interface RowCountChange {
  readonly previous: number;
  readonly next: number;
  readonly colCount: number;
}

export interface AriaCounts {
  /** Value for aria-rowcount: data rows plus rows rendered in the grid, or -1 when unknown. */
  getAriaRowCount(): number;
  /** Value for aria-colcount: visible leaf columns. */
  getAriaColCount(): number;
  setTotalRowCount(count: number | undefined): void;
  setRowCountUnknown(unknown: boolean): void;
  setHeaderRowLevels(levels: number): void;
  setFooterRows(rows: number): void;
  setDetailRows(rows: number): void;
  /** Writes aria-rowcount and aria-colcount to a root now and after every change. Returns a release function. */
  applyTo(root: Element): () => void;
  /** Recomputes counts after a change the grid cannot observe, such as a column toggle. */
  refresh(): void;
  dispose(): void;
}

const nonNegative = (path: string, value: unknown): number => {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0)
    throw new GridConfigError(path, 'expected a non-negative integer');
  return value;
};

/** Derives aria-rowcount and aria-colcount from the full logical dataset. */
export function createAriaCounts<TRow extends object>(
  api: GridApi<TRow>,
  options: AriaCountsOptions = {},
): AriaCounts {
  let total =
    options.totalRowCount === undefined
      ? undefined
      : nonNegative('totalRowCount', options.totalRowCount);
  let unknown = options.rowCountUnknown === true;
  const includeHeaders = options.ariaRowCountIncludesHeaders !== false;
  let headers = nonNegative('headerRowLevels', options.headerRowLevels ?? 1);
  let footers = nonNegative('footerRows', options.footerRows ?? 0);
  let details = nonNegative('detailRows', options.detailRows ?? 0);
  const roots = new Set<Element>();
  let disposed = false;

  const rows = (): number =>
    unknown
      ? -1
      : (total ?? api.getRowCount()) +
        (includeHeaders ? headers : 0) +
        footers +
        details;
  const cols = (): number => api.getColumns().filter((c) => !c.hidden).length;
  let last = rows();
  let lastCols = cols();
  const paint = () => {
    for (const root of roots) {
      root.setAttribute('aria-rowcount', String(last));
      root.setAttribute('aria-colcount', String(lastCols));
    }
  };
  const refresh = () => {
    if (disposed || api.isDisposed()) return;
    const next = rows();
    const nextCols = cols();
    const changed = next !== last || nextCols !== lastCols;
    const previous = last;
    last = next;
    lastCols = nextCols;
    paint();
    if (changed) {
      try {
        options.onRowCountChange?.({ previous, next, colCount: nextCols });
      } catch (error) {
        console.error(error);
      }
    }
  };
  const off = api.subscribe((s) => s.version, refresh);
  const ctl: AriaCounts = {
    getAriaRowCount: rows,
    getAriaColCount: cols,
    setTotalRowCount(count) {
      total =
        count === undefined ? undefined : nonNegative('totalRowCount', count);
      refresh();
    },
    setRowCountUnknown(value) {
      unknown = value;
      refresh();
    },
    setHeaderRowLevels(levels) {
      headers = nonNegative('headerRowLevels', levels);
      refresh();
    },
    setFooterRows(n) {
      footers = nonNegative('footerRows', n);
      refresh();
    },
    setDetailRows(n) {
      details = nonNegative('detailRows', n);
      refresh();
    },
    applyTo(root) {
      roots.add(root);
      last = rows();
      lastCols = cols();
      paint();
      return () => {
        roots.delete(root);
      };
    },
    refresh,
    dispose() {
      if (disposed) return;
      disposed = true;
      off();
      roots.clear();
    },
  };
  api.onDispose(() => ctl.dispose());
  return ctl;
}
