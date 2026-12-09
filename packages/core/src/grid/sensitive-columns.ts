import type { GridApi } from './create-grid.js';
import type { PersistedState } from './persisted-state.js';
import type { GridSecurityEvents } from './security-events.js';

export type SensitiveRevealMode = 'none' | 'per-cell' | 'column';

export interface SensitiveColumnConfig {
  readonly id: string;
  /** Only columns with sensitive: true are masked. Other entries are ignored. */
  readonly sensitive?: boolean;
  /**
   * Replaces the default mask. It controls exactly what leaks: returning the
   * last four digits shows those digits to everyone who can see the grid.
   */
  readonly maskFormatter?: (value: unknown) => string;
  /** Default 'per-cell'. */
  readonly revealMode?: SensitiveRevealMode;
  /** Used in accessible names, e.g. "national ID". Defaults to the id. */
  readonly label?: string;
}

export interface SensitiveRevealEvent {
  readonly columnId: string;
  /** Undefined when a whole column is revealed. */
  readonly rowId?: string;
  readonly mode: 'per-cell' | 'column';
  /** Cancels the reveal. Returning false from the callback does the same. */
  deny(): void;
}

export interface SensitiveColumnsOptions {
  readonly columns: readonly SensitiveColumnConfig[];
  /** Return false or call event.deny() to refuse. Use it to audit. Never receives the value. */
  readonly onSensitiveReveal?: (event: SensitiveRevealEvent) => boolean | void;
  /** Revealed values are masked again after this time. Default 30000. 0 keeps them until remask. */
  readonly revealTimeoutMs?: number;
  /** Receives polite announcements ("Revealed national ID for row Ada"). Values are never announced. */
  readonly statusElement?: HTMLElement;
  /** Emits 'sensitive-reveal' (allowed or denied) without the value. */
  readonly securityEvents?: GridSecurityEvents;
  /** Called after a cell is re-masked by timeout, remask() or scroll-out. */
  readonly onRemask?: (rowId: string | undefined, columnId: string) => void;
}

export interface ExportSensitiveOptions {
  /** Default false: sensitive columns are removed. */
  readonly includeSensitive?: boolean;
  /** With includeSensitive false: 'omit' (default) drops the column, 'mask' keeps it with masked values. */
  readonly whenExcluded?: 'omit' | 'mask';
}

export interface SensitiveColumns {
  isSensitive(columnId: string): boolean;
  /** Fixed bullets that do not reveal the length, or maskFormatter output. */
  maskValue(columnId: string, value: unknown): string;
  /** Masks group header labels for sensitive columns. */
  groupLabel(columnId: string, value: unknown): string;
  /** Renders the masked (or revealed) cell. The raw value is held in memory only, never in the DOM until revealed. */
  renderCell(
    cell: HTMLElement,
    rowId: string,
    columnId: string,
    rawValue: unknown,
    rowLabel?: string,
  ): void;
  reveal(rowId: string, columnId: string): boolean;
  remask(rowId?: string, columnId?: string): void;
  /** Re-masks cells of rows that left the viewport and forgets them. */
  onScrollOut(rowIds: Iterable<string>): void;
  isRevealed(rowId: string, columnId: string): boolean;
  /** Drops sensitive columns (default) from a column list for export, clipboard and print. */
  exportColumns<T extends { readonly id: string }>(
    columns: readonly T[],
    options?: ExportSensitiveOptions,
  ): T[];
  /** Value for export, clipboard or print: raw if included, else '' or the mask. */
  exportValue(
    columnId: string,
    value: unknown,
    options?: ExportSensitiveOptions,
  ): unknown;
  maskRowForExport<T extends object>(
    row: T,
    options?: ExportSensitiveOptions,
  ): Partial<T>;
  /** A grid facade for createCsvExport / createXlsxExport / print that applies exportColumns. */
  exportGrid<TRow extends object>(
    grid: Pick<GridApi<TRow>, 'getColumns' | 'getCellValue'>,
    options?: ExportSensitiveOptions,
  ): Pick<GridApi<TRow>, 'getColumns' | 'getCellValue'>;
  /** serializeCell for createClipboardCopy: sensitive cells copy as '' (or the mask). */
  clipboardSerializeCell(
    options?: ExportSensitiveOptions,
  ): (context: {
    readonly value: unknown;
    readonly columnId: string;
  }) => string;
  /** Removes filter values (and group expansion keys) tied to sensitive columns before saving. */
  stripPersistedState<
    S extends Omit<PersistedState, 'version'> & { version?: number },
  >(
    state: S,
    options?: { readonly groupedColumnIds?: readonly string[] },
  ): S;
  /** Sorting on raw values; the display stays masked. */
  sortRows<T>(
    rows: readonly T[],
    getValue: (row: T) => unknown,
    direction?: 'asc' | 'desc',
  ): T[];
  /** Filtering on raw values (case-insensitive contains); the display stays masked. */
  filterRows<T>(
    rows: readonly T[],
    getValue: (row: T) => unknown,
    text: string,
  ): T[];
  dispose(): void;
}

