import { getPath } from './options.js';
import type { Subscribable } from './async-source.js';

export interface TreeNode<T> {
  /** Stable id built from the child indices, for example `0/2/1`. */
  id: string;
  item: T;
  label: string;
  depth: number;
  parent: TreeNode<T> | undefined;
  children: TreeNode<T>[];
  /** Labels from the root to this node. */
  path: string[];
  /** Children may exist but are not loaded yet (lazy). */
  lazy: boolean;
}

export type SelectableLevels = 'leaf' | 'all' | readonly number[];

/** Why an in-flight load was cancelled. */
export type TreeCancelReason = 'collapse' | 'api' | 'remove' | 'destroy';

/** Why a load failed: the loader rejected or errored, or `loadTimeout` elapsed. */
export type TreeLoadErrorReason = 'timeout' | 'loader';

/** A batch received from a streaming loader. */
export interface TreeChildrenChunk<T> {
  node: TreeNode<T>;
  /** The items of this emission that were applied (duplicates removed in append mode). */
  items: readonly T[];
  /** Children the node has after this emission. */
  count: number;
  mode: 'append' | 'replace';
}

export interface TreeLoadCancelled<T> {
  node: TreeNode<T>;
  reason: TreeCancelReason;
}

export interface TreeLoadFailure<T> {
  node: TreeNode<T>;
  error: unknown;
  reason: TreeLoadErrorReason;
  /** Children received before the failure were kept. */
  partial: boolean;
}

/** Load state of one node. A cancelled load is `idle`, never `error`. */
export interface TreeLoadState {
  state: 'idle' | 'loading' | 'error';
  /** Only for `error`: some children arrived before the failure and were kept. */
  partial: boolean;
  reason?: TreeLoadErrorReason;
  error?: unknown;
}

/** The load exceeded `loadTimeout`. */
export class TreeLoadTimeoutError extends Error {
  constructor(readonly timeoutMs: number) {
    super(`The load timed out after ${timeoutMs} ms.`);
    this.name = 'TreeLoadTimeoutError';
  }
}

export interface TreeConfig<T> {
  /** Field path or function giving the children of an item. */
  children: string | ((item: T) => readonly T[] | undefined);
  label: string | ((item: T) => string);
  /** Which levels can be chosen. Default `'leaf'`. */
  selectable?: SelectableLevels;
  /** Marks items whose children load on demand. */
  hasLazyChildren?: (item: T) => boolean;
  /**
   * Loads the children of a lazy item. Returns a promise, or any object with
   * `subscribe(observer)` (such as an RxJS Observable) to stream children in batches.
   * The signal aborts when the load is cancelled or times out.
   */
  loadChildren?: (
    item: T,
    signal: AbortSignal,
  ) => PromiseLike<readonly T[]> | Subscribable<readonly T[]>;
  /** Streaming only: `append` (default) adds each emission, `replace` shows the latest one. */
  streamMode?: 'append' | 'replace';
  /** Identity of an item, used to drop duplicates in append mode. Defaults to the item itself. */
  itemKey?: (item: T) => unknown;
  /** Abort the load when its node is collapsed. Default `true`. */
  cancelOnCollapse?: boolean;
  /** Milliseconds before a load fails with a `TreeLoadTimeoutError`. `0` or unset: no timeout. */
  loadTimeout?: number;
  /** Per-node timeout. A returned number (`0` disables) overrides `loadTimeout`. */
  nodeLoadTimeout?: (node: TreeNode<T>) => number | undefined;
  /**
   * `total` (default): the timeout covers the whole load. `idle`: the timer restarts on each
   * streamed emission, so only a silent stream times out.
   */
  loadTimeoutMode?: 'total' | 'idle';
  onChildrenChunk?: (detail: TreeChildrenChunk<T>) => void;
  onLoadCancelled?: (detail: TreeLoadCancelled<T>) => void;
  onLoadError?: (detail: TreeLoadFailure<T>) => void;
  /** Normalizes labels the same way as the query (case/diacritics). */
  fold?: (text: string) => string;
}

