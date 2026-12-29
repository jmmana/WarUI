import type { WarTreeItem } from './tree-view-types.js';

/** What made a node open or close. */
export type WarTreeExpandReason =
  | 'toggle'
  | 'click'
  | 'doubleClick'
  | 'keyboard'
  | 'api'
  | 'expandAll'
  | 'collapseAll'
  | 'expandToDepth'
  | 'selection'
  | 'search'
  | 'reveal'
  | 'dataUpdate';

/** Detail of `war-before-expand`, `war-expand` and the two collapse events. */
export interface WarTreeNodeExpandDetail {
  key: string;
  node: WarTreeItem;
  item: WarTreeItem;
  /** Depth of the node, from 1. */
  level: number;
  reason: WarTreeExpandReason;
}

export type WarTreeExpandTrigger = 'toggle' | 'click' | 'doubleClick';

export interface WarTreeExpandOptions {
  /** Opens the ancestors too, so the node shows. */
  reveal?: boolean;
  /** Moves the focus to the node. */
  focus?: boolean;
}

export interface WarTreeBulkOptions {
  /** Only the descendants of this node. */
  rootKey?: string;
  /** Fires the before and after events of every node. */
  emitPerNodeEvents?: boolean;
  /** Also loads and opens nodes whose children have not arrived. */
  includeUnloaded?: boolean;
  /** Loads running at once with `includeUnloaded`; 4 by default. */
  concurrency?: number;
}

export interface WarTreeDepthOptions extends WarTreeBulkOptions {
  /** `exact` (default) closes deeper nodes, `additive` leaves them. */
  mode?: 'exact' | 'additive';
}

export interface WarTreeRevealOptions {
  /** Scrolls to the node; true by default. */
  scroll?: boolean;
  focus?: boolean;
  select?: boolean;
  align?: 'start' | 'center' | 'nearest';
}

export interface WarTreeRevealResult {
  found: boolean;
  /** The nodes this call opened. */
  expandedKeys: string[];
  /** The ancestor that refused to open. */
  blockedAt?: string;
}

export interface WarTreeAnimation {
  duration?: number;
  easing?: string;
}

export interface WarTreePersist {
  storageKey: string;
  storage?: 'local' | 'session';
  /** A stored state of another version is ignored. */
  version?: number | string;
  /** Milliseconds before a change is written; 200 by default. */
  debounce?: number;
}
