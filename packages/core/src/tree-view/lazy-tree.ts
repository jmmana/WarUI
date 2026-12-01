import type { Subscribable } from '../listbox/async-source.js';

/** Why the data changed. Always present on a `dataChange` event. */
export type DataChangeCause = 'snapshot' | 'api' | 'observable' | 'lazyLoad';

export interface AddedEntry<T> {
  key: string;
  parentKey: string | undefined;
  index: number;
  item: T;
}

export interface RemovedEntry {
  key: string;
  parentKey: string | undefined;
}

export interface UpdatedEntry<T> {
  key: string;
  item: T;
  /** Names of the changed top-level fields. Omitted when they cannot be computed. */
  changedFields?: string[];
}

/** A serialisable diff (when the items are). */
export interface DataDiff<T> {
  added: AddedEntry<T>[];
  removed: RemovedEntry[];
  updated: UpdatedEntry<T>[];
}

export interface DataChangeEvent<T> {
  cause: DataChangeCause;
  diff: DataDiff<T>;
  /** The node whose children were loaded, for `lazyLoad`. */
  parentKey?: string;
}

export interface LoadingChangeEvent {
  key: string;
  loading: boolean;
  /** Number of children loaded, when a load finished successfully. */
  count?: number;
}

export interface LoadErrorEvent {
  key: string;
  error: unknown;
}

export interface TreeDataEvents<T> {
  dataChange: DataChangeEvent<T>;
  loadingChange: LoadingChangeEvent;
  loadError: LoadErrorEvent;
}

export interface TreeDataNode<T> {
  readonly key: string;
  readonly item: T;
  readonly parentKey: string | undefined;
  /** `undefined` while the children are not loaded. */
  readonly children: readonly TreeDataNode<T>[] | undefined;
}

export interface TreeDataOptions<T> {
  getKey: (item: T) => string;
  /** Tells whether a node that is not loaded yet may have children. */
  nodeHasChildren?: (item: T) => boolean;
  loadChildren?: (
    item: T,
    context: { signal: AbortSignal },
  ) => Promise<readonly T[]>;
  /** Keep loaded children after a collapse. Default `true`. */
  cache?: boolean;
  /** Lets a renderer delay events until its DOM is updated. Default: run at once. */
  deferEvents?: (flush: () => void) => void;
}

export interface ReloadOptions {
  /** Also reload expanded, loaded descendants. */
  recursive?: boolean;
  /** Parallel reloads for the recursive option. Default 4. */
  concurrency?: number;
}

/** Keys clash with each other or with a node elsewhere in the tree. */
export class DuplicateKeyError extends Error {
  override name = 'DuplicateKeyError';

  constructor(readonly keys: readonly string[]) {
    super(`Duplicate tree node keys: ${keys.join(', ')}.`);
  }
}

interface MutableNode<T> {
  key: string;
  item: T;
  parentKey: string | undefined;
  children: MutableNode<T>[] | undefined;
}

function emptyDiff<T>(): DataDiff<T> {
  return { added: [], removed: [], updated: [] };
}

function isEmpty<T>(diff: DataDiff<T>): boolean {
  return !diff.added.length && !diff.removed.length && !diff.updated.length;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  const keys = Object.keys(left);
  return (
    keys.length === Object.keys(right).length &&
    keys.every(
      (k) =>
        Object.prototype.hasOwnProperty.call(right, k) &&
        deepEqual(left[k], right[k]),
    )
  );
}

/** `undefined`: equal. An empty array: changed, but the fields cannot be computed. */
function changedFields(previous: unknown, next: unknown): string[] | undefined {
  if (previous === next) return undefined;
  if (isRecord(previous) && isRecord(next)) {
    const keys = new Set([...Object.keys(previous), ...Object.keys(next)]);
    const changed = [...keys].filter((k) => !deepEqual(previous[k], next[k]));
    return changed.length ? changed : undefined;
  }
  return deepEqual(previous, next) ? undefined : [];
}

function mergeDiff<T>(into: DataDiff<T>, from: DataDiff<T>): void {
  into.added.push(...from.added);
  into.removed.push(...from.removed);
  into.updated.push(...from.updated);
}

