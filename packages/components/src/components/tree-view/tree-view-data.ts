import { isDevMode } from '../../base/dev-warn.js';
import { TreeModelCache } from '../tree-grid/tree-model-cache.js';
import type { TreeNode, TreeOptions } from '../tree-grid/tree-model.js';
import type { WarTreeItem, WarTreeLoader } from './tree-view-types.js';

export type { TreeNode };

/** The model of war-tree-grid without the saved state, which a view does not use. */
export class TreeViewModel extends TreeModelCache {}

/** A node on screen, with what ARIA needs to know about its place. */
export interface TreeViewRow {
  node: TreeNode;
  key: string;
  level: number;
  posinset: number;
  setsize: number;
  expanded: boolean;
  expandable: boolean;
}

type ModelRows = ReturnType<TreeViewModel['rows']>;

/** The rows made last time, and what they were made from. */
export interface TreeRowCache {
  rows: ModelRows;
  list: TreeViewRow[];
}

export type TreeRowPatch = (
  all: ModelRows,
  old: TreeRowCache | undefined,
  make: (entries: ModelRows) => TreeViewRow[],
) => TreeViewRow[] | undefined;

/** The properties of the element that describe its data. */
export interface TreeDataConfig {
  items: readonly WarTreeItem[];
  keyField: string;
  labelField: string;
  childrenField: string;
  parentField: string;
  loadChildren: WarTreeLoader | undefined;
  defaultExpandDepth: number;
  defaultExpandedKeys: readonly string[] | undefined;
  abortOnCollapse?: boolean | undefined;
}

interface DataEvents {
  changed(): void;
  loaded(key: string, count: number): void;
  failed(key: string, error: unknown): void;
  isNodeDisabled?(item: WarTreeItem): boolean;
  /** The first data has arrived. */
  bound?(): void;
}

/** The tree data: the model of war-tree-grid, told what a tree view needs. */
export class TreeViewData {
  readonly model: TreeViewModel;
  formatter: ((item: WarTreeItem) => string) | undefined;
  #hasData = false;
  #labelField = 'label';
  #source: unknown[] = [];
  #isRuledOut: ((item: WarTreeItem) => boolean) | undefined;
  #cache: TreeRowCache | undefined;
  /** Set by the virtual renderer: makes again only the rows that changed. */
  patch: TreeRowPatch | undefined;

  readonly #events: DataEvents;

  constructor(events: DataEvents) {
    this.#events = events;
    this.#isRuledOut = (item) => events.isNodeDisabled?.(item) === true;
    this.model = new TreeViewModel({
      emit: (name, detail) => {
        const info = detail as { id: string; count: number; error: unknown };
        if (name === 'children-loaded') events.loaded(info.id, info.count);
        if (name === 'children-load-error') events.failed(info.id, info.error);
        if (name === 'duplicate-row-id' && isDevMode())
          console.error(`[war-tree-view] the key "${info.id}" appears twice.`);
        return true;
      },
      warn: () => {},
      changed: () => events.changed(),
    });
  }