const MASK = '•••••';
const toText = (v: unknown): string => {
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'bigint')
    return v.toString();
  return v == null ? '' : JSON.stringify(v);
};
const HIDDEN_TEXT = 'hidden value';
/** Own data property, so a `__proto__` key never reaches the prototype setter. */
const put = (target: Record<string, unknown>, k: string, v: unknown) =>
  Object.defineProperty(target, k, {
    value: v,
    enumerable: true,
    writable: true,
    configurable: true,
  });

interface Registered {
  cell: HTMLElement;
  rowId: string;
  columnId: string;
  raw: unknown;
  rowLabel?: string;
}

export function createSensitiveColumns(
  options: SensitiveColumnsOptions,
): SensitiveColumns {
  const configs = new Map<string, SensitiveColumnConfig>();
  for (const c of options.columns) if (c.sensitive) configs.set(c.id, c);
  const timeoutMs = options.revealTimeoutMs ?? 30_000;
  const cells = new Map<string, Registered>();
  const revealedCells = new Set<string>();
  const revealedColumns = new Set<string>();
  const timers = new Map<string, ReturnType<typeof setTimeout>>();
  const key = (r: string, c: string) => `${c}\u0000${r}`;
  const modeOf = (c: string) => configs.get(c)?.revealMode ?? 'per-cell';
  const labelOf = (c: string) => configs.get(c)?.label ?? c;

  const maskValue = (columnId: string, value: unknown): string => {
    const config = configs.get(columnId);
    if (!config) return toText(value);
    if (config.maskFormatter) {
      try {
        return String(config.maskFormatter(value));
      } catch {
        return MASK;
      }
    }
    return MASK;
  };

  const announce = (text: string) => {
    if (options.statusElement) options.statusElement.textContent = text;
  };
  const isRevealed = (rowId: string, columnId: string) =>
    revealedColumns.has(columnId) || revealedCells.has(key(rowId, columnId));

  const paint = (item: Registered) => {
    const { cell, rowId, columnId } = item;
    const doc = cell.ownerDocument;
    cell.replaceChildren();
    if (isRevealed(rowId, columnId)) {
      const span = doc.createElement('span');
      span.textContent = toText(item.raw);
      cell.append(span);
      return;
    }
    // role=img with a label: screen readers say "hidden value" instead of the
    // bullets, without inline styles (strict CSP from F05 stays intact).
    const mask = doc.createElement('span');
    mask.textContent = maskValue(columnId, item.raw);
    mask.setAttribute('role', 'img');
    mask.setAttribute('aria-label', HIDDEN_TEXT);
    cell.append(mask);
    if (modeOf(columnId) !== 'none') {
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = 'Reveal';
      button.setAttribute(
        'aria-label',
        `Reveal ${labelOf(columnId)} for row ${item.rowLabel ?? rowId}`,
      );
      button.addEventListener('click', () => {
        if (!api.reveal(rowId, columnId)) return;
        // The button is gone after a reveal: keep keyboard focus in the cell.
        const shown = cell.querySelector('span');
        if (shown) {
          shown.setAttribute('tabindex', '-1');
          shown.focus();
        }
      });
      cell.append(button);
    }
  };

  const repaintColumn = (columnId: string) => {
    for (const item of cells.values())
      if (item.columnId === columnId) paint(item);
  };
  const clearTimer = (k: string) => {
    const t = timers.get(k);
    if (t !== undefined) clearTimeout(t);
    timers.delete(k);
  };
  const schedule = (k: string, fn: () => void) => {
    clearTimer(k);
    if (timeoutMs > 0) timers.set(k, setTimeout(fn, timeoutMs));
  };

  const remaskCell = (rowId: string, columnId: string) => {
    const k = key(rowId, columnId);
    clearTimer(k);
    if (!revealedCells.delete(k)) return;
    const item = cells.get(k);
    if (item) paint(item);
    announce(`Masked ${labelOf(columnId)} for row ${item?.rowLabel ?? rowId}`);
    options.onRemask?.(rowId, columnId);
  };
  const remaskColumn = (columnId: string) => {
    clearTimer(`col\u0000${columnId}`);
    if (!revealedColumns.delete(columnId)) return;
    repaintColumn(columnId);
    announce(`Masked ${labelOf(columnId)} column`);
    options.onRemask?.(undefined, columnId);
  };

  const api: SensitiveColumns = {
    isSensitive: (c) => configs.has(c),
    maskValue,
    groupLabel: (c, v) => maskValue(c, v),
    renderCell(cell, rowId, columnId, rawValue, rowLabel) {
      const item: Registered = {
        cell,
        rowId,
        columnId,
        raw: rawValue,
        rowLabel,
      };
      if (!configs.has(columnId)) {
        cell.textContent = toText(rawValue);
        return;
      }
      cells.set(key(rowId, columnId), item);
      paint(item);
    },
    reveal(rowId, columnId) {
      if (!configs.has(columnId)) return false;
      const mode = modeOf(columnId);
      if (mode === 'none') return false;
      const item = cells.get(key(rowId, columnId));
      if (!item) return false;
      if (isRevealed(rowId, columnId)) return true;
      let denied = false;
      const event: SensitiveRevealEvent = {
        columnId,
        rowId: mode === 'column' ? undefined : rowId,
        mode,
        deny: () => {
          denied = true;
        },
      };
      let result: boolean | void = undefined;
      try {
        result = options.onSensitiveReveal?.(event);
      } catch {
        denied = true;
      }
      if (result === false) denied = true;
      options.securityEvents?.emit('sensitive-reveal', {
        columnId,
        mode,
        reason: denied ? 'denied' : 'allowed',
        ...(mode === 'per-cell' ? { rowId } : {}),
      });
      if (denied) {
        announce(`Reveal denied for ${labelOf(columnId)}`);
        return false;
      }
      if (mode === 'column') {
        revealedColumns.add(columnId);
        schedule(`col\u0000${columnId}`, () => remaskColumn(columnId));
        repaintColumn(columnId);
        announce(`Revealed ${labelOf(columnId)} column`);
      } else {
        const k = key(rowId, columnId);
        revealedCells.add(k);
        schedule(k, () => remaskCell(rowId, columnId));
        paint(item);
        announce(
          `Revealed ${labelOf(columnId)} for row ${item.rowLabel ?? rowId}`,
        );
      }
      return true;
    },
    remask(rowId, columnId) {
      for (const c of columnId ? [columnId] : [...configs.keys()]) {
        if (rowId === undefined) {
          remaskColumn(c);
          for (const item of [...cells.values()])
            if (item.columnId === c) remaskCell(item.rowId, c);
        } else {
          remaskCell(rowId, c);
        }
      }
    },
    onScrollOut(rowIds) {
      for (const rowId of rowIds) {
        for (const c of configs.keys()) {
          remaskCell(rowId, c);
          cells.delete(key(rowId, c));
        }
      }
    },
    isRevealed,
    exportColumns(columns, o = {}) {
      if (o.includeSensitive === true) return [...columns];
      if (o.whenExcluded === 'mask') return [...columns];
      return columns.filter((c) => !configs.has(c.id));
    },
    exportValue(columnId, value, o = {}) {
      if (!configs.has(columnId) || o.includeSensitive === true) return value;
      return o.whenExcluded === 'mask' ? maskValue(columnId, value) : '';
    },
    maskRowForExport(row, o = {}) {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(row)) {
        if (!configs.has(k)) put(out, k, v);
        else if (o.includeSensitive === true) put(out, k, v);
        else if (o.whenExcluded === 'mask') put(out, k, maskValue(k, v));
      }
      return out as Partial<typeof row>;
    },
    exportGrid(grid, o = {}) {
      return {
        getColumns: () => api.exportColumns(grid.getColumns(), o),
        getCellValue: (row, columnId) =>
          api.exportValue(columnId, grid.getCellValue(row, columnId), o),
      };
    },
    clipboardSerializeCell(o = {}) {
      return ({ value, columnId }) => {
        const v = api.exportValue(columnId, value, o);
        return toText(v);
      };
    },
    stripPersistedState(state, o = {}) {
      const next: Record<string, unknown> = { ...state };
      const query = state.query;
      if (query?.filter) {
        const filter: Record<string, unknown> = {};
        for (const [id, entry] of Object.entries(query.filter)) {
          if (!configs.has(id)) {
            put(filter, id, entry);
          } else if (entry && typeof entry === 'object') {
            const operator = (entry as { operator?: unknown }).operator;
            put(filter, id, operator === undefined ? {} : { operator });
          } else {
            put(filter, id, {});
          }
        }
        next.query = { ...query, filter };
      }
      if (o.groupedColumnIds?.some((id) => configs.has(id))) {
        delete next.expandedGroups;
      }
      return next as typeof state;
    },
    sortRows(rows, getValue, direction = 'asc') {
      const sign = direction === 'desc' ? -1 : 1;
      return [...rows].sort((a, b) => {
        const x = getValue(a);
        const y = getValue(b);
        if (x === y) return 0;
        if (x == null) return 1;
        if (y == null) return -1;
        return (
          sign *
          (typeof x === 'number' && typeof y === 'number'
            ? x - y
            : toText(x).localeCompare(toText(y)))
        );
      });
    },
    filterRows(rows, getValue, text) {
      const needle = text.toLowerCase();
      return rows.filter((r) =>
        toText(getValue(r)).toLowerCase().includes(needle),
      );
    },
    dispose() {
      for (const t of timers.values()) clearTimeout(t);
      timers.clear();
      cells.clear();
      revealedCells.clear();
      revealedColumns.clear();
    },
  };
  return api;
}
