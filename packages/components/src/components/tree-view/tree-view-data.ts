import { isDevMode } from '../../base/dev-warn.js';
import { TreeModelReading } from '../tree-grid/tree-model-reading.js';
import type { TreeNode, TreeOptions } from '../tree-grid/tree-model.js';
import type { WarTreeItem, WarTreeLoader } from './tree-view-types.js';

export type { TreeNode };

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
}

interface DataEvents {
  changed(): void;
  loaded(key: string, count: number): void;
  failed(key: string, error: unknown): void;
  isNodeDisabled?(item: WarTreeItem): boolean;
}

/** The tree data: the model of war-tree-grid, told what a tree view needs. */
export class TreeViewData {
  readonly model: TreeModelReading;
  formatter: ((item: WarTreeItem) => string) | undefined;
  #labelField = 'label';
  #source: unknown[] = [];
  #isRuledOut: ((item: WarTreeItem) => boolean) | undefined;
  #cache: { rows: unknown; list: TreeViewRow[] } | undefined;

  constructor(events: DataEvents) {
    this.#isRuledOut = (item) => events.isNodeDisabled?.(item) === true;
    this.model = new TreeModelReading({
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
    this.loadExpanded();
    return true;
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
  setExpandedKeys(keys: readonly string[]): void {
    const open = new Set(keys.map(String));
    const expanded = this.model.expanded;
    for (const key of [...expanded])
      if (!open.has(key)) void this.model.setExpanded(key, false);
    for (const key of open) if (!expanded.has(key)) expanded.add(key);
    this.loadExpanded();
  }

  /** The nodes whose ancestors are all open, in order. */
  rows(): TreeViewRow[] {
    const all = this.model.rows();
    if (this.#cache?.rows !== all)
      this.#cache = {
        rows: all,
        list: all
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
          }),
      };
    return this.#cache.list;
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
    defaultExpandDepth: config.defaultExpandDepth,
    initialExpandedRowIds: config.defaultExpandedKeys?.map(String),
    autoLoadOnDefaultExpand: true,
    abortOnCollapse: true,
    loadChildren: loader
      ? (node, { signal }) =>
          loader(node.row as WarTreeItem, { key: node.id, signal })
      : undefined,
  };
}
