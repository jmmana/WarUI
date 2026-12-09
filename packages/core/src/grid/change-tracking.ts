import { GridConfigError, type GridApi } from './create-grid.js';
import { deepEqual } from './row-delta.js';
import { writePath } from './value-setters.js';

export type DirtyIndicatorStyle = 'corner' | 'background' | 'none';
export type TrackedChangeKind = 'modified' | 'added';

/** One entry of `getChanges()`. Added rows have `columnId` and `field` null and the row as `newValue`. */
export interface TrackedChange {
  readonly rowId: string;
  readonly columnId: string | null;
  readonly field: string | null;
  readonly kind: TrackedChangeKind;
  readonly oldValue: unknown;
  readonly newValue: unknown;
}

export interface DirtyStateChange {
  readonly dirtyCells: number;
  readonly dirtyRows: number;
  readonly changes: readonly TrackedChange[];
}

export interface CellDirtyState {
  readonly dirty: boolean;
  readonly kind: TrackedChangeKind | undefined;
  /** CSS classes for the cell. Empty when clean. */
  readonly className: string;
  /** Text for `aria-description`, so the state is not only a color. */
  readonly description: string | undefined;
  readonly indicator: DirtyIndicatorStyle;
}

export interface ChangeTrackingOptions<TRow extends object> {
  /** Defaults to true. */
  readonly trackChanges?: boolean;
  /** Defaults to 'corner'. */
  readonly dirtyIndicator?: DirtyIndicatorStyle;
  /** Must match the grid identity function. Without it row positions are ids. */
  readonly getRowId?: (row: TRow, index: number) => string | number;
  /** Column ids to track. Defaults to every column bound to a field. */
  readonly columns?: readonly string[];
  readonly onDirtyStateChanged?: (event: DirtyStateChange) => void;
  /** Fires for every cell restored by a revert. */
  readonly onCellValueChanged?: (event: {
    readonly rowId: string;
    readonly columnId: string;
    readonly oldValue: unknown;
    readonly newValue: unknown;
    readonly source: 'revert';
  }) => void;
}

export interface ChangeTracking {
  getChanges(): readonly TrackedChange[];
  /** No arguments: any change. Row id: that row. Row and column id: that cell. */
  isDirty(rowId?: string, columnId?: string): boolean;
  /** Restores the original value. Returns false when the cell is clean. */
  revertCell(rowId: string, columnId: string): boolean;
  /** Restores a modified row, or removes an added row. Returns false when clean. */
  revertRow(rowId: string): boolean;
  /** Reverts everything. Returns the number of reverted entries. */
  revertAll(): number;
  /** Makes the current values the originals. Returns the number of accepted entries. */
  acceptChanges(): number;
  /** A data source reports a new original value. The cell stays dirty only if it still differs. */
  setOriginalValue(rowId: string, columnId: string, value: unknown): void;
  getCellState(rowId: string, columnId: string): CellDirtyState;
  getDirtyCounts(): { readonly cells: number; readonly rows: number };
  setDirtyIndicator(style: DirtyIndicatorStyle): void;
  getDirtyIndicator(): DirtyIndicatorStyle;
  /** Turning it on starts from the current values. */
  setTrackChanges(enabled: boolean): void;
  isTracking(): boolean;
  dispose(): void;
}

interface Computed {
  readonly changes: TrackedChange[];
  readonly cells: Set<string>;
  readonly rows: Set<string>;
  readonly added: Set<string>;
  readonly signature: string;
}

const styles: readonly string[] = ['corner', 'background', 'none'];
const key = (rowId: string, columnId: string) => `${rowId}\u0000${columnId}`;

function clone<T>(value: T): T {
  try {
    return structuredClone(value);
  } catch {
    return value;
  }
}

