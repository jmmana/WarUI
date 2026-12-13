export interface PagerPaginationState {
  readonly page: number;
  readonly pageSize: number;
  readonly totalRows: number | null;
  readonly pageCount: number | null;
}

export interface PagerCommands {
  goToPage(page: number): void;
  setPageSize(size: number): void;
}

export type PagerPart = 'sizeSelector' | 'info' | 'buttons';

export interface PaginationHub {
  getPaginationState(): PagerPaginationState;
  /** Attaches a custom pager or part. It receives the state now and on every change. Returns the detach function. */
  attach(pager: {
    render: (state: PagerPaginationState, commands: PagerCommands) => void;
    part?: PagerPart;
  }): () => void;
  readonly commands: PagerCommands;
  readonly attached: () => number;
  /** The grid is destroyed. Commands of external pagers become no-ops. */
  destroy(): void;
  setTotal(total: number | null): void;
}

export function createPaginationHub(options: {
  page?: number;
  pageSize?: number;
  totalRows?: number | null;
  onPaginationChange?: (state: PagerPaginationState) => void;
  announce?: (message: string) => void;
  persist?: (state: PagerPaginationState) => void;
}): PaginationHub {
  let page = options.page ?? 0;
  let pageSize = options.pageSize ?? 10;
  let total = options.totalRows ?? null;
  let destroyed = false;
  const pagers = new Set<{
    render: (state: PagerPaginationState, commands: PagerCommands) => void;
    part?: PagerPart;
  }>();
  const state = (): PagerPaginationState => ({
    page,
    pageSize,
    totalRows: total,
    pageCount: total === null ? null : Math.max(1, Math.ceil(total / pageSize)),
  });
  const publish = () => {
    const s = state();
    for (const p of pagers) p.render(s, commands);
    options.onPaginationChange?.(s);
    options.persist?.(s);
  };
  const commands: PagerCommands = {
    goToPage(next) {
      if (destroyed) return;
      const max = state().pageCount;
      page = Math.max(0, max === null ? next : Math.min(next, max - 1));
      options.announce?.(`Page ${page + 1}`);
      publish();
    },
    setPageSize(size) {
      if (destroyed || size < 1) return;
      const first = page * pageSize;
      pageSize = size;
      page = Math.floor(first / size);
      options.announce?.(`${size} rows per page`);
      publish();
    },
  };
  return {
    commands,
    getPaginationState: state,
    attached: () => pagers.size,
    attach(pager) {
      pagers.add(pager);
      pager.render(state(), commands);
      return () => void pagers.delete(pager);
    },
    setTotal(next) {
      total = next;
      publish();
    },
    destroy() {
      destroyed = true;
      pagers.clear();
    },
  };
}
