import type { WarTreeExpandReason } from './tree-view-expand-types.js';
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
  /** `false`: the node has no check box. */
  checkable?: boolean;
  /** Locks the check box, checked or not. */
  checkDisabled?: boolean;
  /** Why it is locked. */
  checkDisabledReason?: string;
  /** Starts checked. */
  checked?: boolean;
  /** Starts expanded (uncontrolled trees). */
  expanded?: boolean;
  [field: string]: unknown;
}

export type WarTreeSelectionMode = 'none' | 'single' | 'multiple';
/**
 * `cascade` goes down and up, `down` only down, `independent` not at all and
 * `radio` keeps one choice among siblings.
 */
export type WarTreeCheckMode = 'cascade' | 'independent' | 'down' | 'radio';
/** Which checked nodes are reported: all, the highest ones or the leaves. */
export type WarTreeCheckStrategy = 'all' | 'parent' | 'child';
export type WarTreeCheckKey = 'space' | 'enter' | 'both';

export interface WarTreeCheckOptions {
  /** `false` changes only the nodes named. */
  cascade?: boolean;
  /** Changes disabled and locked nodes too. */
  force?: boolean;
}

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
  /** The node; with many at once, `rootKey` or an empty text. */
  key: string;
  /** Absent when many nodes change at once. */
  item?: WarTreeItem;
  reason: WarTreeExpandReason;
  expanded: boolean;
  /** The keys as they are after the change. */
  expandedKeys: string[];
}

export interface WarTreeSelectionDetail {
  selectedKeys: string[];
  items: WarTreeItem[];
}

export interface WarTreeCheckDetail {
  /** The keys as `checkStrategy` reports them. */
  checkedKeys: string[];
  mixedKeys: string[];
  indeterminateKeys: string[];
  /** Checked nodes whose children are not loaded. */
  pendingKeys: string[];
  /** The node that was toggled, when it was one. */
  key: string | undefined;
  item: WarTreeItem | undefined;
  action: 'check' | 'uncheck' | 'invert';
  source: 'user' | 'api';
}

export interface WarTreeActivateDetail {
  key: string;
  item: WarTreeItem;
}
