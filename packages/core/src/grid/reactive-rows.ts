import { GridConfigError, type GridApi } from './create-grid.js';
import { createRowTransactions } from './row-transactions.js';

/** What one commit changed. Ids are strings. */
export interface ReactiveCommit {
  readonly added: readonly string[];
  readonly removed: readonly string[];
  readonly updated: readonly string[];
  /** True when row order had to be re-applied after the keyed transaction. */
  readonly reordered: boolean;
}

export type BindingChange =
  | { readonly type: 'attached' }
  | { readonly type: 'commit'; readonly commit: ReactiveCommit }
  | { readonly type: 'replaced' }
  | { readonly type: 'disposed' };

export interface ObserveRowsOptions<TRow extends object> {
  readonly getRowId: (row: TRow, index: number) => string | number;
  /**
   * 'microtask' (default) publishes once per task after the last change.
   * 'manual' publishes only on `flush()` or at the end of `batch()`.
   */
  readonly commitMode?: 'microtask' | 'manual';
  readonly onCommit?: (commit: ReactiveCommit) => void;
  /** Applies a commit. Receives the current raw rows in order. */
  readonly apply?: (
    commit: ReactiveCommit,
    rows: readonly TRow[],
  ) => { readonly reordered?: boolean } | void;
  readonly onWarning?: (message: string) => void;
}

export interface ObservedRows<TRow extends object> {
  /** The observable array. Mutate rows through this reference to be tracked. */
  readonly reactiveRows: TRow[];
  /** The plain array behind it. Writes made here are not tracked. */
  readonly raw: readonly TRow[];
  /** Runs `fn` and publishes once, however many fields or rows it changed. */
  batch<T>(fn: () => T): T;
  /** Publishes pending changes now. Returns undefined when nothing changed. */
  flush(): ReactiveCommit | undefined;
  /** Marks a row changed after a write through a raw reference. */
  markDirty(rowOrId: TRow | string): void;
  /** Detects structural changes made through raw references, comparing by id. */
  resync(): ReactiveCommit | undefined;
  dispose(): void;
}

const MUTATORS = new Set(['length']);

/**
 * Deep observable rows. Array mutations (push, pop, shift, unshift, splice,
 * sort, reverse, index and length assignment) and row property assignments,
 * including nested objects, made through `reactiveRows` are recorded and
 * published as one keyed commit.
 */
