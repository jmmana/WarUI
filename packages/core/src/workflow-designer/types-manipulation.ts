/** Options for moving steps with a pointer or the keyboard. */
import type { WorkflowConnection } from './types.js';

/** A rectangle of the diagram, in its units. */
export interface WorkflowBounds {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface WorkflowSnapOptions {
  /** Distance between the lines of the grid; 20 by default. */
  readonly gridSize?: number;
  /** True snaps dragged and resized steps to the grid of `gridSize`. */
  readonly snapToGrid?: boolean;
  /** The corner or the middle of a step is put on the grid; `top-left` by default. */
  readonly snapAnchor?: 'top-left' | 'center';
  /** The key that suspends snapping while held; `alt` by default. */
  readonly snapBypassModifier?: 'alt' | 'none';
  /** True draws the lines of the grid, false a plain canvas; dots when not set. */
  readonly gridVisible?: boolean;
  /** True shows a line where a dragged step aligns with another one. */
  readonly alignmentGuides?: boolean;
  /** True moves the step onto that line; the value of `alignmentGuides` by default. */
  readonly snapToObjects?: boolean;
  /** How near, in screen pixels, counts as aligned; 6 by default. */
  readonly snapTolerance?: number;
  /** What is compared; `both` by default. */
  readonly guideTargets?: 'edges' | 'centers' | 'both';
  /** True compares only with the steps in view. */
  readonly guideViewportOnly?: boolean;
  /** The line of a guide; `solid` by default. */
  readonly guideStyle?: 'solid' | 'dashed';
  /** The area a drag or a nudge cannot leave. */
  readonly bounds?: WorkflowBounds;
}

export type WorkflowAlignment =
  'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom';

/** Where a step goes in the stack: all the way, or past the next one it covers. */
export type WorkflowZOrder = 'front' | 'back' | 'forward' | 'backward';

export interface WorkflowArrangeOptions extends WorkflowResizeOptions {
  /** What `align()` aligns to; `selection-bounds` by default. */
  readonly alignReference?:
    'selection-bounds' | 'first-selected' | 'last-selected';
  /** True adds the align and distribute buttons to the toolbar. */
  readonly arrangeToolbar?: boolean;
  /**
   * What a locked step refuses: `position` (the default) moving and resizing;
   * `full` also deleting, reordering and reconnecting; `no-select` all of it and
   * being selected.
   */
  readonly lockMode?: 'position' | 'full' | 'no-select';
  /** False hides the padlock of a locked step. */
  readonly showLockBadge?: boolean;
  /** A move of a selection with locked steps moves the rest (`skip`) or none. */
  readonly lockedInSelection?: 'skip' | 'block';
  /** Whether connections are painted under the steps (the default) or over. */
  readonly edgeLayer?: 'below' | 'above';
}

export interface WorkflowSize {
  readonly width: number;
  readonly height: number;
}

export interface WorkflowResizeOptions extends WorkflowEdgeOptions {
  /** True shows handles on the selected step and takes `r` to resize by keys. */
  readonly resizable?: boolean;
  /** The smallest size; 96 by 48 by default. */
  readonly minSize?: WorkflowSize;
  readonly maxSize?: WorkflowSize;
  /** True keeps the proportions, as holding Shift does. */
  readonly keepAspectRatio?: boolean;
  /** True grows both ways from the middle, as holding Alt does. */
  readonly resizeFromCenter?: boolean;
  /** Which handles are shown; `all` by default. */
  readonly resizeHandles?: 'all' | 'corners' | 'edges';
  /** How much an arrow resizes in resize mode; 10 by default. */
  readonly resizeStep?: number;
}

export interface WorkflowEdgeOptions {
  /** True shows the bend points of the selected connection to reshape it. */
  readonly edgeEditable?: boolean;
  /** True lets the ends of the selected connection move to another step. */
  readonly reconnectable?: boolean;
  /** True drops the bend points left on a straight line. */
  readonly simplifyWaypoints?: boolean;
  /** Returns false to refuse a new end the rules of the step types allow. */
  readonly isValidReconnection?: (
    connection: WorkflowConnection,
    end: 'from' | 'to',
    stepId: string,
  ) => boolean;
}
