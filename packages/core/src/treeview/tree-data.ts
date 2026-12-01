import {
  resolveDataAdapter,
  type TreeDataAdapter,
  type TreeDataError,
  type TreeDataSourceOptions,
} from './adapter.js';
import { normalizeKey, type KeyType, type TreeKey } from './key.js';

export interface TreeDataNode<T> {
  readonly key: TreeKey;
  readonly item: T;
  readonly label: string;
  readonly depth: number;
  readonly parentKey: TreeKey | null;
  /** Keys of the loaded children, or `null` while they are not loaded. */
  readonly childKeys: readonly TreeKey[] | null;
  readonly hasChildren: boolean;
}

export interface TreeChange {
  added: TreeKey[];
  removed: TreeKey[];
  updated: TreeKey[];
}

export interface TreeDataOptions<T extends object>
  extends TreeDataSourceOptions<T> {
  onChange?: (change: TreeChange) => void;
  /** Called by `revealNode` once the node is visible. The view moves focus when `focus` is true. */
  onReveal?: (node: TreeDataNode<T>, options: { focus: boolean }) => void;
}

type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type Node<T> = Mutable<TreeDataNode<T>>;

interface Entry<T> {
  key: TreeKey;
  item: T;
  label: string;
  hasChildren: boolean;
}

const emptyChange = (): TreeChange => ({
  added: [],
  removed: [],
  updated: [],
});

/**
 * Bound tree data: loads nodes from an adapter, keeps an index by key and answers read-only
 * queries in constant time on average. Node objects keep their identity across reloads.
 */
export class TreeData<T extends object> {
  readonly adapter: TreeDataAdapter<T>;
  readonly keyType: KeyType;
  private readonly index = new Map<TreeKey, Node<T>>();
  private rootKeys: TreeKey[] = [];
  private rootsLoaded = false;
  private readonly expanded = new Set<TreeKey>();
  private readonly unsubscribe: () => void;

  constructor(private readonly options: TreeDataOptions<T> = {}) {
    this.keyType = options.keyType ?? 'strict';
    this.adapter = resolveDataAdapter(options);
    this.unsubscribe = this.adapter.subscribe((keys) => {
      void this.reconcile(keys);
    });
  }

  /** Loads the roots. */
  async load(): Promise<void> {
    await this.reloadRoots();
  }

  dispose(): void {
    this.unsubscribe();
  }

  getRoots(): readonly TreeDataNode<T>[] {
    return this.nodes(this.rootKeys);
  }

  /** The node for a key, or `null`. With `keyType` coercion either key form is accepted. */
  getNode(key: TreeKey): TreeDataNode<T> | null {
    return this.lookup(key);
  }

  /** The parent node, or `null` for roots and unknown keys. */
  getParent(key: TreeKey): TreeDataNode<T> | null {
    const node = this.lookup(key);
    if (!node || node.parentKey === null) return null;
    return this.index.get(node.parentKey) ?? null;
  }

  /** Keys from the root down to and including the node, or `null` for an unknown key. */
  getPath(key: TreeKey): readonly TreeKey[] | null {
    const node = this.lookup(key);
    if (!node) return null;
    const path: TreeKey[] = [];
    let current: Node<T> | null | undefined = node;
    while (current) {
      path.unshift(current.key);
      current =
        current.parentKey === null ? null : this.index.get(current.parentKey);
    }
    return path;
  }

  /** Loaded children, an empty list when none are loaded, or `null` for an unknown key. */
  getChildren(key: TreeKey): readonly TreeDataNode<T>[] | null {
    const node = this.lookup(key);
    return node ? this.nodes(node.childKeys ?? []) : null;
  }

  /**
   * Loaded descendants in depth-first order, or `null` for an unknown key. With
   * `includeUnloaded: true` the unloaded branches are loaded first, so it returns a promise.
   */
  getDescendants(
    key: TreeKey,
    options?: { includeUnloaded?: false },
  ): readonly TreeDataNode<T>[] | null;
  getDescendants(
    key: TreeKey,
    options: { includeUnloaded: true },
  ): Promise<readonly TreeDataNode<T>[] | null>;
  getDescendants(
    key: TreeKey,
    options: { includeUnloaded?: boolean },
  ):
    | readonly TreeDataNode<T>[]
    | null
    | Promise<readonly TreeDataNode<T>[] | null>;
  getDescendants(
    key: TreeKey,
    options: { includeUnloaded?: boolean } = {},
  ):
    | readonly TreeDataNode<T>[]
    | null
    | Promise<readonly TreeDataNode<T>[] | null> {
    const node = this.lookup(key);
    if (!node) return options.includeUnloaded ? Promise.resolve(null) : null;
    if (options.includeUnloaded) return this.collectLoading(node);
    const out: TreeDataNode<T>[] = [];
    this.collect(node, out);
    return out;
  }