export function observeRows<TRow extends object>(
  rows: TRow[],
  options: ObserveRowsOptions<TRow>,
): ObservedRows<TRow> {
  if (!Array.isArray(rows))
    throw new GridConfigError('rows', 'expected an array');
  if (typeof options?.getRowId !== 'function')
    throw new GridConfigError('getRowId', 'expected a function');
  const idOf = (row: TRow, index: number) =>
    String(options.getRowId(row, index));

  const toRaw = new WeakMap<object, object>();
  const proxies = new WeakMap<object, object>();
  let known = new Map<string, TRow>();
  const knownIds = new WeakMap<object, string>();
  const dirty = new Set<TRow>();
  let structural = false;
  let scheduled = false;
  let depth = 0;
  let disposed = false;

  const remember = () => {
    known = new Map();
    rows.forEach((row, i) => {
      const id = idOf(row, i);
      if (known.has(id))
        options.onWarning?.(`Duplicate row id "${id}"; the last one wins`);
      known.set(id, row);
      knownIds.set(row, id);
    });
  };
  remember();

  const unwrap = <T>(v: T): T =>
    (typeof v === 'object' && v !== null && toRaw.get(v as object)
      ? toRaw.get(v as object)
      : v) as T;

  const changed = (owner: TRow | undefined) => {
    if (disposed) return;
    if (owner) dirty.add(owner);
    else structural = true;
    if ((options.commitMode ?? 'microtask') === 'microtask' && depth === 0)
      schedule();
  };
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      flush();
    });
  };

  const wrap = <T extends object>(value: T, owner: TRow | undefined): T => {
    const existing = proxies.get(value);
    if (existing) return existing as T;
    const isRowLevel = owner === undefined;
    const proxy = new Proxy(value, {
      get(target, prop, receiver) {
        const v = Reflect.get(target, prop, receiver) as unknown;
        return typeof v === 'object' && v !== null && !(v instanceof Date)
          ? wrap(
              v,
              owner ?? (isRowLevel ? (value as unknown as TRow) : undefined),
            )
          : v;
      },
      set(target, prop, newValue, receiver) {
        const raw = unwrap(newValue) as unknown;
        const had = Reflect.get(target, prop) as unknown;
        const ok = Reflect.set(target, prop, raw, receiver);
        if (ok && !Object.is(had, raw))
          changed(owner ?? (value as unknown as TRow));
        return ok;
      },
      deleteProperty(target, prop) {
        const had = Reflect.has(target, prop);
        const ok = Reflect.deleteProperty(target, prop);
        if (ok && had) changed(owner ?? (value as unknown as TRow));
        return ok;
      },
    });
    proxies.set(value, proxy);
    toRaw.set(proxy, value);
    return proxy;
  };

  const arrayProxy = new Proxy(rows, {
    get(target, prop, receiver) {
      const v = Reflect.get(target, prop, receiver) as unknown;
      if (typeof prop === 'string' && /^\d+$/.test(prop))
        return typeof v === 'object' && v !== null ? wrap(v, undefined) : v;
      return v;
    },
    set(target, prop, newValue, receiver) {
      const isIndex = typeof prop === 'string' && /^\d+$/.test(prop);
      const raw = isIndex ? (unwrap(newValue) as unknown) : newValue;
      const had = Reflect.get(target, prop) as unknown;
      const ok = Reflect.set(target, prop, raw, receiver);
      if (ok && (isIndex || MUTATORS.has(String(prop))) && !Object.is(had, raw))
        changed(undefined);
      return ok;
    },
    deleteProperty(target, prop) {
      const ok = Reflect.deleteProperty(target, prop);
      if (ok) changed(undefined);
      return ok;
    },
  });
  // Array methods such as map and iteration read elements through `get`, so
  // rows reach callers as observable proxies.

  function flush(): ReactiveCommit | undefined {
    if (disposed) return undefined;
    const dirtyRows = [...dirty];
    dirty.clear();
    const wasStructural = structural;
    structural = false;
    if (!wasStructural && dirtyRows.length === 0) return undefined;

    const added: string[] = [];
    const removed: string[] = [];
    const updated = new Set<string>();
    let identityChanged = false;
    for (const row of dirtyRows) {
      const before = knownIds.get(row);
      const index = rows.indexOf(row);
      if (index < 0) continue;
      if (before !== undefined && before !== idOf(row, index))
        identityChanged = true;
    }
    if (wasStructural || identityChanged) {
      const next = new Map<string, TRow>();
      rows.forEach((row, i) => next.set(idOf(row, i), row));
      for (const [id, row] of next) {
        const old = known.get(id);
        if (old === undefined) added.push(id);
        else if (old !== row || dirty.has(row) || dirtyRows.includes(row))
          updated.add(id);
      }
      for (const id of known.keys()) if (!next.has(id)) removed.push(id);
      for (const row of dirtyRows) {
        const index = rows.indexOf(row);
        if (index >= 0) {
          const id = idOf(row, index);
          if (!added.includes(id)) updated.add(id);
        }
      }
      known = next;
      next.forEach((row, id) => knownIds.set(row, id));
    } else {
      for (const row of dirtyRows) {
        const id = knownIds.get(row);
        if (id !== undefined) updated.add(id);
      }
    }
    if (added.length + removed.length + updated.size === 0 && !wasStructural)
      return undefined;
    const commit: ReactiveCommit = {
      added,
      removed,
      updated: [...updated],
      reordered: false,
    };
    const applied = options.apply?.(commit, rows);
    const final: ReactiveCommit = {
      ...commit,
      reordered: applied?.reordered === true,
    };
    options.onCommit?.(final);
    return final;
  }

  return {
    reactiveRows: arrayProxy,
    raw: rows,
    batch(fn) {
      depth += 1;
      try {
        return fn();
      } finally {
        depth -= 1;
        if (depth === 0) flush();
      }
    },
    flush,
    markDirty(rowOrId) {
      const row =
        typeof rowOrId === 'string' ? known.get(rowOrId) : unwrap(rowOrId);
      if (row) changed(row);
    },
    resync() {
      structural = true;
      return flush();
    },
    dispose() {
      disposed = true;
      dirty.clear();
      structural = false;
      known.clear();
    },
  };
}

