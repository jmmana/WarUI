export interface CellAlignment {
  readonly horizontal?: 'start' | 'center' | 'end';
  readonly vertical?: 'top' | 'middle' | 'bottom';
}

export interface CellAlignmentChange {
  readonly rowId: string;
  readonly columnId: string;
  readonly before: CellAlignment | undefined;
  readonly after: CellAlignment | undefined;
}

export interface CellAlignmentStore {
  /** Merges `alignment` into every cell. Returns the changes, one per cell that changed. */
  apply(
    cells: readonly { rowId: string; columnId: string }[],
    alignment: CellAlignment,
  ): CellAlignmentChange[];
  /** Resets the cells to the default alignment. */
  clear(
    cells: readonly { rowId: string; columnId: string }[],
  ): CellAlignmentChange[];
  get(rowId: string, columnId: string): CellAlignment | undefined;
  /** Replays changes forward or backward, for undo and redo. */
  replay(
    changes: readonly CellAlignmentChange[],
    direction: 'forward' | 'reverse',
  ): void;
  /** Serialisable state for grid state persistence. */
  snapshot(): Record<string, CellAlignment>;
}

export function createCellAlignment(
  initial: Record<string, CellAlignment> = {},
): CellAlignmentStore {
  const map = new Map<string, CellAlignment>(Object.entries(initial));
  const key = (r: string, c: string) => JSON.stringify([r, c]);
  const write = (r: string, c: string, value: CellAlignment | undefined) => {
    if (value === undefined || Object.keys(value).length === 0)
      map.delete(key(r, c));
    else map.set(key(r, c), value);
  };
  const same = (a?: CellAlignment, b?: CellAlignment) =>
    a?.horizontal === b?.horizontal && a?.vertical === b?.vertical;
  return {
    apply(cells, alignment) {
      const out: CellAlignmentChange[] = [];
      for (const { rowId, columnId } of cells) {
        const before = map.get(key(rowId, columnId));
        const after = { ...before, ...alignment };
        if (same(before, after)) continue;
        write(rowId, columnId, after);
        out.push({ rowId, columnId, before, after });
      }
      return out;
    },
    clear(cells) {
      const out: CellAlignmentChange[] = [];
      for (const { rowId, columnId } of cells) {
        const before = map.get(key(rowId, columnId));
        if (!before) continue;
        write(rowId, columnId, undefined);
        out.push({ rowId, columnId, before, after: undefined });
      }
      return out;
    },
    get: (r, c) => map.get(key(r, c)),
    replay(changes, direction) {
      for (const c of direction === 'forward'
        ? changes
        : [...changes].reverse())
        write(
          c.rowId,
          c.columnId,
          direction === 'forward' ? c.after : c.before,
        );
    },
    snapshot: () => Object.fromEntries(map),
  };
}
