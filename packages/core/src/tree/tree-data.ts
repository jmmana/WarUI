import { isDevelopment } from '../listbox/dev.js';

/** Only the hierarchical (nested `children`) shape exists in this slice. */
export type TreeDataShape = 'hierarchical';

/** Values accepted by lookups. Keys are normalized with `String()` (see TREE-A01-F20). */
export type TreeKey = string | number | bigint;

export type DuplicateKeyPolicy = 'error' | 'firstWins' | 'lastWins';

export type TreeDataErrorCode =
  'MISSING_KEY' | 'DUPLICATE_KEY' | 'INVALID_NODE';

export interface TreeDataError {
  code: TreeDataErrorCode;
  message: string;
  /** Index paths such as `0/2/1`. Duplicate keys list the first and the later occurrence. */
  paths: string[];
  key?: string;
  /** The exception thrown by a key accessor, when there was one. */
  cause?: unknown;
}

export interface TreeDataNode<T> {
  /** Resolved key, normalized to a string. */
  key: string;
  item: T;
  /** Visible text. */
  label: string;
  /** Accessible name: `nodeAriaLabel` when it yields text, otherwise the label. */
  ariaLabel: string;
  /** Zero-based depth. */
  depth: number;
  /** Zero-based position among the valid siblings (`aria-posinset` is `index + 1`). */
  index: number;
  /** Index path in the source data, for example `0/2/1`. */
  path: string;
  parent: TreeDataNode<T> | undefined;
  children: TreeDataNode<T>[];
}

/** A field path (dotted paths allowed) or a function. */
export type NodeKeyOption<T> =
  string | ((item: T, parentKey: string | undefined) => unknown);
export type NodeLabelOption<T> =
  string | ((item: T, node: TreeDataNode<T>) => unknown);
export type NodeChildrenOption<T> = string | ((item: T) => unknown);

export interface TreeDataOptions<T> {
  data?: readonly T[] | null | undefined;
  /** Default and only supported value: `'hierarchical'`. */
  dataShape?: TreeDataShape | undefined;
  /** Default `'id'`. */
  nodeKey?: NodeKeyOption<T> | undefined;
  /** Default `'label'`. */
  nodeLabel?: NodeLabelOption<T> | undefined;
  /** Overrides the accessible name without changing the visible text. */
  nodeAriaLabel?: NodeLabelOption<T> | undefined;
  /** Default `'children'`. */
  nodeChildren?: NodeChildrenOption<T> | undefined;
  /** What happens to the later occurrence of a key. Default `'error'`. */
  duplicateKeyPolicy?: DuplicateKeyPolicy | undefined;
  onDataError?: ((error: TreeDataError) => void) | undefined;
  /** Receives development warnings. Defaults to `console.warn`. */
  onWarn?: ((message: string) => void) | undefined;
}

