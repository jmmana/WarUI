import type { TemplateResult } from 'lit';

/** One node of the data. Other field names are chosen with `key-field` and its siblings. */
export interface WarTreeItem {
  id?: string | number;
  label?: string;
  children?: readonly WarTreeItem[];
  /** With a loader: `false` says the node is a leaf. */
  hasChildren?: boolean;
  /** Short text or emoji before the label. */
  icon?: string;
  href?: string;
  target?: string;
  disabled?: boolean;
  /** Starts expanded (uncontrolled trees). */
  expanded?: boolean;
  [field: string]: unknown;
}

export type WarTreeSelectionMode = 'none' | 'single' | 'multiple';
export type WarTreeCheckMode = 'cascade' | 'independent';

/** Loads the children of a node when it is first expanded. */
export type WarTreeLoader = (
  item: WarTreeItem,
  context: { key: string; signal: AbortSignal },
) => Promise<readonly WarTreeItem[]>;

/** What a custom node template receives. */
export interface WarTreeNodeState {
  key: string;
  level: number;
  expanded: boolean;
  selected: boolean;
  checked: boolean | 'mixed';
  disabled: boolean;
}

export type WarTreeRenderer = (
  item: WarTreeItem,
  state: WarTreeNodeState,
) => TemplateResult | Node | string;

/** Where a moved node lands, seen from the target node. */
export type WarTreeMovePlace = 'before' | 'after' | 'inside';

/** `bar` draws the move buttons above the tree; `none` leaves them to you. */
export type WarTreeMoveTargetPicker = 'bar' | 'none';

export interface WarTreeMove {
  key: string;
  item: WarTreeItem;
  /** New parent; `null` for the top level. */
  parentKey: string | null;
  /** Position among the new siblings. */
  index: number;
}

export interface WarTreeExpandedDetail {
  key: string;
  item: WarTreeItem;
  expanded: boolean;
  /** The keys as they are after the change. */
  expandedKeys: string[];
}

export interface WarTreeSelectionDetail {
  selectedKeys: string[];
  items: WarTreeItem[];
}

export interface WarTreeCheckDetail {
  checkedKeys: string[];
  mixedKeys: string[];
}

export interface WarTreeActivateDetail {
  key: string;
  item: WarTreeItem;
}
