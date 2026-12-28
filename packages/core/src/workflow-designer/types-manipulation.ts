/** Options for moving steps with a pointer or the keyboard. */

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
