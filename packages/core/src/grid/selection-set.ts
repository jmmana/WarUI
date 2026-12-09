export interface RowSelectionSet {
  select(id: string): void;
  deselect(id: string): void;
  toggle(id: string): void;
  /** Selects every row, loaded or not, in O(1): the set switches to "all except". */
  selectAll(): void;
  clear(): void;
  isSelected(id: string): boolean;
  /** Number of selected rows given the grid's total row count. */
  count(total: number): number;
  /** Explicit ids when the set is a list; undefined when it means "all except". */
  ids(): string[] | undefined;
  /** Ids left out while everything is selected. */
  excluded(): string[];
  readonly mode: 'include' | 'exclude';
  /** Serializable form to send to the server for a bulk action. */
  toJSON(): { mode: 'include' | 'exclude'; ids: string[] };
}

/** Selection that works for rows that are not loaded: it stores ids, not positions. */
export function createRowSelectionSet(): RowSelectionSet {
  let mode: 'include' | 'exclude' = 'include';
  const ids = new Set<string>();
  const set: RowSelectionSet = {
    select(id) {
      if (mode === 'include') ids.add(id);
      else ids.delete(id);
    },
    deselect(id) {
      if (mode === 'include') ids.delete(id);
      else ids.add(id);
    },
    toggle(id) {
      if (set.isSelected(id)) set.deselect(id);
      else set.select(id);
    },
    selectAll() {
      mode = 'exclude';
      ids.clear();
    },
    clear() {
      mode = 'include';
      ids.clear();
    },
    isSelected: (id) => (mode === 'include' ? ids.has(id) : !ids.has(id)),
    count: (total) =>
      mode === 'include' ? ids.size : Math.max(0, total - ids.size),
    ids: () => (mode === 'include' ? [...ids] : undefined),
    excluded: () => (mode === 'exclude' ? [...ids] : []),
    get mode() {
      return mode;
    },
    toJSON: () => ({ mode, ids: [...ids] }),
  };
  return set;
}
