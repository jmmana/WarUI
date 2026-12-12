export interface RowHidingOptions {
  /** Cancels a hide when it returns false. */
  readonly beforeRowHide?: (ids: readonly string[]) => boolean;
  readonly onRowHidden?: (ids: readonly string[]) => void;
  readonly onRowShown?: (ids: readonly string[]) => void;
  readonly copyHiddenRows?: boolean;
  /** Whether hidden rows still count in aggregates. Default: yes. */
  readonly aggregateHidden?: boolean;
}

export interface RowHiding {
  hideRows(ids: readonly string[]): readonly string[];
  showRows(ids: readonly string[]): readonly string[];
  isRowHidden(id: string): boolean;
  /** Rows to display, in order. */
  display<T extends { id: string }>(rows: readonly T[]): T[];
  /** Rows for copy and export. */
  forCopy<T extends { id: string }>(rows: readonly T[]): T[];
  /** Rows for aggregates. */
  forAggregates<T extends { id: string }>(rows: readonly T[]): T[];
  /** Positions in the displayed list where rows are hidden, with the hidden ids, for the marker. */
  indicators<T extends { id: string }>(
    rows: readonly T[],
  ): { afterIndex: number; ids: string[] }[];
  /** Selection never contains hidden rows. */
  selectable(ids: readonly string[]): string[];
  save(): string[];
  restore(ids: readonly string[]): void;
}

export function createRowHiding(options: RowHidingOptions = {}): RowHiding {
  let hidden = new Set<string>();
  const hiding: RowHiding = {
    hideRows(ids) {
      if (options.beforeRowHide && !options.beforeRowHide(ids)) return [];
      const added = ids.filter((id) => !hidden.has(id));
      hidden = new Set([...hidden, ...added]);
      if (added.length) options.onRowHidden?.(added);
      return added;
    },
    showRows(ids) {
      const shown = ids.filter((id) => hidden.has(id));
      hidden = new Set([...hidden].filter((id) => !ids.includes(id)));
      if (shown.length) options.onRowShown?.(shown);
      return shown;
    },
    isRowHidden: (id) => hidden.has(id),
    display: (rows) => rows.filter((r) => !hidden.has(r.id)),
    forCopy: (rows) =>
      options.copyHiddenRows
        ? [...rows]
        : rows.filter((r) => !hidden.has(r.id)),
    forAggregates: (rows) =>
      options.aggregateHidden === false
        ? rows.filter((r) => !hidden.has(r.id))
        : [...rows],
    indicators(rows) {
      const out: { afterIndex: number; ids: string[] }[] = [];
      let shownCount = 0;
      let pending: string[] = [];
      for (const r of rows) {
        if (hidden.has(r.id)) pending.push(r.id);
        else {
          if (pending.length)
            out.push({ afterIndex: shownCount - 1, ids: pending });
          pending = [];
          shownCount++;
        }
      }
      if (pending.length)
        out.push({ afterIndex: shownCount - 1, ids: pending });
      return out;
    },
    selectable: (ids) => ids.filter((id) => !hidden.has(id)),
    save: () => [...hidden],
    restore(ids) {
      hidden = new Set(ids);
    },
  };
  return hiding;
}
