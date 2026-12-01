import { getPath } from './options.js';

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

/** Load state of one node: `idle` until a load starts, then `loading` and `loaded`, `error` or `cancelled`. */
export type TreeLoadState =
  'idle' | 'loading' | 'loaded' | 'error' | 'cancelled';

/** How a node without a children hint is treated. Default `'assume-leaf'`. */
export type UnknownChildrenMode = 'assume-expandable' | 'assume-leaf';

/** Passed to `loadChildren` as the third argument. */
export interface TreeLoadContext<T> {
  node: TreeNode<T>;
  item: T;
  depth: number;
  /** Aborted when the load is cancelled. */
  signal: AbortSignal;
}

/** Texts for screen-reader announcements. */
export interface TreeMessages {
  loading: (label: string) => string;
  loaded: (count: number) => string;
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
   * Hint whether an item may have children, without loading anything. `undefined` means unknown
   * and follows `unknownChildrenMode`. Wins over `hasChildrenField` and `hasLazyChildren`.
   */
  hasChildren?: (item: T) => boolean | undefined;
  /** Field path holding the hint: a boolean, or a child count (`> 0` means children). */
  hasChildrenField?: string;
  /** Default `'assume-leaf'`. `'assume-expandable'` only applies when `loadChildren` is set. */
  unknownChildrenMode?: UnknownChildrenMode;
  /**
   * Loads the children once, on the first expansion. The third argument carries the node, its
   * depth and the abort signal.
   */
  loadChildren?: (
    item: T,
    signal: AbortSignal,
    context: TreeLoadContext<T>,
  ) => Promise<readonly T[]>;
  /** Identity of an item. When set, loaded children that repeat an existing id are rejected. */
  getId?: (item: T) => string | number;
  /** Delay before the loading indicator shows, to avoid flicker. Invalid values mean `0`. */
  loadingDelay?: number;
  messages?: Partial<TreeMessages>;
  /** Receives each announcement for a shared live region. */
  onAnnounce?: (text: string) => void;
  /** Receives developer warnings. Defaults to `console.warn`. */
  warn?: (message: string) => void;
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
  loadState: TreeLoadState;
  /** Loading for longer than `loadingDelay`: the indicator should be visible. */
  indicatorVisible: boolean;
  /** Breadcrumb for flattened results. */
  breadcrumb: string[];
}

