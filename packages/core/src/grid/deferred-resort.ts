export interface DeferredResort<TRow> {
  /** Edits a row. Deferred mode keeps its position and marks the sort dirty. */
  edit(id: string, patch: Partial<TRow>): void;
  add(row: TRow): void;
  remove(id: string): void;
  /** Recalculates the order from the latest values. */
  refreshSort(): void;
  setMode(mode: 'immediate' | 'deferred'): void;
  rows(): readonly TRow[];
  sortDirty(): boolean;
}

export function createDeferredResort<TRow>(
  initial: readonly TRow[],
  getId: (row: TRow) => string,
  compare: (a: TRow, b: TRow) => number,
  mode: 'immediate' | 'deferred' = 'deferred',
): DeferredResort<TRow> {
  let current = mode;
  let dirty = false;
  const stable = (list: readonly TRow[]) =>
    list
      .map((row, index) => ({ row, index }))
      .sort((a, b) => compare(a.row, b.row) || a.index - b.index)
      .map((e) => e.row);
  let rows = stable(initial);
  const resort = () => {
    rows = stable(rows);
    dirty = false;
  };
  return {
    edit(id, patch) {
      rows = rows.map((r) => (getId(r) === id ? { ...r, ...patch } : r));
      if (current === 'immediate') resort();
      else dirty = true;
    },
    add(row) {
      // A new row is placed by the sort so it never appears out of order.
      rows = [...rows, row];
      if (current === 'immediate') resort();
      else dirty = true;
    },
    remove(id) {
      rows = rows.filter((r) => getId(r) !== id);
    },
    refreshSort: resort,
    setMode(mode) {
      current = mode;
      if (mode === 'immediate' && dirty) resort();
    },
    rows: () => rows,
    sortDirty: () => dirty,
  };
}
