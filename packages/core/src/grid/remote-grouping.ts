/** GRID-A16-F25, F26: server-side grouping with caching and declared capabilities. */

export interface GroupRequest {
  readonly groupBy: readonly string[];
  readonly groupKeys: readonly unknown[];
  readonly aggregates: Readonly<Record<string, string>>;
  readonly sort?: {
    readonly column: string;
    readonly direction: 'asc' | 'desc';
  };
}

export interface GroupResponse {
  /** Group rows `{ key, count, aggregates }`, or leaf rows at the last level. */
  readonly rows: readonly Readonly<Record<string, unknown>>[];
  readonly rowCount?: number;
  readonly aggregates?: Readonly<Record<string, unknown>>;
}

export interface RemoteGroupingCapabilities {
  readonly groupableColumns?: readonly string[];
  readonly aggregators?: readonly string[];
  readonly maxGroupDepth?: number;
  readonly sortGroupsByAggregate?: boolean;
  readonly grandTotal?: boolean;
  readonly expandAll?: boolean;
}

export interface RemoteGroupRow {
  readonly kind: 'group' | 'leaf' | 'loading' | 'error';
  readonly id: string;
  readonly level: number;
  readonly path: readonly unknown[];
  readonly data?: Readonly<Record<string, unknown>>;
  readonly expanded?: boolean;
  readonly message?: string;
}

export interface RemoteGroupingOptions {
  readonly getRows: (request: GroupRequest) => Promise<GroupResponse>;
  readonly groupBy: readonly string[];
  readonly aggregates?: Readonly<Record<string, string>>;
  readonly capabilities?: RemoteGroupingCapabilities;
  /** Cached children are reused this long. Defaults to 30 seconds. */
  readonly cacheTtl?: number;
  readonly now?: () => number;
  readonly onChange?: () => void;
  readonly onRemoteLoadError?: (error: unknown, request: GroupRequest) => void;
  readonly onCapabilityViolation?: (reason: string) => void;
}

interface Entry {
  status: 'loading' | 'ready' | 'error';
  at: number;
  response?: GroupResponse;
  message?: string;
}

export function createRemoteGrouping(options: RemoteGroupingOptions) {
  let capabilities = options.capabilities ?? {};
  let aggregates = options.aggregates ?? {};
  let sort: GroupRequest['sort'];
  let groupBy: readonly string[] = [];
  let generation = 0;
  const cache = new Map<string, Entry>();
  const open = new Set<string>();
  const ttl = options.cacheTtl ?? 30_000;
  const now = options.now ?? (() => Date.now());
  const changed = () => options.onChange?.();

  /** Why a grouping is not allowed, or undefined when it is. */
  const check = (next: readonly string[]): string | undefined => {
    const max = capabilities.maxGroupDepth;
    if (max !== undefined && next.length > max)
      return `The server groups at most ${max} level${max === 1 ? '' : 's'}.`;
    const allowed = capabilities.groupableColumns;
    const bad = allowed && next.find((id) => !allowed.includes(id));
    return bad ? `The server cannot group by "${bad}".` : undefined;
  };
  const refuse = (reason: string) => {
    options.onCapabilityViolation?.(reason);
    return false;
  };

  const request = (path: readonly unknown[]): GroupRequest => ({
    groupBy,
    groupKeys: path,
    aggregates,
    ...(sort && { sort }),
  });

  const load = (path: readonly unknown[], force = false) => {
    const key = JSON.stringify(path);
    const hit = cache.get(key);
    if (
      !force &&
      hit &&
      (hit.status === 'loading' ||
        (hit.status === 'ready' && now() - hit.at < ttl))
    )
      return;
    const asked = generation;
    const sent = request(path);
    const entry: Entry = { status: 'loading', at: now() };
    cache.set(key, entry);
    changed();
    void options.getRows(sent).then(
      (response) => {
        // A regrouping or re-sort makes older answers stale.
        if (asked !== generation || cache.get(key) !== entry) return;
        cache.set(key, { status: 'ready', at: now(), response });
        changed();
      },
      (error: unknown) => {
        if (asked !== generation || cache.get(key) !== entry) return;
        cache.set(key, {
          status: 'error',
          at: now(),
          message: error instanceof Error ? error.message : String(error),
        });
        options.onRemoteLoadError?.(error, sent);
        changed();
      },
    );
  };

  const reset = () => {
    generation++;
    cache.clear();
    open.clear();
    load([]);
  };

  const setGroupBy = (next: readonly string[]): boolean => {
    const reason = check(next);
    if (reason) return refuse(reason);
    groupBy = [...next];
    reset();
    return true;
  };

  const getDisplayRows = (): RemoteGroupRow[] => {
    const list: RemoteGroupRow[] = [];
    const walk = (path: readonly unknown[]) => {
      const key = JSON.stringify(path);
      const entry = cache.get(key);
      const level = path.length;
      if (!entry || entry.status !== 'ready') {
        list.push({
          kind: entry?.status === 'error' ? 'error' : 'loading',
          id: `${entry?.status ?? 'loading'}:${key}`,
          level,
          path,
          ...(entry?.message && { message: entry.message }),
        });
        return;
      }
      entry.response!.rows.forEach((data, index) => {
        if (level >= groupBy.length) {
          list.push({
            kind: 'leaf',
            id: `leaf:${key}:${index}`,
            level,
            path,
            data,
          });
          return;
        }
        const child = [...path, data.key];
        const childKey = JSON.stringify(child);
        const expanded = open.has(childKey);
        list.push({
          kind: 'group',
          id: `group:${childKey}`,
          level,
          path: child,
          data,
          expanded,
        });
        if (expanded) walk(child);
      });
    };
    walk([]);
    return list;
  };

  const first = check(options.groupBy);
  if (first) refuse(first);
  groupBy = first ? [] : [...options.groupBy];
  load([]);

  return {
    getDisplayRows,
    getGroupBy: () => groupBy,
    setGroupBy,
    check,
    toggle(path: readonly unknown[]) {
      const key = JSON.stringify(path);
      if (open.delete(key)) changed();
      else {
        open.add(key);
        load(path);
        changed();
      }
    },
    retry: (path: readonly unknown[]) => load(path, true),
    setSort(next: GroupRequest['sort']): boolean {
      if (
        next &&
        next.column in aggregates &&
        capabilities.sortGroupsByAggregate === false
      )
        return refuse('The server cannot sort groups by an aggregate.');
      sort = next;
      reset();
      return true;
    },
    setAggregate(column: string, name: string): boolean {
      if (capabilities.aggregators && !capabilities.aggregators.includes(name))
        return refuse(`The server has no "${name}" aggregator.`);
      aggregates = { ...aggregates, [column]: name };
      reset();
      return true;
    },
    supportedAggregators: (all: readonly string[]) =>
      all.filter((name) => capabilities.aggregators?.includes(name) ?? true),
    expandAll(): boolean {
      if (capabilities.expandAll === false)
        return refuse('The server does not support expanding every group.');
      for (const row of getDisplayRows())
        if (row.kind === 'group' && !row.expanded) {
          open.add(JSON.stringify(row.path));
          load(row.path);
        }
      changed();
      return true;
    },
    setCapabilities(next: RemoteGroupingCapabilities) {
      capabilities = next;
      const reason = check(groupBy);
      if (reason) {
        refuse(reason);
        setGroupBy(
          groupBy
            .filter((id) => next.groupableColumns?.includes(id) ?? true)
            .slice(0, next.maxGroupDepth),
        );
      }
      changed();
    },
    getCapabilities: () => capabilities,
  };
}