/** Tracks edited cells and rows against their original values. */
export function createChangeTracking<TRow extends object>(
  api: GridApi<TRow>,
  options: ChangeTrackingOptions<TRow> = {},
): ChangeTracking {
  let style: DirtyIndicatorStyle = options.dirtyIndicator ?? 'corner';
  if (!styles.includes(style))
    throw new GridConfigError(
      'dirtyIndicator',
      'expected "corner", "background" or "none"',
    );
  let enabled = options.trackChanges !== false;
  const baseline = new Map<string, Map<string, unknown>>();
  const added = new Set<string>();
  let version = 0;
  let cache:
    { rows: readonly TRow[]; version: number; result: Computed } | undefined;
  let lastSignature = '';
  let disposed = false;

  const idOf = (row: TRow, index: number) =>
    String(options.getRowId ? options.getRowId(row, index) : index);
  const tracked = () =>
    api
      .getColumns()
      .filter(
        (c) =>
          c.utility === undefined &&
          c.field !== undefined &&
          c.expression === undefined &&
          c.valueGetter === undefined &&
          (!options.columns || options.columns.includes(c.id)),
      );

  const capture = () => {
    baseline.clear();
    added.clear();
    const cols = tracked();
    api.getState().rows.forEach((row, i) => {
      const values = new Map<string, unknown>();
      for (const col of cols)
        values.set(col.id, clone(api.getCellValue(row, col.id)));
      baseline.set(idOf(row, i), values);
    });
  };
  if (enabled) capture();

  const compute = (): Computed => {
    const rows = api.getState().rows;
    if (cache && cache.rows === rows && cache.version === version)
      return cache.result;
    const changes: TrackedChange[] = [];
    const cells = new Set<string>();
    const dirtyRows = new Set<string>();
    if (enabled) {
      const cols = tracked();
      const present = new Set<string>();
      rows.forEach((row, i) => {
        const id = idOf(row, i);
        present.add(id);
        if (!baseline.has(id)) added.add(id);
        if (added.has(id)) {
          dirtyRows.add(id);
          changes.push({
            rowId: id,
            columnId: null,
            field: null,
            kind: 'added',
            oldValue: undefined,
            newValue: row,
          });
          return;
        }
        const base = baseline.get(id);
        for (const col of cols) {
          const current = api.getCellValue(row, col.id);
          const original = base?.get(col.id);
          if (deepEqual(original, current)) continue;
          cells.add(key(id, col.id));
          dirtyRows.add(id);
          changes.push({
            rowId: id,
            columnId: col.id,
            field: col.field ?? null,
            kind: 'modified',
            oldValue: original,
            newValue: current,
          });
        }
      });
      for (const id of [...baseline.keys()])
        if (!present.has(id)) baseline.delete(id);
      for (const id of [...added]) if (!present.has(id)) added.delete(id);
    }
    const signature = `${[...cells].sort().join('|')}#${[...dirtyRows].sort().join('|')}`;
    const result = {
      changes,
      cells,
      rows: dirtyRows,
      added: new Set(added),
      signature,
    };
    cache = { rows, version, result };
    return result;
  };

  const state = (c: Computed): DirtyStateChange => ({
    dirtyCells: c.cells.size,
    dirtyRows: c.rows.size,
    changes: c.changes.map((x) => ({ ...x })),
  });
  const check = () => {
    if (disposed || api.isDisposed()) return;
    const c = compute();
    if (c.signature === lastSignature) return;
    lastSignature = c.signature;
    try {
      options.onDirtyStateChanged?.(state(c));
    } catch (error) {
      console.error(error);
    }
  };
  lastSignature = compute().signature;
  const stop = api.subscribe((s) => s.rows, check);

  const invalidate = () => {
    version++;
    cache = undefined;
  };

  const apply = (
    edits: readonly {
      rowId: string;
      columnId: string;
      field: string;
      oldValue: unknown;
      value: unknown;
    }[],
    removeIds: readonly string[],
  ) => {
    const next = api.getState().rows.slice();
    const drop = new Set<number>();
    for (const e of edits) {
      const node = api.getRowNode(e.rowId);
      if (!node) continue;
      next[node.index] = writePath(
        next[node.index] as TRow,
        e.field,
        clone(e.value),
      );
    }
    for (const id of removeIds) {
      const node = api.getRowNode(id);
      if (node) drop.add(node.index);
    }
    api.setRows(next.filter((_, i) => !drop.has(i)));
    api.flush();
    for (const e of edits) {
      try {
        options.onCellValueChanged?.({
          rowId: e.rowId,
          columnId: e.columnId,
          oldValue: e.oldValue,
          newValue: e.value,
          source: 'revert',
        });
      } catch (error) {
        console.error(error);
      }
    }
  };
  const editsOf = (changes: readonly TrackedChange[]) =>
    changes.flatMap((c) =>
      c.kind === 'modified' && c.columnId !== null && c.field !== null
        ? [
            {
              rowId: c.rowId,
              columnId: c.columnId,
              field: c.field,
              oldValue: c.newValue,
              value: c.oldValue,
            },
          ]
        : [],
    );

  const controller: ChangeTracking = {
    getChanges: () => compute().changes.map((c) => ({ ...c })),
    isDirty(rowId, columnId) {
      const c = compute();
      if (rowId === undefined) return c.rows.size > 0;
      if (columnId === undefined) return c.rows.has(rowId);
      return c.added.has(rowId) || c.cells.has(key(rowId, columnId));
    },
    revertCell(rowId, columnId) {
      const hit = compute().changes.filter(
        (c) => c.rowId === rowId && c.columnId === columnId,
      );
      if (!hit.length) return false;
      apply(editsOf(hit), []);
      return true;
    },
    revertRow(rowId) {
      const c = compute();
      if (c.added.has(rowId)) {
        apply([], [rowId]);
        return true;
      }
      const hit = c.changes.filter((x) => x.rowId === rowId);
      if (!hit.length) return false;
      apply(editsOf(hit), []);
      return true;
    },
    revertAll() {
      const c = compute();
      if (!c.changes.length) return 0;
      apply(editsOf(c.changes), [...c.added]);
      return c.changes.length;
    },
    acceptChanges() {
      const count = compute().changes.length;
      if (enabled) capture();
      invalidate();
      check();
      return count;
    },
    setOriginalValue(rowId, columnId, value) {
      const base = baseline.get(rowId);
      if (!base) return;
      base.set(columnId, clone(value));
      invalidate();
      check();
    },
    getCellState(rowId, columnId) {
      const c = compute();
      const kind: TrackedChangeKind | undefined = c.added.has(rowId)
        ? 'added'
        : c.cells.has(key(rowId, columnId))
          ? 'modified'
          : undefined;
      return {
        dirty: kind !== undefined,
        kind,
        className:
          kind === undefined
            ? ''
            : `war-cell--dirty war-cell--dirty-${style}${kind === 'added' ? ' war-cell--added' : ''}`,
        description:
          kind === undefined
            ? undefined
            : kind === 'added'
              ? 'added'
              : 'modified',
        indicator: style,
      };
    },
    getDirtyCounts() {
      const c = compute();
      return { cells: c.cells.size, rows: c.rows.size };
    },
    setDirtyIndicator(next) {
      if (!styles.includes(next))
        throw new GridConfigError(
          'dirtyIndicator',
          'expected "corner", "background" or "none"',
        );
      style = next;
    },
    getDirtyIndicator: () => style,
    setTrackChanges(value) {
      if (value === enabled) return;
      enabled = value;
      if (enabled) capture();
      else {
        baseline.clear();
        added.clear();
      }
      invalidate();
      check();
    },
    isTracking: () => enabled,
    dispose() {
      if (disposed) return;
      disposed = true;
      stop();
      baseline.clear();
      added.clear();
    },
  };
  api.onDispose(() => controller.dispose());
  return controller;
}
