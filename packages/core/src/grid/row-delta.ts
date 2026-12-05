import { GridConfigError, type GridApi } from './create-grid.js';

export type DeltaMode = 'reference' | 'deep' | 'custom';

export interface DeltaSummary<TRow extends object> {
  readonly added: readonly string[];
  readonly updated: readonly string[];
  readonly removed: readonly string[];
  readonly unchanged: number;
  /** Ids that appeared more than once in the snapshot. The last occurrence wins. */
  readonly duplicates: readonly string[];
  readonly durationMs: number;
  readonly rows: readonly TRow[];
}

export interface DeltaOptions<TRow extends object> {
  readonly getRowId: (row: TRow, index: number) => string | number;
  /** Defaults to 'reference'. */
  readonly deltaMode?: DeltaMode;
  /** Required for 'custom'. Returns true when two rows are equal. */
  readonly rowEquals?: (a: TRow, b: TRow) => boolean;
  /** Apply snapshot order. Set false to keep current order and append additions. Defaults to true. */
  readonly applyOrder?: boolean;
  readonly onRowDataUpdated?: (summary: DeltaSummary<TRow>) => void;
  readonly onWarning?: (message: string) => void;
}

export interface RowDelta<TRow extends object> {
  /** Diffs the snapshot against the grid rows by id and applies the delta in one render. */
  applySnapshot(snapshot: readonly TRow[]): DeltaSummary<TRow>;
}

/** Structural equality for plain data: Dates, arrays, nested objects and NaN. */
export function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  if (a instanceof Date || b instanceof Date)
    return (
      a instanceof Date && b instanceof Date && a.getTime() === b.getTime()
    );
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) {
    const bb = b as unknown[];
    return (
      a.length === bb.length &&
      (a as unknown[]).every((v, i) => deepEqual(v, bb[i]))
    );
  }
  const ka = Object.keys(a);
  if (ka.length !== Object.keys(b).length) return false;
  const ob = b as Record<string, unknown>;
  return ka.every(
    (k) =>
      Object.prototype.hasOwnProperty.call(b, k) &&
      deepEqual((a as Record<string, unknown>)[k], ob[k]),
  );
}

/**
 * Turns full snapshots into minimal updates. Unchanged rows keep their object
 * identity, so focus and selection are preserved by id. Complexity is O(n+m).
 */
export function createRowDelta<TRow extends object>(
  api: GridApi<TRow>,
  options: DeltaOptions<TRow>,
): RowDelta<TRow> {
  if (typeof options?.getRowId !== 'function')
    throw new GridConfigError('getRowId', 'expected a function');
  const mode = options.deltaMode ?? 'reference';
  if (!['reference', 'deep', 'custom'].includes(mode))
    throw new GridConfigError(
      'deltaMode',
      'expected reference, deep or custom',
    );
  if (mode === 'custom' && typeof options.rowEquals !== 'function')
    throw new GridConfigError('rowEquals', 'required when deltaMode is custom');
  const equal: (a: TRow, b: TRow) => boolean =
    mode === 'deep'
      ? deepEqual
      : mode === 'custom'
        ? (options.rowEquals as (a: TRow, b: TRow) => boolean)
        : (a, b) => a === b;
  const warn = (m: string) =>
    options.onWarning ? options.onWarning(m) : console.warn(m);
  return {
    applySnapshot(snapshot) {
      if (!Array.isArray(snapshot))
        throw new GridConfigError('snapshot', 'expected an array');
      const start = performance.now();
      const current = api.getState().rows;
      const old = new Map<string, TRow>();
      current.forEach((r, i) => old.set(String(options.getRowId(r, i)), r));
      const next = new Map<string, TRow>();
      const duplicates: string[] = [];
      (snapshot as readonly TRow[]).forEach((r, i) => {
        const id = String(options.getRowId(r, i));
        if (next.has(id)) {
          duplicates.push(id);
          next.delete(id); // last occurrence takes the later position
        }
        next.set(id, r);
      });
      if (duplicates.length)
        warn(`Snapshot repeats ids: ${duplicates.slice(0, 5).join(', ')}`);
      const added: string[] = [];
      const updated: string[] = [];
      const removed: string[] = [];
      let unchanged = 0;
      const resolved = new Map<string, TRow>();
      for (const [id, row] of next) {
        const prev = old.get(id);
        if (prev === undefined) {
          added.push(id);
          resolved.set(id, row);
        } else if (equal(prev, row)) {
          unchanged += 1;
          resolved.set(id, prev);
        } else {
          updated.push(id);
          resolved.set(id, row);
        }
      }
      for (const id of old.keys()) if (!next.has(id)) removed.push(id);
      let rows: TRow[];
      if (options.applyOrder === false) {
        rows = [];
        current.forEach((r, i) => {
          const id = String(options.getRowId(r, i));
          const v = resolved.get(id);
          if (v !== undefined) rows.push(v);
        });
        added.forEach((id) => rows.push(resolved.get(id) as TRow));
      } else rows = [...resolved.values()];
      const changedAny =
        added.length > 0 ||
        updated.length > 0 ||
        removed.length > 0 ||
        rows.some((r, i) => r !== current[i]) ||
        rows.length !== current.length;
      if (changedAny) api.setRows(rows);
      const summary: DeltaSummary<TRow> = {
        added,
        updated,
        removed,
        unchanged,
        duplicates,
        durationMs: performance.now() - start,
        rows,
      };
      options.onRowDataUpdated?.(summary);
      return summary;
    },
  };
}