  isExpanded(key: TreeKey): boolean {
    const normalised = normalizeKey(key, this.keyType);
    return normalised.ok && this.expanded.has(normalised.key);
  }

  /**
   * Expands the ancestors of a node so it is visible, loading unloaded ancestors through the
   * adapter (needs `getAncestorKeys` when the node itself is not loaded yet). Resolves with the
   * node, or `null` when the key is unknown or an ancestor fails to load (a `load-failed`
   * data error is reported). Focus is only requested when `{ focus: true }` is passed.
   */
  async revealNode(
    key: TreeKey,
    options: { focus?: boolean } = {},
  ): Promise<TreeDataNode<T> | null> {
    let node = this.lookup(key);
    if (!node) {
      const target = normalizeKey(key, this.keyType);
      if (!target.ok) return null;
      if (!this.rootsLoaded) await this.reloadRoots();
      const chain = await this.attempt(target.key, async () =>
        this.adapter.getAncestorKeys?.(target.key),
      );
      if (!chain) return null;
      for (const ancestorKey of chain) {
        const ancestor = this.lookup(ancestorKey);
        if (!ancestor) return null;
        if (
          ancestor.childKeys === null &&
          (await this.loadChildren(ancestor.key)) === null
        ) {
          return null;
        }
        this.expanded.add(ancestor.key);
      }
      node = this.lookup(key);
      if (!node) return null;
    }
    for (
      let parent = node.parentKey;
      parent !== null;
      parent = this.index.get(parent)?.parentKey ?? null
    ) {
      this.expanded.add(parent);
    }
    this.options.onReveal?.(node, { focus: options.focus === true });
    return node;
  }

  /** Loads (or reloads) the children of a node. `null` for an unknown key or a failed load. */
  async loadChildren(key: TreeKey): Promise<readonly TreeDataNode<T>[] | null> {
    const node = this.lookup(key);
    if (!node) return null;
    const change = emptyChange();
    const ok = await this.attempt(node.key, async () => {
      const items = await this.adapter.getChildren(node.item);
      if (this.index.get(node.key) !== node) return false;
      this.commit(node, this.prepare(items), change);
      return true;
    });
    if (!ok) return null;
    this.emit(change);
    return this.nodes(node.childKeys ?? []);
  }

  /**
   * Re-reads the data and applies the difference. With keys, only the lists that contain those
   * nodes, and the children of those nodes that are loaded; without keys, everything loaded.
   */
  async reconcile(keys?: readonly TreeKey[]): Promise<void> {
    if (keys === undefined) {
      await this.reloadRoots();
      const queue = [...this.rootKeys];
      for (let key = queue.shift(); key !== undefined; key = queue.shift()) {
        const node = this.index.get(key);
        if (!node || node.childKeys === null) continue;
        await this.loadChildren(key);
        queue.push(...(this.index.get(key)?.childKeys ?? []));
      }
      return;
    }
    const lists = new Set<TreeKey | null>();
    const own = new Set<TreeKey>();
    for (const raw of keys) {
      const node = this.lookup(raw);
      if (!node) continue;
      lists.add(node.parentKey);
      if (node.childKeys) own.add(node.key);
    }
    for (const parent of lists) {
      if (parent === null) await this.reloadRoots();
      else await this.loadChildren(parent);
    }
    for (const key of own) {
      if (this.index.has(key)) await this.loadChildren(key);
    }
  }

  private lookup(key: TreeKey): Node<T> | null {
    const normalised = normalizeKey(key, this.keyType);
    return normalised.ok ? (this.index.get(normalised.key) ?? null) : null;
  }

  private nodes(keys: readonly TreeKey[]): Node<T>[] {
    const out: Node<T>[] = [];
    for (const key of keys) {
      const node = this.index.get(key);
      if (node) out.push(node);
    }
    return out;
  }

