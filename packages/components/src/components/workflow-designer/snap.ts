/** Where a moving box snaps: to the other steps, to the grid, inside the bounds. */
import { diagramSnapToGrid } from '@warlockcode/warui-core/diagram/snapping';
import type {
  WorkflowBounds,
  WorkflowPoint,
  WorkflowSnapOptions,
} from '@warlockcode/warui-core/workflow-designer/types';

export interface Guide {
  /** `x` is a vertical line at that x, `y` a horizontal one. */
  readonly axis: 'x' | 'y';
  readonly at: number;
  /** Where the line starts and ends along the other axis. */
  readonly from: number;
  readonly to: number;
  readonly isCenter: boolean;
  readonly id: string;
}

interface Match {
  readonly offset: number;
  readonly guide: Guide;
}

/** The lines of a box along one axis: its two edges and its middle. */
function getLines(
  box: WorkflowBounds,
  axis: 'x' | 'y',
  targets: WorkflowSnapOptions['guideTargets'] = 'both',
) {
  const size = axis === 'x' ? box.width : box.height;
  const edges = [box[axis], box[axis] + size].map((at) => ({
    at,
    isCenter: false,
  }));
  const center = [{ at: box[axis] + size / 2, isCenter: true }];
  if (targets === 'edges') return edges;
  return targets === 'centers' ? center : [...center, ...edges];
}

/** The nearest aligned line of another box; a tie goes to a middle. */
export function computeMatch(
  moving: WorkflowBounds,
  others: ReadonlyMap<string, WorkflowBounds>,
  axis: 'x' | 'y',
  tolerance: number,
  targets?: WorkflowSnapOptions['guideTargets'],
): Match | undefined {
  const mine = getLines(moving, axis, targets);
  const across = axis === 'x' ? 'y' : 'x';
  const length = axis === 'x' ? 'height' : 'width';
  let best: Match | undefined;
  for (const [id, box] of others)
    for (const theirs of getLines(box, axis, targets))
      for (const own of mine) {
        // A middle aligns with a middle, and an edge with an edge.
        if (own.isCenter !== theirs.isCenter) continue;
        const offset = theirs.at - own.at;
        const distance = Math.abs(offset);
        if (distance > tolerance) continue;
        const last = best ? Math.abs(best.offset) : Infinity;
        // Rounding must not decide a tie between a middle and an edge.
        const isTie = Math.abs(distance - last) < 0.001;
        const isBetter = isTie
          ? theirs.isCenter && !best!.guide.isCenter
          : distance < last;
        if (!isBetter) continue;
        const from = Math.min(box[across], moving[across]);
        const to = Math.max(
          box[across] + box[length],
          moving[across] + moving[length],
        );
        const { at, isCenter } = theirs;
        best = { offset, guide: { axis, at, from, to, isCenter, id } };
      }
  return best;
}

/**
 * The offset of a box asked to move by `by`: an aligned step wins over the grid
 * on each axis.
 */
export function computeSnapped(
  start: WorkflowBounds,
  by: WorkflowPoint,
  others: ReadonlyMap<string, WorkflowBounds>,
  options: WorkflowSnapOptions,
  zoom: number,
): { by: WorkflowPoint; guides: Guide[] } {
  const moved = { ...start, x: start.x + by.x, y: start.y + by.y };
  const onGrid = options.snapToGrid
    ? diagramSnapToGrid(moved, options.gridSize ?? 20, options.snapAnchor)
    : moved;
  const tolerance = (options.snapTolerance ?? 6) / zoom;
  const next = { x: onGrid.x - start.x, y: onGrid.y - start.y };
  const guides: Guide[] = [];
  const isSnapping = options.snapToObjects ?? options.alignmentGuides;
  if (!isSnapping && !options.alignmentGuides) return { by: next, guides };
  for (const axis of ['x', 'y'] as const) {
    const match = computeMatch(
      moved,
      others,
      axis,
      tolerance,
      options.guideTargets,
    );
    if (!match) continue;
    if (isSnapping) next[axis] = by[axis] + match.offset;
    // A line is shown only where the step really ends up aligned.
    const isAligned = Math.abs(next[axis] - by[axis] - match.offset) < 0.01;
    if (options.alignmentGuides && (isSnapping || isAligned))
      guides.push(match.guide);
  }
  return { by: next, guides };
}

/** An offset that keeps every box inside the bounds. */
export function computeClamped(
  boxes: readonly WorkflowBounds[],
  bounds: WorkflowBounds | undefined,
  by: WorkflowPoint,
): WorkflowPoint {
  if (!bounds || !boxes.length) return by;
  const clamp = (axis: 'x' | 'y', size: 'width' | 'height') => {
    const low = bounds[axis] - Math.min(...boxes.map((box) => box[axis]));
    const high =
      bounds[axis] +
      bounds[size] -
      Math.max(...boxes.map((box) => box[axis] + box[size]));
    // A box already outside may come back, but goes no further.
    return Math.min(Math.max(by[axis], Math.min(low, 0)), Math.max(high, 0));
  };
  return { x: clamp('x', 'width'), y: clamp('y', 'height') };
}
