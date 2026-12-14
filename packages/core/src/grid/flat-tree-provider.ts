export interface FlatTreeItem<T = unknown> {
  readonly data: T;
  readonly depth: number;
  readonly hasChildren: boolean;
}

export interface FlatTreePage<T = unknown> {
  readonly items: readonly FlatTreeItem<T>[];
  readonly total: number;
}

export type TreeDataProvider<T = unknown> = (request: {
  start: number;
  count: number;
  expandedKeys: readonly string[];
}) => Promise<FlatTreePage<T>>;

export interface FlatTreeSource<T> {
  /** Row keys of loaded items for expansion. */
  readonly keyOf: (data: T) => string;
  readonly rowHeight: number;
  readonly onWarning?: (message: string) => void;
}

export interface FlatTreeModel<T> {
  load(start: number, count: number): Promise<readonly FlatTreeItem<T>[]>;
  toggle(key: string): void;
  /** Reloads loaded pages. Scroll position and expansion are kept. */
  refresh(): Promise<void>;
  readonly total: () => number;
  /** Full scroll height from the provider total. */
  readonly scrollHeight: () => number;
  readonly expanded: () => readonly string[];
  readonly at: (index: number) => FlatTreeItem<T> | undefined;
}

export function createFlatTreeModel<T>(
  provider: TreeDataProvider<T>,
  source: FlatTreeSource<T>,
): FlatTreeModel<T> {
  let total = 0;
  const cache = new Map<number, FlatTreeItem<T>>();
  const expanded = new Set<string>();
  let loaded: [number, number][] = [];
  let version = 0;
  const check = (
    items: readonly FlatTreeItem<T>[],
    before: FlatTreeItem<T> | undefined,
  ) => {
    let prev = before?.depth ?? -1;
    for (const it of items) {
      if (it.depth > prev + 1)
        source.onWarning?.(`Depth jumps from ${prev} to ${it.depth}.`);
      prev = it.depth;
    }
  };
  const fetch = async (start: number, count: number) => {
    const mine = version;
    const page = await provider({ start, count, expandedKeys: [...expanded] });
    if (mine !== version) return fetch(start, count);
    total = page.total;
    check(page.items, cache.get(start - 1));
    page.items.forEach((it, i) => cache.set(start + i, it));
    return page.items;
  };
  return {
    total: () => total,
    scrollHeight: () => total * source.rowHeight,
    expanded: () => [...expanded],
    at: (i) => cache.get(i),
    async load(start, count) {
      loaded = [...loaded, [start, count]];
      return fetch(start, count);
    },
    toggle(key) {
      if (!expanded.delete(key)) expanded.add(key);
      version++;
      cache.clear();
    },
    async refresh() {
      cache.clear();
      const ranges = loaded;
      loaded = [];
      for (const [s, c] of ranges) await this.load(s, c);
    },
  };
}