export interface TreeRow<T> {
  node: TreeNode<T>;
  depth: number;
  expanded: boolean;
  hasChildren: boolean;
  selectable: boolean;
  /** The label itself matches the query (ancestors kept for context do not). */
  matched: boolean;
  loading: boolean;
  error: unknown;
  /** Breadcrumb for flattened results. */
  breadcrumb: string[];
}

type LoadOutcome<T> =
  | { kind: 'done'; items?: readonly T[] }
  | { kind: 'error'; error: unknown }
  | { kind: 'aborted' };

function isSubscribable<V>(value: unknown): value is Subscribable<V> {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { subscribe?: unknown }).subscribe === 'function'
  );
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    (error as { name?: unknown }).name === 'AbortError'
  );
}

/**
 * A hierarchy of suggestions: expand/collapse, search that keeps ancestors for context or
 * flattens to breadcrumb rows, selectable levels and lazily loaded children.
 */
export class TreeModel<T> {
  private config: TreeConfig<T>;
  private roots: TreeNode<T>[] = [];
  private readonly expandedIds = new Set<string>();
  private readonly loadingIds = new Map<string, AbortController>();
  private readonly errors = new Map<string, unknown>();
  private readonly partials = new Set<string>();
  private destroyed = false;
  private listener: (() => void) | undefined;

  constructor(items: readonly T[], config: TreeConfig<T>) {
    this.config = config;
    this.setItems(items);
  }

  onChange(listener: () => void): void {
    this.listener = listener;
  }

  setItems(items: readonly T[]): void {
    for (const id of [...this.loadingIds.keys()]) this.cancel(id, 'remove');
    this.roots = items.map((item, i) => this.build(item, undefined, String(i)));
  }

  get nodes(): readonly TreeNode<T>[] {
    return this.roots;
  }

  find(id: string): TreeNode<T> | undefined {
    const walk = (list: readonly TreeNode<T>[]): TreeNode<T> | undefined => {
      for (const node of list) {
        if (node.id === id) return node;
        const hit = walk(node.children);
        if (hit) return hit;
      }
      return undefined;
    };
    return walk(this.roots);
  }

  isExpanded(id: string): boolean {
    return this.expandedIds.has(id);
  }

  toggle(id: string): void {
    if (this.expandedIds.has(id)) this.collapse(id);
    else this.expand(id);
  }

  expand(id: string): void {
    const node = this.find(id);
    if (!node) return;
    this.expandedIds.add(id);
    if (node.lazy) void this.load(node);
    this.listener?.();
  }

  collapse(id: string): void {
    this.expandedIds.delete(id);
    if (this.config.cancelOnCollapse !== false) this.cancel(id, 'collapse');
    this.listener?.();
  }

  expandAll(): void {
    this.walk(this.roots, (n) => {
      if (n.children.length > 0) this.expandedIds.add(n.id);
    });
    this.listener?.();
  }

  /** Whether the node at this level can be chosen. */
  isSelectable(node: TreeNode<T>): boolean {
    const rule = this.config.selectable ?? 'leaf';
    if (rule === 'all') return true;
    if (rule === 'leaf') return node.children.length === 0 && !node.lazy;
    return rule.includes(node.depth);
  }

  /**
   * Visible rows. With a query, nodes that match stay together with their ancestors (expanded
   * automatically). With `flat`, only matches are returned, each with its breadcrumb.
   */
  rows(query = '', options: { flat?: boolean } = {}): TreeRow<T>[] {
    const needle = this.fold(query.trim());
    const rows: TreeRow<T>[] = [];
    if (needle === '') {
      this.collect(this.roots, rows, () => false, undefined);
      return rows;
    }
    const matches = new Set<string>();
    const keep = new Set<string>();
    this.walk(this.roots, (node) => {
      if (this.fold(node.label).includes(needle)) {
        matches.add(node.id);
        for (let p: TreeNode<T> | undefined = node; p; p = p.parent)
          keep.add(p.id);
      }
    });
    if (options.flat) {
      this.walk(this.roots, (node) => {
        if (matches.has(node.id)) rows.push(this.row(node, true, matches));
      });
      return rows;
    }
    this.collect(this.roots, rows, (n) => keep.has(n.id), matches);
    return rows;
  }

