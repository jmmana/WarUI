/**
 * Value getter result cache (GRID-A28-F24). A getter runs once per row and
 * column; sorting, filtering, rendering and export reuse the result.
 */
export type ValueCacheExpiry = 'rowChange' | 'anyChange' | 'manual';

export interface ValueCacheOptions {
  /**
   * `rowChange` (default): an entry lasts as long as its row object.
   * `anyChange`: everything is dropped when the rows change, for getters that
   * read other rows. `manual`: entries follow the row id until
   * `clearValueCache` is called; needs `getRowId`.
   */
  readonly expireOn?: ValueCacheExpiry;
}

export interface ValueCache<TRow extends object> {
  read(
    row: TRow,
    columnId: string,
    rows: readonly TRow[],
    compute: () => unknown,
  ): unknown;
  /** Drops the entries of these rows, or all of them. */
  clear(rows?: readonly TRow[]): void;
}

export function createValueCache<TRow extends object>(
  expireOn: ValueCacheExpiry,
  getRowId?: (row: TRow) => unknown,
): ValueCache<TRow> {
  let byRow = new WeakMap<TRow, Map<string, unknown>>();
  const byId = new Map<string, Map<string, unknown>>();
  let seen: readonly TRow[] | undefined;
  const manual = expireOn === 'manual';
  const clear = (rows?: readonly TRow[]): void => {
    if (rows) {
      for (const row of rows)
        if (manual) byId.delete(String(getRowId!(row)));
        else byRow.delete(row);
    } else {
      byRow = new WeakMap();
      byId.clear();
    }
  };
  return {
    read(row, columnId, rows, compute) {
      if (expireOn === 'anyChange' && rows !== seen) {
        clear();
        seen = rows;
      }
      const key = manual ? String(getRowId!(row)) : '';
      let entry = manual ? byId.get(key) : byRow.get(row);
      if (!entry) {
        entry = new Map();
        if (manual) byId.set(key, entry);
        else byRow.set(row, entry);
      }
      if (entry.has(columnId)) return entry.get(columnId);
      const value = compute();
      entry.set(columnId, value);
      return value;
    },
    clear,
  };
}
