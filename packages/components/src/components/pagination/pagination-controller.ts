/** Page state shared by several pagination views. */
export interface WarPaginationControllerState {
  page: number;
  pageSize: number;
  totalItems: number;
}

export interface WarPaginationController {
  getState(): WarPaginationControllerState;
  setPage(page: number): boolean;
  setPageSize(pageSize: number): void;
  setTotalItems(totalItems: number): void;
  /** Calls the listener after every change; returns an unsubscribe function. */
  subscribe(
    listener: (state: WarPaginationControllerState) => void,
  ): () => void;
  dispose(): void;
}

/** Creates a headless state holder that any number of pagers can bind to. */
export function createPaginationController(
  options: Partial<WarPaginationControllerState> = {},
): WarPaginationController {
  let state: WarPaginationControllerState = {
    page: options.page ?? 1,
    pageSize: options.pageSize ?? 10,
    totalItems: options.totalItems ?? 0,
  };
  const listeners = new Set<(s: WarPaginationControllerState) => void>();
  const count = () => Math.max(1, Math.ceil(state.totalItems / state.pageSize));
  const set = (next: WarPaginationControllerState): boolean => {
    const page = Math.max(1, Math.min(count(), Math.floor(next.page)));
    const merged = { ...next, page };
    if (
      merged.page === state.page &&
      merged.pageSize === state.pageSize &&
      merged.totalItems === state.totalItems
    )
      return false;
    state = merged;
    for (const listener of [...listeners]) listener({ ...state });
    return true;
  };
  return {
    getState: () => ({ ...state }),
    setPage(page) {
      const before = state.page;
      const total = state.totalItems;
      set({ ...state, page });
      return before !== state.page || total !== state.totalItems;
    },
    setPageSize(pageSize) {
      if (pageSize >= 1) set({ ...state, pageSize: Math.floor(pageSize) });
    },
    setTotalItems(totalItems) {
      if (totalItems >= 0) set({ ...state, totalItems });
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispose() {
      listeners.clear();
    },
  };
}
