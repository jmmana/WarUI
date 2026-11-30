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

/** Reported through `onDataError` when the bound data cannot be read as a tree. */
export interface TreeDataError {
  /** `INVALID_CHILDREN`: the children accessor returned something that is not a list. */
  code: 'INVALID_CHILDREN' | 'CIRCULAR_REFERENCE';
  /** Id of the node whose children were read. */
  id: string;
  message: string;
}

export interface TreeConfig<T> {
  /**
   * Field path or function giving the children of an item. The result may be an array or any
   * other iterable (a `Set`, for example), which is converted to an array. `null` and
   * `undefined` mean no children. Any other value is reported as `INVALID_CHILDREN` and the
   * node is treated as a leaf.
   */
  children:
    | string
    | ((item: T) => readonly T[] | Iterable<T> | null | undefined);
  label: string | ((item: T) => string);
  /** Which levels can be chosen. Default `'leaf'`. */
  selectable?: SelectableLevels;
  /** Marks items whose children load on demand. */
  hasLazyChildren?: (item: T) => boolean;
  loadChildren?: (item: T, signal: AbortSignal) => Promise<readonly T[]>;
  /** Normalizes labels the same way as the query (case/diacritics). */
  fold?: (text: string) => string;
  /** Receives data problems found while building nodes. */
  onDataError?: (error: TreeDataError) => void;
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

/**
 * A hierarchy of suggestions: expand/collapse, search that keeps ancestors for context or
 * flattens to breadcrumb rows, selectable levels and lazily loaded children.
 */
export class TreeModel<T> {
  private config: TreeConfig<T>;
  private items: readonly T[] = [];
  private roots: TreeNode<T>[] = [];
  private readonly expandedIds = new Set<string>();
  private readonly loadingIds = new Map<string, AbortController>();
  private readonly errors = new Map<string, unknown>();
  private listener: (() => void) | undefined;

  constructor(items: readonly T[], config: TreeConfig<T>) {
    this.config = config;
    this.setItems(items);
  }

  onChange(listener: () => void): void {
    this.listener = listener;
  }

  setItems(items: readonly T[]): void {
    this.items = items;
    this.roots = items.map((item, i) => this.build(item, undefined, String(i)));
  }

  /**
   * Applies new accessors (for example a different `children`) and rebuilds the nodes.
   * Expansion is kept per item, so nodes that moved or stayed keep their expanded state.
   */
  update(config: Partial<TreeConfig<T>>): void {
    const expandedItems = new Set<T>();
    this.walk(this.roots, (n) => {
      if (this.expandedIds.has(n.id)) expandedItems.add(n.item);
    });
    for (const controller of this.loadingIds.values()) controller.abort();
    this.loadingIds.clear();
    this.errors.clear();
    this.config = { ...this.config, ...config };
    this.setItems(this.items);
    this.expandedIds.clear();
    this.walk(this.roots, (n) => {
      if (!expandedItems.has(n.item)) return;
      this.expandedIds.add(n.id);
      if (n.lazy) void this.load(n);
    });
    this.listener?.();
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
    this.loadingIds.get(id)?.abort();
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

  /** Loads the children of a lazy node. A failed load can be retried by expanding again. */
  async load(node: TreeNode<T>): Promise<void> {
    const { loadChildren } = this.config;
    if (!loadChildren || !node.lazy || this.loadingIds.has(node.id)) return;
    const controller = new AbortController();
    this.loadingIds.set(node.id, controller);
    this.errors.delete(node.id);
    this.listener?.();
    try {
      const items = await loadChildren(node.item, controller.signal);
      if (controller.signal.aborted) return;
      node.children = items.map((item, i) =>
        this.build(item, node, `${node.id}/${i}`),
      );
      node.lazy = false;
    } catch (error) {
      if (!controller.signal.aborted) this.errors.set(node.id, error);
    } finally {
      this.loadingIds.delete(node.id);
      this.listener?.();
    }
  }

  private fold(text: string): string {
    return this.config.fold ? this.config.fold(text) : text.toLowerCase();
  }

  private childrenOf(item: T, id: string): readonly T[] | undefined {
    const { children } = this.config;
    const value: unknown =
      typeof children === 'function' ? children(item) : getPath(item, children);
    if (value === undefined || value === null) return undefined;
    if (Array.isArray(value)) return value as T[];
    if (typeof value === 'object' && Symbol.iterator in value)
      return Array.from(value as Iterable<T>);
    this.config.onDataError?.({
      code: 'INVALID_CHILDREN',
      id,
      message: `The children accessor returned ${typeof value}, expected an array; treating node ${id} as a leaf.`,
    });
    return undefined;
  }

  private isCircular(item: T, parent: TreeNode<T> | undefined): boolean {
    if (typeof item !== 'object' || item === null) return false;
    for (let p = parent; p; p = p.parent) if (p.item === item) return true;
    return false;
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
    const circular = this.isCircular(item, parent);
    if (circular) {
      this.config.onDataError?.({
        code: 'CIRCULAR_REFERENCE',
        id,
        message: `Node ${id} is one of its own ancestors; treating it as a leaf.`,
      });
    }
    const kids = circular ? undefined : this.childrenOf(item, id);
    if (kids && kids.length > 0) {
      node.children = kids.map((child, i) =>
        this.build(child, node, `${id}/${i}`),
      );
    } else if (!circular && this.config.hasLazyChildren?.(item)) {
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