export interface ReactiveBindingOptions<TRow extends object> {
  readonly rows: TRow[];
  readonly getRowId: (row: TRow, index: number) => string | number;
  readonly commitMode?: 'microtask' | 'manual';
  readonly onBindingChange?: (change: BindingChange) => void;
  /** Polite live-region text for structural changes, such as '2 added, 1 removed'. */
  readonly onSummary?: (summary: string) => void;
  readonly onWarning?: (message: string) => void;
}

export interface ReactiveBinding<TRow extends object> {
  readonly reactiveRows: TRow[];
  batch<T>(fn: () => T): T;
  flush(): ReactiveCommit | undefined;
  /** Detaches the old observable array and binds a new one. */
  replaceRows(rows: TRow[]): TRow[];
  dispose(): void;
}

/**
 * Binds an observable array to a grid. Commits become keyed transactions
 * (remove, update, add), so selection, focus and scroll follow row ids.
 */
export function bindReactiveRows<TRow extends object>(
  api: GridApi<TRow>,
  options: ReactiveBindingOptions<TRow>,
): ReactiveBinding<TRow> {
  const transactions = createRowTransactions(api, {
    getRowId: options.getRowId,
    ...(options.onWarning ? { onWarning: options.onWarning } : {}),
    ...(options.onSummary ? { onSummary: options.onSummary } : {}),
  });
  let observed: ObservedRows<TRow> | undefined;
  let disposed = false;

  const apply = (
    commit: ReactiveCommit,
    rows: readonly TRow[],
  ): { reordered: boolean } => {
    const byId = new Map<string, TRow>();
    rows.forEach((r, i) => byId.set(String(options.getRowId(r, i)), r));
    const addedSet = new Set(commit.added);
    const indexes = commit.added.map((id) =>
      rows.indexOf(byId.get(id) as TRow),
    );
    const contiguous = indexes.every(
      (v, i) => i === 0 || v === indexes[i - 1]! + 1,
    );
    const firstAdd = indexes[0];
    if (commit.added.length || commit.removed.length || commit.updated.length)
      transactions.applyTransaction({
        remove: commit.removed
          .map((id) => api.getRowNode(id)?.data)
          .filter((r): r is TRow => r !== undefined),
        update: commit.updated
          .filter((id) => !addedSet.has(id))
          .map((id) => byId.get(id))
          .filter((r): r is TRow => r !== undefined),
        add: commit.added.map((id) => byId.get(id) as TRow),
        ...(commit.added.length && contiguous && firstAdd !== undefined
          ? { addIndex: firstAdd }
          : {}),
      });
    // Order is part of the contract: verify and re-apply when it drifted.
    const current = api.getState().rows;
    let same = current.length === rows.length;
    for (let i = 0; same && i < rows.length; i++)
      if (current[i] !== rows[i]) same = false;
    if (!same) api.setRows([...rows]);
    return { reordered: !same };
  };

  const attach = (rows: TRow[]) => {
    observed = observeRows(rows, {
      getRowId: options.getRowId,
      ...(options.commitMode ? { commitMode: options.commitMode } : {}),
      ...(options.onWarning ? { onWarning: options.onWarning } : {}),
      apply,
      onCommit: (commit) =>
        options.onBindingChange?.({ type: 'commit', commit }),
    });
    const current = api.getState().rows;
    if (current.length !== rows.length || current.some((r, i) => r !== rows[i]))
      api.setRows([...rows]);
    return observed;
  };
  attach(options.rows);
  options.onBindingChange?.({ type: 'attached' });

  return {
    get reactiveRows() {
      return (observed as ObservedRows<TRow>).reactiveRows;
    },
    batch: (fn) => (observed as ObservedRows<TRow>).batch(fn),
    flush: () => observed?.flush(),
    replaceRows(rows) {
      if (disposed) throw new GridConfigError('binding', 'already disposed');
      observed?.dispose();
      const next = attach(rows);
      options.onBindingChange?.({ type: 'replaced' });
      return next.reactiveRows;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      observed?.dispose();
      options.onBindingChange?.({ type: 'disposed' });
    },
  };
}