  /**
   * Takes new data or field names, if there are any; pending loads of the old
   * data are dropped. Says whether it did.
   */
  sync(config: TreeDataConfig): boolean {
    const source = [
      config.items,
      config.keyField,
      config.labelField,
      config.childrenField,
      config.parentField,
      config.loadChildren,
      config.abortOnCollapse,
    ];
    if (source.every((value, index) => value === this.#source[index]))
      return false;
    this.#source = source;
    const model = this.model;
    for (const node of model.nodes.values())
      model.abortLoad(node, 'superseded');
    this.#labelField = config.labelField;
    model.opt = getModelOptions(config);
    model.bind(config.items);
    this.#cache = undefined;
    this.#applyDefaults(config);
    this.loadExpanded();
    return true;
  }

  /**
   * On the first data: `defaultExpandDepth` adds to `defaultExpandedKeys`, and
   * a key of no node is reported while developing.
   */
  #applyDefaults(config: TreeDataConfig): void {
    const model = this.model;
    const keys = config.defaultExpandedKeys;
    if (this.#hasData || !config.items.length) return;
    this.#hasData = true;
    if (keys?.length || config.defaultExpandDepth) this.#events.bound?.();
    if (!keys?.length) return;
    const depth = computeDepth(config.defaultExpandDepth);
    model.forEachNode((node) => {
      if (node.level < depth && !model.isLeafNode(node) && !model.isLazy(node))
        model.expanded.add(node.id);
    });
  }

  /** Loads the children of every node that is open and still has none. */
  loadExpanded(): void {
    for (const key of this.model.expanded) {
      const node = this.model.getNode(key);
      if (node && node.loadState === 'idle' && this.model.isLazy(node))
        void this.model.loadNode(node);
    }
  }

  /** Makes the open nodes exactly these. */
  setExpandedKeys(keys: Iterable<string>): void {
    const open = new Set(Array.from(keys, String));
    const expanded = this.model.expanded;
    for (const key of [...expanded])
      if (!open.has(key)) void this.model.setExpanded(key, false);
    for (const key of open) if (!expanded.has(key)) expanded.add(key);
    this.loadExpanded();
  }

  /** The nodes whose ancestors are all open, in order. */
  rows(): TreeViewRow[] {
    const all = this.model.rows();
    const old = this.#cache;
    if (old?.rows === all) return old.list;
    const make = (entries: typeof all) =>
      entries
        .filter((row) => row.kind === 'node')
        .map(({ node, level, posinset, setsize }) => {
          const expandable = !this.model.isLeafNode(node);
          const expanded = expandable && this.model.expanded.has(node.id);
          return {
            node,
            key: node.id,
            level,
            posinset,
            setsize,
            expanded,
            expandable,
          };
        });
    const list = this.patch?.(all, old, make) ?? make(all);
    this.#cache = { rows: all, list };
    return list;
  }

  /** The data object of a node. */
  item(node: TreeNode): WarTreeItem {
    return node.row as WarTreeItem;
  }

  /** The visible text of a node. */
  label(node: TreeNode): string {
    return this.formatter?.(this.item(node)) ?? this.rawLabel(node);
  }

  /** The text of the label field, without `labelFormatter`. */
  rawLabel(node: TreeNode): string {
    let value: unknown = node.row;
    for (const part of this.#labelField.split('.'))
      value = (value as Record<string, unknown> | undefined)?.[part];
    return typeof value === 'string' || typeof value === 'number'
      ? String(value)
      : '';
  }

  /** Whether the node or one of its ancestors is switched off. */
  isDisabled(node: TreeNode): boolean {
    const item = this.item(node);
    if (item.disabled === true || this.#isRuledOut?.(item)) return true;
    return !!node.parent && this.isDisabled(node.parent);
  }
}

/** A depth as a whole number that is not negative. */
export const computeDepth = (depth: number): number =>
  Math.max(0, Math.floor(depth)) || 0;

/** Translates the element's properties into the options of the model. */
function getModelOptions(config: TreeDataConfig): TreeOptions {
  const loader = config.loadChildren;
  return {
    dataMode: config.parentField ? 'flat' : 'nested',
    idField: config.keyField,
    childrenField: config.childrenField,
    parentIdField: config.parentField || 'parentId',
    hasChildrenField: loader ? 'hasChildren' : undefined,
    expandedField: 'expanded',
    expansionReconcile: 'identity',
    defaultExpandDepth: computeDepth(config.defaultExpandDepth),
    initialExpandedRowIds: config.defaultExpandedKeys?.map(String),
    autoLoadOnDefaultExpand: true,
    abortOnCollapse: config.abortOnCollapse !== false,
    loadChildren: loader
      ? (node, { signal }) =>
          loader(node.row as WarTreeItem, { key: node.id, signal })
      : undefined,
  };
}
