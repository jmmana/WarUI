import { GridConfigError, type GridApi } from './create-grid.js';

export type RowChangeState = 'added' | 'updated' | 'deleted' | 'unchanged';
export type DirtyIndicatorStyle = 'background' | 'marker' | 'border';
export type DeletedRowDisplay = 'strikethrough' | 'hidden';

export interface FieldChange {
  readonly field: string;
  readonly original: unknown;
  readonly current: unknown;
}

export interface PendingChanges<TRow extends object> {
  readonly added: readonly { readonly rowId: string; readonly row: TRow }[];
  readonly updated: readonly {
    readonly rowId: string;
    readonly original: TRow;
    readonly current: TRow;
    readonly fields: readonly FieldChange[];
  }[];
  readonly deleted: readonly { readonly rowId: string; readonly row: TRow }[];
  /** Number of changed rows. */
  readonly count: number;
}

export interface ChangeTrackingChanged {
  readonly count: number;
  readonly hasChanges: boolean;
}

export interface ChangeTrackingOptions<TRow extends object> {
  /** Must match the grid's getRowId. */
  readonly getRowId: (row: TRow, index: number) => string | number;
  /** Defaults to 'background'. */
  readonly dirtyIndicator?: DirtyIndicatorStyle;
  /** Defaults to 'strikethrough'. */
  readonly deletedRows?: DeletedRowDisplay;
  /** Start a transaction at creation. Defaults to true. */
  readonly autoBegin?: boolean;
  readonly onChange?: (event: ChangeTrackingChanged) => void;
}

export interface ChangeTracking<TRow extends object> {
  beginTransaction(): void;
  /** Accepts all changes as the new baseline and returns what was committed. */
  commitTransaction(): PendingChanges<TRow>;
  /** Restores original values, row order and deleted rows. */
  rollbackTransaction(): void;
  isTransactionActive(): boolean;
  getPendingChanges(): PendingChanges<TRow>;
  readonly hasChanges: boolean;
  getChangeCount(): number;
  getRowChangeState(rowId: string): RowChangeState;
  isCellDirty(rowId: string, field: string): boolean;
  /** `aria-description` text for dirty cells, otherwise empty. */
  getCellAria(
    rowId: string,
    field: string,
  ): { dirty: boolean; description: string };
  getDirtyIndicator(): DirtyIndicatorStyle;
  setDirtyIndicator(style: DirtyIndicatorStyle): void;
  getDeletedRowDisplay(): DeletedRowDisplay;
  setDeletedRowDisplay(mode: DeletedRowDisplay): void;
  updateRow(rowId: string, patch: Partial<TRow>): void;
  addRow(row: TRow, index?: number): void;
  deleteRow(rowId: string): void;
  onChange(listener: (event: ChangeTrackingChanged) => void): () => void;
  dispose(): void;
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (a instanceof Date && b instanceof Date)
    return Object.is(a.getTime(), b.getTime());
  if (a instanceof Date || b instanceof Date) return false;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  const ra = a as Record<string, unknown>;
  const rb = b as Record<string, unknown>;
  return ka.every((k) => Object.hasOwn(rb, k) && deepEqual(ra[k], rb[k]));
}

const styles: readonly string[] = ['background', 'marker', 'border'];
const displays: readonly string[] = ['strikethrough', 'hidden'];

