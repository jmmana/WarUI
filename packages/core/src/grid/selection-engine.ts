export type GridSelectionMode = 'single' | 'multi' | 'range';

/** Selection keyed by row id. `inclusive: false` means "all matching the query except these ids". */
export type GridSelectionState =
  | {
      readonly mode: GridSelectionMode;
      readonly inclusive: true;
      readonly ids: readonly string[];
    }
  | {
      readonly mode: GridSelectionMode;
      readonly inclusive: false;
      readonly except: readonly string[];
    };

export interface GridSelectionChange {
  readonly added: readonly string[];
  readonly removed: readonly string[];
  /** True when the change switched select-all-matching on. */
  readonly allMatching: boolean;
}

export interface SelectionEngineOptions {
  readonly mode?: GridSelectionMode;
  /** Rows that cannot be selected, such as group rows. */
  readonly isSelectable?: (rowId: string) => boolean;
}

export interface SelectionEngine {
  getSelection(): GridSelectionState;
  selectRows(ids: readonly string[]): void;
  deselectRows(ids: readonly string[]): void;
  /** Selects every row matching the current query without enumerating rows. */
  selectAll(): void;
  clear(): void;
  isSelected(rowId: string): boolean;
  /** Selected count given the number of rows matching the query. Independent of row count to compute. */
  getCount(matchingRowCount: number): number;
  /** Selects the rows between two ids (inclusive) in the given display order. Group rows are skipped. */
  selectRange(
    orderedIds: readonly string[],
    fromId: string,
    toId: string,
  ): void;
  /** Drops selected ids that no longer exist in the data. */
  pruneRows(existingIds: ReadonlySet<string>): void;
  /** Sorting keeps selection; a filter or query change ends select-all but keeps explicit ids. */
  notifyQueryChange(kind: 'sort' | 'filter'): void;
  /** Runs several changes and emits one selection:changed. */
  batch(run: () => void): void;
  on(listener: (change: GridSelectionChange) => void): () => void;
  setMode(mode: GridSelectionMode): void;
}

/** Headless selection engine. Other engines read selection only through this API. */
export function createSelectionEngine(
  options: SelectionEngineOptions = {},
): SelectionEngine {
  let mode: GridSelectionMode = options.mode ?? 'multi';
  const selectable = options.isSelectable ?? (() => true);
  let inclusive = true;
  // inclusive: the selected ids; exclusive: the excluded ids.
  let ids = new Set<string>();
  const listeners = new Set<(change: GridSelectionChange) => void>();
  let depth = 0;
  let pendingAdded = new Set<string>();
  let pendingRemoved = new Set<string>();
  let pendingAll = false;

  const note = (id: string, added: boolean) => {
    if (added) {
      if (!pendingRemoved.delete(id)) pendingAdded.add(id);
    } else if (!pendingAdded.delete(id)) pendingRemoved.add(id);
  };
  const flush = () => {
    if (depth > 0) return;
    if (!pendingAdded.size && !pendingRemoved.size && !pendingAll) return;
    const change: GridSelectionChange = {
      added: [...pendingAdded],
      removed: [...pendingRemoved],
      allMatching: pendingAll,
    };
    pendingAdded = new Set();
    pendingRemoved = new Set();
    pendingAll = false;
    for (const listener of [...listeners]) listener(change);
  };
  const mutate = (run: () => void) => {
    depth++;
    try {
      run();
    } finally {
      depth--;
    }
    flush();
  };
  const add = (id: string) => {
    if (!selectable(id)) return;
    if (inclusive) {
      if (!ids.has(id)) {
        ids.add(id);
        note(id, true);
      }
    } else if (ids.delete(id)) note(id, true);
  };
  const remove = (id: string) => {
    if (inclusive) {
      if (ids.delete(id)) note(id, false);
    } else if (!ids.has(id)) {
      ids.add(id);
      note(id, false);
    }
  };
  const isSelected = (id: string) =>
    inclusive ? ids.has(id) : selectable(id) && !ids.has(id);

  return {
    getSelection() {
      return inclusive
        ? { mode, inclusive: true, ids: [...ids] }
        : { mode, inclusive: false, except: [...ids] };
    },
    selectRows(list) {
      mutate(() => {
        // Single mode keeps only the last selectable id of a multi-select call.
        const chosen =
          mode === 'single'
            ? list.filter(selectable).slice(-1)
            : [...list];
        if (mode === 'single') {
          for (const id of [...ids]) if (!chosen.includes(id)) remove(id);
        }
        for (const id of chosen) add(id);
      });
    },
    deselectRows(list) {
      mutate(() => {
        for (const id of list) remove(id);
      });
    },
    selectAll() {
      if (mode === 'single') return;
      mutate(() => {
        if (inclusive) for (const id of ids) note(id, false);
        for (const id of ids) pendingRemoved.delete(id);
        inclusive = false;
        ids = new Set();
        pendingAll = true;
      });
    },
    clear() {
      mutate(() => {
        if (inclusive) for (const id of ids) note(id, false);
        else {
          pendingAll = false;
          for (const id of ids) pendingRemoved.delete(id);
        }
        inclusive = true;
        ids = new Set();
      });
    },
    isSelected,
    getCount(total) {
      return inclusive ? ids.size : Math.max(0, total - ids.size);
    },
    selectRange(ordered, from, to) {
      const a = ordered.indexOf(from);
      const b = ordered.indexOf(to);
      if (a < 0 || b < 0) return;
      mutate(() => {
        for (const id of ordered.slice(Math.min(a, b), Math.max(a, b) + 1))
          add(id);
      });
    },
    pruneRows(existing) {
      mutate(() => {
        for (const id of [...ids]) {
          if (existing.has(id)) continue;
          ids.delete(id);
          if (inclusive) note(id, false);
        }
      });
    },
    notifyQueryChange(kind) {
      if (kind === 'sort' || inclusive) return;
      mutate(() => {
        inclusive = true;
        ids = new Set();
      });
    },
    batch: mutate,
    on(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setMode(next) {
      mode = next;
    },
  };
}