/**
 * Data model of a tree with diff-based reconciliation, lazy children and a typed
 * `dataChange` event. Nodes keep their identity while their key exists.
 */
export class TreeData<T> {
  private rootNodes: MutableNode<T>[] = [];
  private readonly index = new Map<string, MutableNode<T>>();
  private readonly expanded = new Set<string>();
  private readonly errors = new Map<string, unknown>();
  private readonly inflight = new Map<
    string,
    { controller: AbortController; promise: Promise<DataDiff<T>> }
  >();
  private readonly handlers = new Map<string, Set<(payload: unknown) => void>>();
  private readonly listeners = new Set<() => void>();

  constructor(private readonly options: TreeDataOptions<T>) {}

  get roots(): readonly TreeDataNode<T>[] {
    return this.rootNodes;
  }

  get(key: string): TreeDataNode<T> | undefined {
    return this.index.get(key);
  }

  isExpanded(key: string): boolean {
    return this.expanded.has(key);
  }

  isLoading(key: string): boolean {
    return this.inflight.has(key);
  }

  /** The last load error of a node, until it is retried or collapsed. */
  errorOf(key: string): unknown {
    return this.errors.get(key);
  }

  hasChildren(key: string): boolean {
    const node = this.index.get(key);
    if (!node) return false;
    if (node.children) return node.children.length > 0;
    return this.options.nodeHasChildren?.(node.item) === true;
  }

  /** Called after every state change, before the events of that change. */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  on<E extends keyof TreeDataEvents<T>>(
    type: E,
    listener: (payload: TreeDataEvents<T>[E]) => void,
  ): () => void {
    let set = this.handlers.get(type);
    if (!set) {
      set = new Set();
      this.handlers.set(type, set);
    }
    const handler = listener as (payload: unknown) => void;
    set.add(handler);
    return () => set.delete(handler);
  }

  /** Replaces the root level, keeping nodes (and their loaded subtrees) whose key survives. */
  setSnapshot(items: readonly T[]): DataDiff<T> {
    return this.replaceRoots(items, 'snapshot');
  }

  /** Applies every emission of the source as a snapshot with cause `observable`. */
  connect(source: Subscribable<readonly T[]>): () => void {
    let active = true;
    const handle = source.subscribe({
      next: (items) => {
        if (active) this.replaceRoots(items, 'observable');
      },
    });
    return () => {
      if (!active) return;
      active = false;
      if (typeof handle === 'function') handle();
      else if (handle) handle.unsubscribe();
    };
  }

  add(item: T, parentKey?: string, index?: number): DataDiff<T> {
    const key = this.options.getKey(item);
    if (this.index.has(key)) throw new DuplicateKeyError([key]);
    let list: MutableNode<T>[];
    if (parentKey === undefined) list = this.rootNodes;
    else {
      const children = this.index.get(parentKey)?.children;
      if (!children) throw new Error(`Node "${parentKey}" is not loaded.`);
      list = children;
    }
    const node: MutableNode<T> = {
      key,
      item,
      parentKey,
      children: undefined,
    };
    this.index.set(key, node);
    list.splice(index ?? list.length, 0, node);
    const diff = emptyDiff<T>();
    diff.added.push({ key, parentKey, index: list.indexOf(node), item });
    this.notify();
    this.emitChange(diff, 'api');
    return diff;
  }

  update(item: T): DataDiff<T> {
    const key = this.options.getKey(item);
    const node = this.index.get(key);
    if (!node) throw new Error(`Node "${key}" does not exist.`);
    const diff = emptyDiff<T>();
    const changed = changedFields(node.item, item);
    if (changed) {
      node.item = item;
      diff.updated.push({
        key,
        item,
        ...(changed.length > 0 && { changedFields: changed }),
      });
      this.notify();
      this.emitChange(diff, 'api');
    }
    return diff;
  }

  remove(key: string): DataDiff<T> {
    const node = this.index.get(key);
    const diff = emptyDiff<T>();
    if (!node) return diff;
    const list =
      node.parentKey === undefined
        ? this.rootNodes
        : this.index.get(node.parentKey)?.children;
    const at = list ? list.indexOf(node) : -1;
    if (list && at >= 0) list.splice(at, 1);
    this.discard(node, diff);
    this.notify();
    this.emitChange(diff, 'api');
    return diff;
  }