function describe(value: unknown): string {
  return value === null ? 'null' : typeof value;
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
  private readonly loadedIds = new Set<string>();
  private readonly cancelledIds = new Set<string>();
  private readonly indicatorIds = new Set<string>();
  private readonly indicatorTimers = new Map<
    string,
    ReturnType<typeof setTimeout>
  >();
  private listener: (() => void) | undefined;

  constructor(items: readonly T[], config: TreeConfig<T>) {
    this.config = config;
    this.setItems(items);
  }

  onChange(listener: () => void): void {
    this.listener = listener;
  }

  setItems(items: readonly T[]): void {
    this.loadedIds.clear();
    this.cancelledIds.clear();
    this.errors.clear();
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

  /** A node without children and without children left to load. */
  isLeaf(node: TreeNode<T>): boolean {
    return node.children.length === 0 && !node.lazy;
  }

  /** The load state of a node: `idle`, `loading`, `loaded`, `error` or `cancelled`. */
  getNodeLoadState(id: string): TreeLoadState {
    if (this.loadingIds.has(id)) return 'loading';
    if (this.errors.has(id)) return 'error';
    if (this.cancelledIds.has(id)) return 'cancelled';
    return this.loadedIds.has(id) ? 'loaded' : 'idle';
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

  /** Collapses a node. A load in flight is not cancelled: its children are stored when it ends. */
  collapse(id: string): void {
    this.expandedIds.delete(id);
    this.listener?.();
  }

  /** Aborts the load of a node, if one is in flight. */
  cancel(id: string): void {
    const controller = this.loadingIds.get(id);
    if (!controller) return;
    controller.abort();
    this.loadingIds.delete(id);
    this.endIndicator(id);
    this.cancelledIds.add(id);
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
    if (rule === 'leaf') return this.isLeaf(node);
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

  /** Loads the children of a lazy node. A failed load can be retried by expanding again. */
  async load(node: TreeNode<T>): Promise<void> {
    const { loadChildren } = this.config;
    if (!loadChildren || !node.lazy || this.loadingIds.has(node.id)) return;
    const controller = new AbortController();
    this.loadingIds.set(node.id, controller);
    this.errors.delete(node.id);
    this.cancelledIds.delete(node.id);
    this.startIndicator(node);
    this.listener?.();
    try {
      const items: unknown = await loadChildren(node.item, controller.signal, {
        node,
        item: node.item,
        depth: node.depth,
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;
      if (!Array.isArray(items))
        throw new TypeError(
          `loadChildren must resolve to an array of children, but resolved ${describe(items)} for node "${node.label}".`,
        );
      const accepted = this.rejectDuplicates(items as readonly T[], node);
      node.children = accepted.map((item, i) =>
        this.build(item, node, `${node.id}/${i}`),
      );
      node.lazy = false;
      this.loadedIds.add(node.id);
      this.announce(
        (this.config.messages?.loaded ?? ((n) => `Loaded ${n} items`))(
          accepted.length,
        ),
      );
    } catch (error) {
      if (!controller.signal.aborted) this.errors.set(node.id, error);
    } finally {
      if (this.loadingIds.get(node.id) === controller) {
        this.loadingIds.delete(node.id);
        this.endIndicator(node.id);
      }
      this.listener?.();
    }
  }

  private fold(text: string): string {
    return this.config.fold ? this.config.fold(text) : text.toLowerCase();
  }

  private warn(message: string): void {
    if (this.config.warn) this.config.warn(message);
    else console.warn(message);
  }

  private announce(text: string): void {
    this.config.onAnnounce?.(text);
  }

  private get loadingDelay(): number {
    const delay = this.config.loadingDelay;
    return typeof delay === 'number' && Number.isFinite(delay) && delay > 0
      ? delay
      : 0;
  }

  private startIndicator(node: TreeNode<T>): void {
    const show = (): void => {
      this.indicatorTimers.delete(node.id);
      this.indicatorIds.add(node.id);
      this.announce(
        (
          this.config.messages?.loading ??
          ((label) => `Loading children of ${label}`)
        )(node.label),
      );
    };
    const delay = this.loadingDelay;
    if (delay === 0) {
      show();
      return;
    }
    this.indicatorTimers.set(
      node.id,
      setTimeout(() => {
        show();
        this.listener?.();
      }, delay),
    );
  }

  private endIndicator(id: string): void {
    const timer = this.indicatorTimers.get(id);
    if (timer !== undefined) clearTimeout(timer);
    this.indicatorTimers.delete(id);
    this.indicatorIds.delete(id);
  }

  private rejectDuplicates(
    items: readonly T[],
    parent: TreeNode<T>,
  ): readonly T[] {
    const { getId } = this.config;
    if (!getId) return items;
    const seen = new Set<string>();
    this.walk(this.roots, (n) => {
      seen.add(String(getId(n.item)));
    });
    const accepted: T[] = [];
    for (const item of items) {
      const key = String(getId(item));
      if (seen.has(key)) {
        this.warn(
          `Duplicate node id "${key}" returned by loadChildren for "${parent.label}" was rejected.`,
        );
        continue;
      }
      seen.add(key);
      accepted.push(item);
    }
    return accepted;
  }

  /** The children hint of an item: `true`, `false`, or `undefined` when unknown. */
  private hint(item: T): boolean | undefined {
    const { hasChildren, hasChildrenField, hasLazyChildren } = this.config;
    try {
      if (hasChildren) return hasChildren(item);
      if (hasChildrenField !== undefined) {
        const value = getPath(item, hasChildrenField);
        if (typeof value === 'boolean') return value;
        if (typeof value === 'number') return value > 0;
        return undefined;
      }
      if (hasLazyChildren) return hasLazyChildren(item);
    } catch (error) {
      this.warn(
        `The children hint threw (${error instanceof Error ? error.message : String(error)}). unknownChildrenMode is used instead.`,
      );
    }
    return undefined;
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
    const hint = this.hint(item);
    if (kids && kids.length > 0) {
      if (hint === false)
        this.warn(
          `Node "${label}" has inline children although its children hint is false. The inline children are used.`,
        );
      node.children = kids.map((child, i) =>
        this.build(child, node, `${id}/${i}`),
      );
    } else if (
      hint === true ||
      (hint === undefined &&
        this.config.unknownChildrenMode === 'assume-expandable' &&
        this.config.loadChildren !== undefined)
    ) {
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
      loadState: this.getNodeLoadState(node.id),
      indicatorVisible: this.indicatorIds.has(node.id),
      breadcrumb: node.path.slice(0, -1),
    };
  }
}