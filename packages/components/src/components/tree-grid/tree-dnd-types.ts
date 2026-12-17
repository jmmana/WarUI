import type { TreeNode } from './tree-model.js';
import type { TemplateResult } from 'lit';

export type TreeDropPosition = 'before' | 'after' | 'inside';

export type TreeMoveSource = 'pointer' | 'keyboard' | 'api' | 'external';

export interface TreeDropContext {
  nodes: TreeNode[];
  target: TreeNode;
  position: TreeDropPosition;
  newParent: TreeNode | undefined;
  index: number;
  level: number;
  source: TreeMoveSource;
}

export interface TreeMoveResult {
  status: 'moved' | 'rejected' | 'cancelled';
  reason?: string;
  moves: TreeMoveRecord[];
}

export interface TreeMoveRecord {
  id: string;
  oldParentId: string | null;
  oldIndex: number;
  parentId: string | null;
  index: number;
}

export interface TreeDropIndicatorContext {
  position: TreeDropPosition;
  target: TreeNode;
  level: number;
  valid: boolean;
}

export interface TreeDragPreviewContext {
  nodes: TreeNode[];
  valid: boolean;
  operation: 'move' | 'copy';
}

export interface TreeDndProps {
  rowDragEnabled?: boolean;
  rowDragMode?: 'siblings' | 'free';
  dropZoneRatio?: number;
  allowDropInside?: boolean;
  allowDropInsideLeaves?: boolean;
  insideInsertPosition?: 'first' | 'last';
  canDrop?: (
    context: TreeDropContext,
  ) => boolean | { allowed: boolean; reason?: string };
  maxDepth?: number;
  multiDragEnabled?: boolean;
  dedupeDescendants?: boolean;
  autoExpandOnHover?: boolean;
  autoExpandDelayMs?: number;
  restoreAutoExpandedOnLeave?: boolean;
  autoScroll?: boolean;
  autoScrollEdgePx?: number;
  autoScrollMaxSpeed?: number;
  dragHandle?: string;
  dragHandleColumnPosition?: 'first' | 'afterTree';
  isRowDraggable?: (node: TreeNode) => boolean;
  dragThresholdPx?: number;
  keyboardMoveEnabled?: boolean;
  moveKeyBindings?: Partial<
    Record<'enter' | 'up' | 'down' | 'indent' | 'outdent', string>
  >;
  dropIndicatorRenderer?: (context: TreeDropIndicatorContext) => TemplateResult;
  dragPreviewRenderer?: (context: TreeDragPreviewContext) => TemplateResult;
  dragPreviewMode?: 'row' | 'compact' | 'custom';
  dragPreviewOffset?: number;
  showIndentGuide?: boolean;
  dragWhenSorted?: 'disable' | 'reparentOnly' | 'clearSort';
  filteredSiblingPlacement?: 'beforeHidden' | 'afterHidden';
  externalDropEnabled?: boolean;
  acceptedDropTypes?: readonly string[];
  externalDropConverter?: (
    data: DataTransfer,
    context: { targetId: string | null; position: TreeDropPosition },
  ) => unknown[] | Promise<unknown[]>;
  externalDragEnabled?: boolean;
  dragDataSerializer?: (nodes: TreeNode[]) => Record<string, string>;
  removeOnExternalMove?: boolean;
  dragGroup?: string;
  allowCrossGridDrop?: boolean;
  copyModifierKey?: 'ctrl' | 'alt' | 'shift' | 'meta';
  crossGridNodeTransform?: (
    row: Record<string, unknown>,
    context: { source: unknown; effect: 'move' | 'copy' },
  ) => Record<string, unknown>;
  persistMove?: (request: {
    ids: string[];
    oldParentId: string | null;
    newParentId: string | null;
    index: number;
    position: TreeDropPosition;
    moves: TreeMoveRecord[];
  }) => Promise<unknown>;
  optimisticMoves?: boolean;
  lazyMoveLoad?: 'load' | 'append';
  moveHistoryLimit?: number;
  animateCancel?: boolean;
  touchDragEnabled?: boolean;
  touchDragDelayMs?: number;
  touchDropZoneRatio?: number;
  dragHapticFeedback?: boolean;
  pointerTypes?: readonly string[];
}

export interface Hist {
  moves: TreeMoveRecord[];
  redo: TreeMoveRecord[];
  undoFn?: () => void;
  redoFn?: () => void;
}

/** Mutable state of one move while it is validated and committed. */
export interface MoveState {
  source: TreeMoveSource;
  nodes: TreeNode[];
  tId: string;
  pos: TreeDropPosition;
}
