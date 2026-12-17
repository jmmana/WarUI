import type { DockNode } from './document-area.js';

export interface DockLayout {
  root: DockNode;
  /** Unknown properties are preserved. */
  [property: string]: unknown;
}


export type LayoutChangeReason = 'resize' | 'activate' | 'move';


export interface LayoutWarning {
  code:
    | 'invalid-orientation'
    | 'sizes-mismatch'
    | 'single-child-split'
    | 'duplicate-pane'
    | 'invalid-active-pane';
  nodeId: string | undefined;
  message: string;
}


export interface LayoutChangeEvent {
  reason: LayoutChangeReason;
  nodeId: string | undefined;
  paneId?: string | undefined;
  fromGroupId?: string | undefined;
  index?: number | undefined;
  layout: DockLayout;
}


export interface DockModelEventMap {
  ready: { layout: DockLayout };
  layoutChange: LayoutChangeEvent;
}


export interface DockModelOptions {
  /** Keep a tab group when its last pane is moved out. Default: true. */
  allowEmptyGroups?: boolean;
  /** Minimum size fraction of a split child. Default: MIN_SIZE. */
  minSize?: number;
}


export interface DockModel {
  /** Returns a deep copy of the current, normalized layout. */
  getLayout(): DockLayout;
  /** Warnings produced by normalization and by later operations. */
  getWarnings(): LayoutWarning[];
  /**
   * Sets the sizes of a split node. Values are rescaled to sum to 1. Emits
   * one layoutChange ('resize'); a UI should call it once when a drag ends.
   */
  setSizes(nodeId: string, sizes: number[]): void;
  /** Activates a pane inside its own group. No-op if already active. */
  activatePane(paneId: string): void;
  /**
   * Moves a pane to `index` (final position) in the target group and emits a
   * single layoutChange ('move'). Moving to the same position is a no-op.
   */
  movePane(paneId: string, targetGroupId: string, index: number): void;
  /** Call once the first render completed; fires `ready` exactly once. */
  markRendered(): void;
  on<K extends keyof DockModelEventMap>(
    type: K,
    listener: (event: DockModelEventMap[K]) => void,
  ): () => void;
}