  /** Expands a node and loads its children when they are not loaded. Never rejects. */
  expand(key: string): Promise<void> {
    const node = this.index.get(key);
    if (!node) return Promise.resolve();
    this.expanded.add(key);
    this.notify();
    if (node.children || this.errors.has(key) || !this.hasChildren(key))
      return Promise.resolve();
    return this.run(node).then(
      () => undefined,
      () => undefined,
    );
  }

  /** Collapses a node and cancels its load. Without `cache` the children are dropped. */
  collapse(key: string): void {
    const node = this.index.get(key);
    if (!node) return;
    this.expanded.delete(key);
    this.errors.delete(key);
    const wasLoading = this.abortLoad(key);
    if (this.options.cache === false && node.children) {
      const sink = emptyDiff<T>();
      for (const child of node.children) this.discard(child, sink);
      node.children = undefined;
    }
    this.notify();
    if (wasLoading) this.fire('loadingChange', { key, loading: false });
  }

  /** Aborts the load of one node. */
  cancel(key: string): void {
    if (!this.abortLoad(key)) return;
    this.notify();
    this.fire('loadingChange', { key, loading: false });
  }

  cancelAll(): void {
    for (const key of [...this.inflight.keys()]) this.cancel(key);
  }

  /** Runs the loader again after a failure. Rejects with the loader error. */
  retryLoad(key: string): Promise<DataDiff<T>> {
    const node = this.index.get(key);
    return node ? this.run(node) : Promise.resolve(emptyDiff<T>());
  }

  /**
   * Runs the loader for one node and reconciles the result with its children. A node that was
   * never loaded is loaded for the first time. Resolves with the diff; rejects with the loader
   * error.
   */
  async reloadNode(
    key: string,
    options: ReloadOptions = {},
  ): Promise<DataDiff<T>> {
    const node = this.index.get(key);
    if (!node) return emptyDiff<T>();
    const diff = await this.run(node);
    if (!options.recursive) return diff;
    const targets: MutableNode<T>[] = [];
    const collect = (list: readonly MutableNode<T>[]): void => {
      for (const child of list) {
        if (child.children && this.expanded.has(child.key)) targets.push(child);
        if (child.children) collect(child.children);
      }
    };
    if (node.children) collect(node.children);
    const limit = Math.max(1, Math.floor(options.concurrency ?? 4));
    const queue = [...targets];
    const worker = async (): Promise<void> => {
      for (let next = queue.shift(); next; next = queue.shift()) {
        if (this.index.get(next.key) !== next) continue;
        try {
          mergeDiff(diff, await this.run(next));
        } catch {
          // loadError was already emitted for this node.
        }
      }
    };
    await Promise.all(
      Array.from({ length: Math.min(limit, queue.length) }, worker),
    );
    return diff;
  }

  private replaceRoots(
    items: readonly T[],
    cause: DataChangeCause,
  ): DataDiff<T> {
    const seen = new Set<string>();
    const clashes: string[] = [];
    for (const item of items) {
      const key = this.options.getKey(item);
      const owner = this.index.get(key);
      if (seen.has(key) || (owner && owner.parentKey !== undefined))
        clashes.push(key);
      seen.add(key);
    }
    if (clashes.length) throw new DuplicateKeyError(clashes);
    const diff = emptyDiff<T>();
    this.rootNodes = this.reconcile(this.rootNodes, items, undefined, diff, []);
    this.notify();
    this.emitChange(diff, cause);
    return diff;
  }