  private collect(node: Node<T>, out: TreeDataNode<T>[]): void {
    for (const child of this.nodes(node.childKeys ?? [])) {
      out.push(child);
      this.collect(child, out);
    }
  }

  private async collectLoading(root: Node<T>): Promise<TreeDataNode<T>[]> {
    const out: TreeDataNode<T>[] = [];
    const visit = async (node: Node<T>): Promise<void> => {
      if (node.childKeys === null && node.hasChildren) {
        await this.loadChildren(node.key);
      }
      for (const child of this.nodes(node.childKeys ?? [])) {
        out.push(child);
        await visit(child);
      }
    };
    await visit(root);
    return out;
  }

  private async reloadRoots(): Promise<void> {
    const change = emptyChange();
    const ok = await this.attempt(null, async () => {
      const items = await this.adapter.getRoots();
      this.commit(null, this.prepare(items), change);
      this.rootsLoaded = true;
      return true;
    });
    if (ok) this.emit(change);
  }

  /** Reads keys, labels and flags without touching the index, so a throwing adapter changes nothing. */
  private prepare(items: readonly T[]): Entry<T>[] {
    const entries: Entry<T>[] = [];
    for (const item of items) {
      const raw = this.adapter.getKey(item);
      const result = normalizeKey(raw, this.keyType);
      if (!result.ok) {
        this.report({ code: 'invalid-key', key: raw, message: result.reason });
        continue;
      }
      entries.push({
        key: result.key,
        item,
        label: this.adapter.getLabel
          ? this.adapter.getLabel(item)
          : String(result.key),
        hasChildren: this.adapter.hasChildren
          ? this.adapter.hasChildren(item)
          : true,
      });
    }
    return entries;
  }

  /** Diffs a list of children against the current one, reusing node objects with the same key. */
  private commit(
    parent: Node<T> | null,
    entries: readonly Entry<T>[],
    change: TreeChange,
  ): void {
    const depth = parent ? parent.depth + 1 : 0;
    const parentKey = parent ? parent.key : null;
    const keys: TreeKey[] = [];
    const seen = new Set<TreeKey>();
    for (const entry of entries) {
      const existing = this.index.get(entry.key);
      if (seen.has(entry.key) || (existing && existing.parentKey !== parentKey)) {
        this.report({
          code: 'duplicate-key',
          key: entry.key,
          message: `Duplicate key ${String(entry.key)}; the first node wins.`,
        });
        continue;
      }
      seen.add(entry.key);
      keys.push(entry.key);
      if (existing) {
        if (existing.item !== entry.item || existing.label !== entry.label) {
          change.updated.push(entry.key);
        }
        existing.item = entry.item;
        existing.label = entry.label;
        existing.depth = depth;
        existing.hasChildren = existing.childKeys
          ? existing.childKeys.length > 0
          : entry.hasChildren;
      } else {
        this.index.set(entry.key, {
          key: entry.key,
          item: entry.item,
          label: entry.label,
          depth,
          parentKey,
          childKeys: null,
          hasChildren: entry.hasChildren,
        });
        change.added.push(entry.key);
      }
    }
    const previous = parent ? parent.childKeys : this.rootKeys;
    for (const old of previous ?? []) {
      if (!seen.has(old)) this.drop(old, change);
    }
    if (parent) {
      parent.childKeys = keys;
      parent.hasChildren = keys.length > 0;
    } else {
      this.rootKeys = keys;
    }
  }

  private drop(key: TreeKey, change: TreeChange): void {
    const node = this.index.get(key);
    if (!node) return;
    this.index.delete(key);
    this.expanded.delete(key);
    change.removed.push(key);
    for (const child of node.childKeys ?? []) this.drop(child, change);
  }

  private async attempt<R>(
    key: TreeKey | null,
    run: () => Promise<R>,
  ): Promise<R | undefined> {
    try {
      return await run();
    } catch (error) {
      this.report({
        code: 'load-failed',
        key,
        message: error instanceof Error ? error.message : String(error),
        cause: error,
      });
      return undefined;
    }
  }

  private report(error: TreeDataError): void {
    this.options.onDataError?.(error);
  }

  private emit(change: TreeChange): void {
    if (change.added.length || change.removed.length || change.updated.length) {
      this.options.onChange?.(change);
    }
  }
}