  /** The load state of a node: `idle`, `loading`, or `error` (with `partial` and `reason`). */
  loadState(id: string): TreeLoadState {
    if (this.loadingIds.has(id)) return { state: 'loading', partial: false };
    if (this.errors.has(id)) {
      const error = this.errors.get(id);
      return {
        state: 'error',
        partial: this.partials.has(id),
        reason: error instanceof TreeLoadTimeoutError ? 'timeout' : 'loader',
        error,
      };
    }
    return { state: 'idle', partial: false };
  }

  /** Cancels the load of a node. Returns `false` when none is in flight. */
  cancelLoad(id: string): boolean {
    const hit = this.cancel(id, 'api');
    if (hit) this.listener?.();
    return hit;
  }

  /** Aborts every pending load. Results that arrive later are ignored and no load starts again. */
  dispose(): void {
    this.destroyed = true;
    for (const id of [...this.loadingIds.keys()]) this.cancel(id, 'destroy');
  }

  /** Loads the children of a lazy node. A failed load can be retried by loading again. */
  async load(node: TreeNode<T>): Promise<void> {
    const { loadChildren } = this.config;
    const id = node.id;
    if (!loadChildren || !node.lazy || this.destroyed || this.loadingIds.has(id))
      return;
    const controller = new AbortController();
    const { signal } = controller;
    const mode = this.config.streamMode ?? 'append';
    const idle = this.config.loadTimeoutMode === 'idle';
    const timeoutMs =
      this.config.nodeLoadTimeout?.(node) ?? this.config.loadTimeout ?? 0;
    const keyOf = this.config.itemKey ?? ((item: T): unknown => item);
    const owns = (): boolean => this.loadingIds.get(id) === controller;
    this.loadingIds.set(id, controller);
    this.errors.delete(id);
    this.partials.delete(id);
    this.listener?.();

    // The first event to settle wins; later ones are ignored.
    let resolveOutcome!: (outcome: LoadOutcome<T>) => void;
    const outcome = new Promise<LoadOutcome<T>>((resolve) => {
      resolveOutcome = resolve;
    });
    let done = false;
    const settle = (value: LoadOutcome<T>): void => {
      if (done) return;
      done = true;
      resolveOutcome(value);
    };

    let stop: (() => void) | undefined;
    const unsubscribe = (): void => {
      const current = stop;
      stop = undefined;
      current?.();
    };
    let timer: ReturnType<typeof setTimeout> | undefined;
    const arm = (): void => {
      clearTimeout(timer);
      if (timeoutMs > 0 && Number.isFinite(timeoutMs))
        timer = setTimeout(() => {
          if (done) return;
          settle({ kind: 'error', error: new TreeLoadTimeoutError(timeoutMs) });
          controller.abort();
        }, timeoutMs);
    };
    signal.addEventListener(
      'abort',
      () => {
        settle({ kind: 'aborted' });
        unsubscribe();
      },
      { once: true },
    );
    arm();

    let chunks = 0;
    const seen = new Set<unknown>();
    const accept = (items: readonly T[]): void => {
      if (done || !owns()) return;
      let batch = items;
      if (mode === 'append')
        batch = items.filter((item) => {
          const key = keyOf(item);
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
      this.setChildren(node, batch, mode === 'append' && chunks > 0);
      chunks++;
      this.config.onChildrenChunk?.({
        node,
        items: batch,
        count: node.children.length,
        mode,
      });
      this.listener?.();
      if (idle) arm();
    };

    try {
      const source = loadChildren(node.item, signal);
      if (isSubscribable<readonly T[]>(source)) {
        const sub = source.subscribe({
          next: accept,
          error: (error) => settle({ kind: 'error', error }),
          complete: () => settle({ kind: 'done' }),
        });
        stop =
          typeof sub === 'function'
            ? sub
            : typeof sub === 'object'
              ? () => sub.unsubscribe()
              : undefined;
      } else {
        source.then(
          (items) => settle({ kind: 'done', items }),
          (error: unknown) =>
            settle(
              isAbortError(error)
                ? { kind: 'aborted' }
                : { kind: 'error', error },
            ),
        );
      }
    } catch (error) {
      settle({ kind: 'error', error });
    }

    const result = await outcome;
    clearTimeout(timer);
    unsubscribe();
    // Cancelled from outside: `cancel` already updated the state and emitted the event.
    if (!owns()) return;
    this.loadingIds.delete(id);
    if (result.kind === 'done') {
      if (result.items) this.setChildren(node, result.items, false);
      node.lazy = false;
    } else if (result.kind === 'error') {
      const partial = chunks > 0;
      this.errors.set(id, result.error);
      if (partial) this.partials.add(id);
      this.config.onLoadError?.({
        node,
        error: result.error,
        reason:
          result.error instanceof TreeLoadTimeoutError ? 'timeout' : 'loader',
        partial,
      });
    }
    this.listener?.();
  }

  private cancel(id: string, reason: TreeCancelReason): boolean {
    const controller = this.loadingIds.get(id);
    if (!controller) return false;
    const node = this.find(id);
    this.loadingIds.delete(id);
    this.partials.delete(id);
    controller.abort();
    if (node) this.config.onLoadCancelled?.({ node, reason });
    return true;
  }

  private setChildren(
    node: TreeNode<T>,
    items: readonly T[],
    append: boolean,
  ): void {
    const start = append ? node.children.length : 0;
    if (!append)
      this.walk(node.children, (child) => {
        this.cancel(child.id, 'remove');
      });
    const built = items.map((item, i) =>
      this.build(item, node, `${node.id}/${start + i}`),
    );
    node.children = append ? [...node.children, ...built] : built;
  }

  private fold(text: string): string {
    return this.config.fold ? this.config.fold(text) : text.toLowerCase();
  }

  private childrenOf(item: T): readonly T[] | undefined {
    const { children } = this.config;
    if (typeof children === 'function') return children(item);
    const value = getPath(item, children);
    return Array.isArray(value) ? (value as T[]) : undefined;
  }

  private labelOf(item: T): string {
    const { label } = this.config;
    if (typeof label === 'function') return label(item);
    const value = getPath(item, label);
    return typeof value === 'string'
      ? value
      : typeof value === 'number'
        ? String(value)
        : '';
  }

  private build(
    item: T,
    parent: TreeNode<T> | undefined,
    id: string,
  ): TreeNode<T> {
    const label = this.labelOf(item);
    const node: TreeNode<T> = {
      id,
      item,
      label,
      depth: parent ? parent.depth + 1 : 0,
      parent,
      children: [],
      path: parent ? [...parent.path, label] : [label],
      lazy: false,
    };
    const kids = this.childrenOf(item);
    if (kids && kids.length > 0) {
      node.children = kids.map((child, i) =>
        this.build(child, node, `${id}/${i}`),
      );
    } else if (this.config.hasLazyChildren?.(item)) {
      node.lazy = true;
    }
    return node;
  }

  private walk(
    list: readonly TreeNode<T>[],
    visit: (node: TreeNode<T>) => void,
  ): void {
    for (const node of list) {
      visit(node);
      this.walk(node.children, visit);
    }
  }

  private collect(
    list: readonly TreeNode<T>[],
    out: TreeRow<T>[],
    include: (node: TreeNode<T>) => boolean,
    matches: Set<string> | undefined,
  ): void {
    const filtering = matches !== undefined;
    for (const node of list) {
      if (filtering && !include(node)) continue;
      const open = filtering
        ? node.children.some((c) => include(c)) || this.expandedIds.has(node.id)
        : this.expandedIds.has(node.id);
      out.push(this.row(node, open, matches));
      if (open) this.collect(node.children, out, include, matches);
    }
  }

  private row(
    node: TreeNode<T>,
    expanded: boolean,
    matches?: Set<string>,
  ): TreeRow<T> {
    return {
      node,
      depth: node.depth,
      expanded: node.children.length > 0 || node.lazy ? expanded : false,
      hasChildren: node.children.length > 0 || node.lazy,
      selectable: this.isSelectable(node),
      matched: matches ? matches.has(node.id) : false,
      loading: this.loadingIds.has(node.id),
      error: this.errors.get(node.id),
      breadcrumb: node.path.slice(0, -1),
    };
  }
}