/** The size a resize gives a step. */
import { diagramSnapResize } from '@warlockcode/warui-core/diagram/snapping';
import {
  resizeRect,
  type ResizeHandle,
} from '@warlockcode/warui-core/diagram/transform';
import type {
  WorkflowBounds,
  WorkflowOptions,
  WorkflowPoint,
} from '@warlockcode/warui-core/workflow-designer/types';

export const MIN_SIZE = { width: 96, height: 48 };

export interface ResizeKeys {
  /** Keeps the proportions, as Shift does. */
  readonly isAspectKept: boolean;
  /** Grows both ways from the middle, as Alt does. */
  readonly isFromCenter: boolean;
  /** True while the bypass key suspends the grid. */
  readonly isFree: boolean;
}

/** The box after dragging `handle` by `by`, within the size limits. */
export function computeResized(
  start: WorkflowBounds,
  handle: ResizeHandle,
  by: WorkflowPoint,
  options: WorkflowOptions,
  keys: ResizeKeys,
): WorkflowBounds {
  const min = options.minSize ?? MIN_SIZE;
  const max = options.maxSize;
  const limits = {
    minWidth: min.width,
    minHeight: min.height,
    maxWidth: max?.width ?? Infinity,
    maxHeight: max?.height ?? Infinity,
    keepAspect: keys.isAspectKept,
    fromCenter: keys.isFromCenter,
  };
  const next = resizeRect(start, handle, by.x, by.y, limits);
  if (!options.snapToGrid || keys.isFree) return next;
  const snapped = diagramSnapResize(start, next, options.gridSize ?? 20, {
    left: handle.includes('w'),
    right: handle.includes('e'),
    top: handle.includes('n'),
    bottom: handle.includes('s'),
  });
  // The grid never takes a side past a limit.
  const isOut =
    snapped.width < limits.minWidth ||
    snapped.height < limits.minHeight ||
    snapped.width > limits.maxWidth ||
    snapped.height > limits.maxHeight;
  return isOut ? next : snapped;
}

/** Steps whose box leaves the box of the resized step that contains them. */
export function getOutside(
  steps: readonly { id: string; parent?: string; size?: unknown }[],
  rects: ReadonlyMap<string, WorkflowBounds>,
): string[] {
  const sized = new Set(steps.filter((step) => step.size).map((s) => s.id));
  return steps.flatMap((step) => {
    const box = rects.get(step.id);
    const around = sized.has(step.parent ?? '') && rects.get(step.parent!);
    const isOutside =
      box &&
      around &&
      (box.x < around.x ||
        box.y < around.y ||
        box.x + box.width > around.x + around.width ||
        box.y + box.height > around.y + around.height);
    return isOutside ? [step.id] : [];
  });
}
