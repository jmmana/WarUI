export type DynamicSortDirection = 'asc' | 'desc';

export interface DynamicColumnDef {
  /** Stable id. Defaults to `field`; duplicates get a numeric suffix. */
  readonly colId?: string;
  readonly field?: string;
  readonly headerName?: string;
  readonly width?: number;
  readonly pinned?: 'left' | 'right' | null;
}

/** User-applied state of one column, kept while its colId stays. */
export interface DynamicColumnState {
  readonly colId: string;
  readonly width: number;
  readonly sort: DynamicSortDirection | null;
  readonly pinned: 'left' | 'right' | null;
  readonly filter: string | null;
}

export interface ColumnsChangedEvent {
  readonly added: readonly string[];
  readonly removed: readonly string[];
  /** Ids whose headerName changed. State is untouched for them. */
  readonly renamed: readonly string[];
}

export interface DynamicColumnsOptions {
  readonly columnDefs: readonly DynamicColumnDef[];
  /** Keep the order the user dragged for ids that stay. Defaults to false. */
  readonly maintainColumnOrder?: boolean;
  readonly defaultWidth?: number;
  readonly onColumnsChanged?: (event: ColumnsChangedEvent) => void;
  /** Receives 'Column X removed' style messages for a live region. */
  readonly announce?: (message: string) => void;
}

export interface DynamicColumns {
  /** Replaces the column definitions. Matching colIds keep their state. */
  setColumnDefs(defs: readonly DynamicColumnDef[]): ColumnsChangedEvent;
  getColumnIds(): readonly string[];
  getHeaderName(colId: string): string;
  getColumnState(): readonly DynamicColumnState[];
  setColumnWidth(colId: string, width: number): void;
  setSort(colId: string, sort: DynamicSortDirection | null): void;
  setFilter(colId: string, filter: string | null): void;
  /** Moves a column to a final index, as a user drag would. */
  moveColumn(colId: string, toIndex: number): void;
  resetColumnState(): void;
  setFocusedColumn(colId: string | undefined): void;
  /** Column that holds focus after the last change, or undefined. */
  getFocusedColumn(): string | undefined;
  /** Value for aria-colcount. */
  getColumnCount(): number;
  dispose(): void;
}

/** Resolves ids: colId, else field, else `col`; duplicates become `id_2`, `id_3`. */
export function deriveColIds(defs: readonly DynamicColumnDef[]): string[] {
  const used = new Set<string>();
  for (const def of defs) if (def.colId) used.add(def.colId);
  return defs.map((def) => {
    if (def.colId) return def.colId;
    const base = def.field ?? 'col';
    let id = base;
    let n = 1;
    while (used.has(id)) id = `${base}_${++n}`;
    used.add(id);
    return id;
  });
}

/** Dynamic column definitions with per-colId state preservation. */
export function createDynamicColumns(
  options: DynamicColumnsOptions,
): DynamicColumns {
  const defaultWidth = options.defaultWidth ?? 120;
  let defs = new Map<string, DynamicColumnDef>();
  let order: string[] = [];
  let state = new Map<string, DynamicColumnState>();
  let focused: string | undefined;
  let disposed = false;

  const fresh = (id: string, def: DynamicColumnDef): DynamicColumnState => ({
    colId: id,
    width: def.width ?? defaultWidth,
    sort: null,
    pinned: def.pinned ?? null,
    filter: null,
  });
  const patch = (id: string, change: Partial<DynamicColumnState>) => {
    const current = state.get(id);
    if (current) state.set(id, { ...current, ...change });
  };
  const name = (id: string) =>
    defs.get(id)?.headerName ?? defs.get(id)?.field ?? id;

  function apply(next: readonly DynamicColumnDef[]): ColumnsChangedEvent {
    const ids = deriveColIds(next);
    const nextDefs = new Map(ids.map((id, i) => [id, next[i]!] as const));
    const removed = order.filter((id) => !nextDefs.has(id));
    const added = ids.filter((id) => !defs.has(id));
    const renamed = ids.filter(
      (id) =>
        defs.has(id) &&
        defs.get(id)!.headerName !== nextDefs.get(id)!.headerName,
    );
    const nextState = new Map<string, DynamicColumnState>();
    for (const id of ids)
      nextState.set(id, state.get(id) ?? fresh(id, nextDefs.get(id)!));
    // The previous order lookup must run before `defs` is replaced.
    const previousIndex = order;
    const removedFocus = focused !== undefined && removed.includes(focused);
    let fallback: string | undefined;
    if (removedFocus) {
      const at = previousIndex.indexOf(focused!);
      fallback =
        previousIndex.slice(at + 1).find((id) => nextDefs.has(id)) ??
        previousIndex
          .slice(0, at)
          .reverse()
          .find((id) => nextDefs.has(id));
    }
    const removedNames = removed.map(name);
    let nextOrder = ids;
    if (options.maintainColumnOrder) {
      const kept = previousIndex.filter((id) => nextDefs.has(id));
      nextOrder = [...kept, ...ids.filter((id) => !kept.includes(id))];
    }
    defs = nextDefs;
    state = nextState;
    order = nextOrder;
    if (removedFocus) focused = fallback;
    for (const label of removedNames)
      options.announce?.(`Column ${label} removed`);
    return { added, removed, renamed };
  }

  apply(options.columnDefs);

  return {
    setColumnDefs(next) {
      if (disposed) return { added: [], removed: [], renamed: [] };
      const event = apply(next);
      options.onColumnsChanged?.(event);
      return event;
    },
    getColumnIds: () => [...order],
    getHeaderName: name,
    getColumnState: () => order.map((id) => ({ ...state.get(id)! })),
    setColumnWidth: (id, width) => patch(id, { width: Math.max(20, width) }),
    setSort(id, sort) {
      if (!state.has(id)) return;
      if (sort !== null)
        for (const key of state.keys()) patch(key, { sort: null });
      patch(id, { sort });
    },
    setFilter: (id, filter) => patch(id, { filter }),
    moveColumn(id, toIndex) {
      const from = order.indexOf(id);
      if (from < 0) return;
      order.splice(from, 1);
      order.splice(Math.max(0, Math.min(toIndex, order.length)), 0, id);
    },
    resetColumnState() {
      for (const id of order) state.set(id, fresh(id, defs.get(id)!));
    },
    setFocusedColumn: (id) => {
      focused = id !== undefined && defs.has(id) ? id : undefined;
    },
    getFocusedColumn: () => focused,
    getColumnCount: () => order.length,
    dispose() {
      disposed = true;
    },
  };
}