  /** Reuses nodes by key. Clashing or duplicated keys are skipped and listed in `rejected`. */
  private reconcile(
    previous: MutableNode<T>[] | undefined,
    items: readonly T[],
    parentKey: string | undefined,
    diff: DataDiff<T>,
    rejected: string[],
  ): MutableNode<T>[] {
    const before = new Map((previous ?? []).map((n) => [n.key, n] as const));
    const seen = new Set<string>();
    const result: MutableNode<T>[] = [];
    for (const item of items) {
      const key = this.options.getKey(item);
      const existing = before.get(key);
      if (seen.has(key) || (!existing && this.index.has(key))) {
        rejected.push(key);
        continue;
      }
      seen.add(key);
      if (existing) {
        const changed = changedFields(existing.item, item);
        if (changed) {
          existing.item = item;
          diff.updated.push({
            key,
            item,
            ...(changed.length > 0 && { changedFields: changed }),
          });
        }
        result.push(existing);
      } else {
        const node: MutableNode<T> = {
          key,
          item,
          parentKey,
          children: undefined,
        };
        this.index.set(key, node);
        diff.added.push({ key, parentKey, index: result.length, item });
        result.push(node);
      }
    }
    for (const [key, node] of before)
      if (!seen.has(key)) this.discard(node, diff);
    return result;
  }

  private discard(node: MutableNode<T>, diff: DataDiff<T>): void {
    diff.removed.push({ key: node.key, parentKey: node.parentKey });
    for (const child of node.children ?? []) this.discard(child, diff);
    if (this.index.get(node.key) === node) this.index.delete(node.key);
    this.expanded.delete(node.key);
    this.errors.delete(node.key);
    this.abortLoad(node.key);
  }

  private abortLoad(key: string): boolean {
    const entry = this.inflight.get(key);
    if (!entry) return false;
    this.inflight.delete(key);
    entry.controller.abort();
    return true;
  }

  /** One request per node: concurrent callers share the same promise. */
  private run(node: MutableNode<T>): Promise<DataDiff<T>> {
    const running = this.inflight.get(node.key);
    if (running) return running.promise;
    const loader = this.options.loadChildren;
    if (!loader) return Promise.resolve(emptyDiff<T>());
    const controller = new AbortController();
    const promise = Promise.resolve().then(() =>
      this.execute(node, controller, loader),
    );
    this.inflight.set(node.key, { controller, promise });
    this.errors.delete(node.key);
    this.notify();
    this.fire('loadingChange', { key: node.key, loading: true });
    return promise;
  }

  private async execute(
    node: MutableNode<T>,
    controller: AbortController,
    loader: NonNullable<TreeDataOptions<T>['loadChildren']>,
  ): Promise<DataDiff<T>> {
    const { signal } = controller;
    const key = node.key;
    if (signal.aborted) return emptyDiff<T>();
    let items: readonly T[];
    try {
      items = await loader(node.item, { signal });
      if (!Array.isArray(items))
        throw new TypeError('loadChildren must resolve to an array.');
    } catch (error) {
      if (signal.aborted || this.index.get(key) !== node)
        return emptyDiff<T>();
      this.inflight.delete(key);
      this.errors.set(key, error);
      this.notify();
      this.fire('loadError', { key, error });
      this.fire('loadingChange', { key, loading: false });
      throw error;
    }
    // Cancelled or removed while loading: the result is discarded.
    if (signal.aborted || this.index.get(key) !== node) return emptyDiff<T>();
    const diff = emptyDiff<T>();
    const rejected: string[] = [];
    node.children = this.reconcile(node.children, items, key, diff, rejected);
    const count = node.children.length;
    this.inflight.delete(key);
    this.notify();
    this.emitChange(diff, 'lazyLoad', key);
    if (rejected.length)
      this.fire('loadError', { key, error: new DuplicateKeyError(rejected) });
    this.fire('loadingChange', { key, loading: false, count });
    return diff;
  }

  private emitChange(
    diff: DataDiff<T>,
    cause: DataChangeCause,
    parentKey?: string,
  ): void {
    if (isEmpty(diff)) return;
    this.fire('dataChange', {
      cause,
      diff,
      ...(parentKey !== undefined && { parentKey }),
    });
  }

  private notify(): void {
    for (const listener of [...this.listeners]) listener();
  }

  private fire<E extends keyof TreeDataEvents<T>>(
    type: E,
    payload: TreeDataEvents<T>[E],
  ): void {
    const flush = (): void => {
      for (const handler of [...(this.handlers.get(type) ?? [])])
        handler(payload);
    };
    (this.options.deferEvents ?? ((run: () => void) => run()))(flush);
  }
}