/** Tracks added, updated and deleted rows as a pending transaction with original values. */
export function createChangeTracking<TRow extends object>(
  api: GridApi<TRow>,
  options: ChangeTrackingOptions<TRow>,
): ChangeTracking<TRow> {
  if (typeof options?.getRowId !== 'function')
    throw new GridConfigError('getRowId', 'expected a function');
  let style: DirtyIndicatorStyle = options.dirtyIndicator ?? 'background';
  if (!styles.includes(style))
    throw new GridConfigError(
      'dirtyIndicator',
      'expected "background", "marker" or "border"',
    );
  let display: DeletedRowDisplay = options.deletedRows ?? 'strikethrough';
  if (!displays.includes(display))
    throw new GridConfigError(
      'deletedRows',
      'expected "strikethrough" or "hidden"',
    );
  const autoBegin = options.autoBegin !== false;
  let active = autoBegin;
  let disposed = false;
  let baseline: TRow[] = [...api.getState().rows];
  let current: TRow[] = [...baseline];
  const added = new Set<string>();
  const deleted = new Set<string>();
  const listeners = new Set<(event: ChangeTrackingChanged) => void>();
  if (options.onChange) listeners.add(options.onChange);

  const idOf = (row: TRow, index = 0) => String(options.getRowId(row, index));
  const baseById = () => {
    const map = new Map<string, TRow>();
    baseline.forEach((r, i) => map.set(idOf(r, i), r));
    return map;
  };
  const diff = (base: TRow, cur: TRow): FieldChange[] => {
    const b = base as Record<string, unknown>;
    const c = cur as Record<string, unknown>;
    const keys = new Set([...Object.keys(b), ...Object.keys(c)]);
    const out: FieldChange[] = [];
    for (const field of keys)
      if (!deepEqual(b[field], c[field]))
        out.push({ field, original: b[field], current: c[field] });
    return out;
  };
  const indexOfId = (id: string) =>
    current.findIndex((r, i) => idOf(r, i) === id);
  const pending = (): PendingChanges<TRow> => {
    const base = baseById();
    const a: { rowId: string; row: TRow }[] = [];
    const u: PendingChanges<TRow>['updated'][number][] = [];
    const d: { rowId: string; row: TRow }[] = [];
    current.forEach((row, i) => {
      const id = idOf(row, i);
      if (added.has(id)) a.push({ rowId: id, row });
      else if (deleted.has(id)) d.push({ rowId: id, row });
      else {
        const original = base.get(id);
        if (!original) return;
        const fields = diff(original, row);
        if (fields.length)
          u.push({ rowId: id, original, current: row, fields });
      }
    });
    return Object.freeze({
      added: a,
      updated: u,
      deleted: d,
      count: a.length + u.length + d.length,
    });
  };
  const notify = () => {
    const count = pending().count;
    for (const l of [...listeners]) {
      try {
        l({ count, hasChanges: count > 0 });
      } catch (error) {
        console.error(error);
      }
    }
  };
  const sync = () => {
    if (disposed || api.isDisposed()) return;
    api.setRows(
      current.filter(
        (r, i) => !(display === 'hidden' && deleted.has(idOf(r, i))),
      ),
    );
    api.flush();
  };
  const mutable = () => {
    if (!active)
      throw new GridConfigError('transaction', 'no transaction is active');
  };
  const requireRow = (rowId: string): number => {
    const at = indexOfId(rowId);
    if (at < 0) throw new GridConfigError('rowId', `unknown row "${rowId}"`);
    return at;
  };

  const ctl: ChangeTracking<TRow> = {
    beginTransaction() {
      if (active && pending().count > 0)
        throw new GridConfigError(
          'transaction',
          'a transaction with pending changes is already active',
        );
      baseline = current.filter((r, i) => !deleted.has(idOf(r, i)));
      current = [...baseline];
      added.clear();
      deleted.clear();
      active = true;
    },
    commitTransaction() {
      const result = pending();
      baseline = current.filter((r, i) => !deleted.has(idOf(r, i)));
      current = [...baseline];
      added.clear();
      deleted.clear();
      active = autoBegin;
      sync();
      notify();
      return result;
    },
    rollbackTransaction() {
      current = [...baseline];
      added.clear();
      deleted.clear();
      active = autoBegin;
      sync();
      notify();
    },
    isTransactionActive: () => active,
    getPendingChanges: pending,
    get hasChanges() {
      return pending().count > 0;
    },
    getChangeCount: () => pending().count,
    getRowChangeState(rowId) {
      if (added.has(rowId)) return 'added';
      if (deleted.has(rowId)) return 'deleted';
      const at = indexOfId(rowId);
      const original = baseById().get(rowId);
      if (at < 0 || !original) return 'unchanged';
      return diff(original, current[at] as TRow).length
        ? 'updated'
        : 'unchanged';
    },
    isCellDirty(rowId, field) {
      if (added.has(rowId)) return indexOfId(rowId) >= 0;
      const at = indexOfId(rowId);
      const original = baseById().get(rowId);
      if (at < 0 || !original || deleted.has(rowId)) return false;
      return diff(original, current[at] as TRow).some((c) => c.field === field);
    },
    getCellAria(rowId, field) {
      const dirty = ctl.isCellDirty(rowId, field);
      return { dirty, description: dirty ? 'modified' : '' };
    },
    getDirtyIndicator: () => style,
    setDirtyIndicator(next) {
      if (!styles.includes(next))
        throw new GridConfigError(
          'dirtyIndicator',
          'expected "background", "marker" or "border"',
        );
      style = next;
    },
    getDeletedRowDisplay: () => display,
    setDeletedRowDisplay(next) {
      if (!displays.includes(next))
        throw new GridConfigError(
          'deletedRows',
          'expected "strikethrough" or "hidden"',
        );
      display = next;
      sync();
    },
    updateRow(rowId, patch) {
      mutable();
      const at = requireRow(rowId);
      if (deleted.has(rowId))
        throw new GridConfigError('rowId', `row "${rowId}" is deleted`);
      current[at] = { ...(current[at] as TRow), ...patch };
      sync();
      notify();
    },
    addRow(row, index) {
      mutable();
      const id = idOf(row, current.length);
      if (indexOfId(id) >= 0)
        throw new GridConfigError('row', `duplicate row id "${id}"`);
      const at =
        typeof index === 'number' && Number.isFinite(index)
          ? Math.min(Math.max(Math.trunc(index), 0), current.length)
          : current.length;
      current.splice(at, 0, row);
      added.add(id);
      sync();
      notify();
    },
    deleteRow(rowId) {
      mutable();
      const at = requireRow(rowId);
      if (added.has(rowId)) {
        current.splice(at, 1);
        added.delete(rowId);
      } else deleted.add(rowId);
      sync();
      notify();
    },
    onChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose() {
      disposed = true;
      listeners.clear();
    },
  };
  api.onDispose(() => ctl.dispose());
  return ctl;
}