/** Reads a dotted path and stops at `undefined` when it passes through null or a primitive. */
function resolvePath(source: unknown, path: string): unknown {
  let value = source;
  for (const part of path.split('.')) {
    if (value === null || typeof value !== 'object') return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return value;
}

/**
 * Turns a node key into a valid, collision-free DOM id. Letters, digits and `-` are kept; every
 * other character (including `_`) becomes `_<hex code point>_`, so different keys never map to
 * the same id. The prefix guarantees the id starts with a letter.
 */
export function keyToDomId(key: string, prefix = 'war-tree-node'): string {
  let encoded = '';
  for (const char of key) {
    encoded += /[A-Za-z0-9-]/.test(char)
      ? char
      : `_${(char.codePointAt(0) ?? 0).toString(16)}_`;
  }
  return `${prefix}-${encoded}`;
}

/**
 * Headless data model behind WarTreeView: binds a nested data source, resolves keys, labels and
 * accessible names, reports data problems and keeps expansion and selection by key, so they
 * survive option changes and reloads.
 */
export class TreeDataModel<T = unknown> {
  private options: TreeDataOptions<T>;
  private rootNodes: TreeDataNode<T>[] = [];
  private byKey = new Map<string, TreeDataNode<T>>();
  private errorList: TreeDataError[] = [];
  private readonly expandedKeys = new Set<string>();
  private selected: string | undefined;

  constructor(options: TreeDataOptions<T> = {}) {
    this.options = options;
    this.rebuild();
  }

  get roots(): readonly TreeDataNode<T>[] {
    return this.rootNodes;
  }

  /** Problems found by the last build. */
  get errors(): readonly TreeDataError[] {
    return this.errorList;
  }

  /** Number of nodes in the tree. */
  get size(): number {
    return this.byKey.size;
  }

  get selectedKey(): string | undefined {
    return this.selected;
  }

  /** Replaces the data. `null` and `undefined` give an empty tree. */
  setData(data: readonly T[] | null | undefined): void {
    this.options = { ...this.options, data };
    this.rebuild();
  }

  /** Changes options and rebuilds. Expansion and selection are kept because they are by key. */
  setOptions(patch: Partial<TreeDataOptions<T>>): void {
    this.options = { ...this.options, ...patch };
    this.rebuild();
  }

  getNode(key: TreeKey): TreeDataNode<T> | undefined {
    return this.byKey.get(String(key));
  }

  isExpanded(key: TreeKey): boolean {
    return this.expandedKeys.has(String(key));
  }

  /** Expands a parent node. Leaves and unknown keys are ignored. */
  expand(key: TreeKey): boolean {
    const node = this.getNode(key);
    if (!node || node.children.length === 0) return false;
    this.expandedKeys.add(node.key);
    return true;
  }

  collapse(key: TreeKey): void {
    this.expandedKeys.delete(String(key));
  }

  toggle(key: TreeKey): void {
    if (this.isExpanded(key)) this.collapse(key);
    else this.expand(key);
  }

  expandAll(): void {
    for (const node of this.byKey.values()) {
      if (node.children.length > 0) this.expandedKeys.add(node.key);
    }
  }

  collapseAll(): void {
    this.expandedKeys.clear();
  }

  select(key: TreeKey): boolean {
    const node = this.getNode(key);
    if (!node) return false;
    this.selected = node.key;
    return true;
  }

  /** Nodes in display order: a child is visible when all its ancestors are expanded. */
  visible(): TreeDataNode<T>[] {
    const out: TreeDataNode<T>[] = [];
    const walk = (nodes: readonly TreeDataNode<T>[]): void => {
      for (const node of nodes) {
        out.push(node);
        if (node.children.length > 0 && this.expandedKeys.has(node.key)) {
          walk(node.children);
        }
      }
    };
    walk(this.rootNodes);
    return out;
  }

  private rebuild(): void {
    this.byKey = new Map();
    this.rootNodes = [];
    this.errorList = [];
    const { data } = this.options;
    if (data === null || data === undefined) return;
    if (!Array.isArray(data)) {
      this.report('INVALID_NODE', 'The data must be an array.', ['']);
      return;
    }
    this.build(data as readonly unknown[], undefined, new Set(), this.rootNodes);
  }

  private build(
    items: readonly unknown[],
    parent: TreeDataNode<T> | undefined,
    ancestors: Set<object>,
    out: TreeDataNode<T>[],
  ): void {
    items.forEach((raw, i) => {
      const path = parent ? `${parent.path}/${i}` : String(i);
      if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
        this.report('INVALID_NODE', `The item at ${path} is not an object.`, [
          path,
        ]);
        return;
      }
      if (ancestors.has(raw)) {
        this.report(
          'INVALID_NODE',
          `The item at ${path} contains itself and is skipped.`,
          [path],
        );
        return;
      }
      const item = raw as T;
      const key = this.resolveKey(item, parent?.key, path);
      if (key === undefined) return;

      const clash = this.byKey.get(key);
      if (clash) {
        this.report(
          'DUPLICATE_KEY',
          `Duplicate node key "${key}" at ${clash.path} and ${path}.`,
          [clash.path, path],
          { key },
        );
        const policy = this.options.duplicateKeyPolicy ?? 'error';
        if (policy !== 'lastWins' || this.isAncestor(clash, parent)) return;
        this.evict(clash);
      }

      const node: TreeDataNode<T> = {
        key,
        item,
        label: '',
        ariaLabel: '',
        depth: parent ? parent.depth + 1 : 0,
        index: out.length,
        path,
        parent,
        children: [],
      };
      node.label = this.resolveLabel(item, node);
      node.ariaLabel = this.resolveAriaLabel(item, node);
      this.byKey.set(key, node);
      out.push(node);

      const kids = this.resolveChildren(item, path);
      if (kids.length > 0) {
        ancestors.add(raw);
        this.build(kids, node, ancestors, node.children);
        ancestors.delete(raw);
      }
    });
  }

  private isAncestor(
    candidate: TreeDataNode<T>,
    from: TreeDataNode<T> | undefined,
  ): boolean {
    for (let p = from; p; p = p.parent) if (p === candidate) return true;
    return false;
  }

  /** Removes a node and its subtree (used by `lastWins`). */
  private evict(node: TreeDataNode<T>): void {
    const siblings = node.parent ? node.parent.children : this.rootNodes;
    siblings.splice(siblings.indexOf(node), 1);
    siblings.forEach((n, i) => {
      n.index = i;
    });
    this.forget(node);
  }

  private forget(node: TreeDataNode<T>): void {
    this.byKey.delete(node.key);
    node.children.forEach((child) => this.forget(child));
  }

  private resolveKey(
    item: T,
    parentKey: string | undefined,
    path: string,
  ): string | undefined {
    const { nodeKey = 'id' } = this.options;
    let raw: unknown;
    try {
      raw =
        typeof nodeKey === 'function'
          ? nodeKey(item, parentKey)
          : resolvePath(item, nodeKey);
    } catch (cause) {
      this.report(
        'MISSING_KEY',
        `The key accessor threw for the item at ${path}.`,
        [path],
        { cause },
      );
      return undefined;
    }
    if (
      typeof raw === 'string' ||
      typeof raw === 'bigint' ||
      (typeof raw === 'number' && !Number.isNaN(raw))
    ) {
      return String(raw);
    }
    this.report('MISSING_KEY', `No usable key for the item at ${path}.`, [
      path,
    ]);
    return undefined;
  }

  private resolveLabel(item: T, node: TreeDataNode<T>): string {
    const { nodeLabel = 'label' } = this.options;
    try {
      const raw =
        typeof nodeLabel === 'function'
          ? nodeLabel(item, node)
          : resolvePath(item, nodeLabel);
      if (raw === null || raw === undefined) {
        this.warn(`Node "${node.key}" has no label.`);
        return '';
      }
      return String(raw);
    } catch {
      this.warn(`The label accessor threw for node "${node.key}".`);
      return '';
    }
  }

  private resolveAriaLabel(item: T, node: TreeDataNode<T>): string {
    const { nodeAriaLabel } = this.options;
    if (nodeAriaLabel === undefined) return node.label;
    try {
      const raw =
        typeof nodeAriaLabel === 'function'
          ? nodeAriaLabel(item, node)
          : resolvePath(item, nodeAriaLabel);
      return raw === null || raw === undefined || raw === ''
        ? node.label
        : String(raw);
    } catch {
      this.warn(`The aria label accessor threw for node "${node.key}".`);
      return node.label;
    }
  }

  private resolveChildren(item: T, path: string): readonly unknown[] {
    const { nodeChildren = 'children' } = this.options;
    try {
      const raw =
        typeof nodeChildren === 'function'
          ? nodeChildren(item)
          : resolvePath(item, nodeChildren);
      return Array.isArray(raw) ? (raw as unknown[]) : [];
    } catch {
      this.warn(`The children accessor threw for the item at ${path}.`);
      return [];
    }
  }

  private report(
    code: TreeDataErrorCode,
    message: string,
    paths: string[],
    extra: { key?: string; cause?: unknown } = {},
  ): void {
    const error: TreeDataError = { code, message, paths, ...extra };
    this.errorList.push(error);
    this.options.onDataError?.(error);
  }

  private warn(message: string): void {
    if (!isDevelopment()) return;
    (this.options.onWarn ?? ((m: string) => console.warn(`[warui] ${m}`)))(
      message,
    );
  }
}