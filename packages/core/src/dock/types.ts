/** Layout schema version written by this release. */
export const DOCK_LAYOUT_VERSION = 1;

/** Smallest share of a split that a child may occupy (5%). */
export const DOCK_MIN_SIZE = 0.05;

export type DockOrientation = 'horizontal' | 'vertical';

/** A pane lives inside a tab group. Unknown extra properties are preserved. */
export interface DockPane {
  id: string;
  title: string;
  [key: string]: unknown;
}

/** Arranges its children along one axis. `sizes` always sums to 1. */
export interface DockSplitNode {
  type: 'split';
  id: string;
  orientation: DockOrientation;
  children: DockNode[];
  sizes: number[];
  [key: string]: unknown;
}

/** Ordered panes plus the active one. `activePaneId` is null only when empty. */
export interface DockTabsNode {
  type: 'tabs';
  id: string;
  panes: DockPane[];
  activePaneId: string | null;
  [key: string]: unknown;
}

export type DockNode = DockSplitNode | DockTabsNode;

export interface DockLayout {
  version: 1;
  root: DockNode;
  [key: string]: unknown;
}

export type DockWarningCode =
  | 'invalid-orientation'
  | 'sizes-length-mismatch'
  | 'sizes-clamped'
  | 'single-child-split'
  | 'active-pane-missing'
  | 'duplicate-pane';

export interface DockWarning {
  code: DockWarningCode;
  path: string;
  message: string;
}

export type DockChangeReason =
  | 'resize'
  | 'orientation'
  | 'activate'
  | 'move'
  | 'close';

export interface DockChangeEvent {
  reason: DockChangeReason;
  nodeId?: string;
  paneId?: string;
  /** Snapshot of the whole layout after the change. */
  layout: DockLayout;
}

export class DockLayoutError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'DockLayoutError';
    this.code = code;
  }
}