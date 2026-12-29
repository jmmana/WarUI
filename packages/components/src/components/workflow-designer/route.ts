/** The bend points of a connection. */
import type { WorkflowPoint } from '@warlockcode/warui-core/workflow-designer/types';

/** How far from a straight line a bend point may be and still be dropped. */
const SLACK = 4;

/** The list without the points that lie on the line of their neighbours. */
export function computeSimplified(
  start: WorkflowPoint,
  points: readonly WorkflowPoint[],
  end: WorkflowPoint,
): WorkflowPoint[] {
  const kept: WorkflowPoint[] = [];
  points.forEach((point, index) => {
    const from = kept.at(-1) ?? start;
    const to = points[index + 1] ?? end;
    const [dx, dy] = [to.x - from.x, to.y - from.y];
    const length = Math.hypot(dx, dy) || 1;
    const away =
      Math.abs(dx * (point.y - from.y) - dy * (point.x - from.x)) / length;
    if (away > SLACK) kept.push(point);
  });
  return kept;
}

/** A point on the grid when a grid is given, rounded otherwise. */
export function computeOnGrid(
  { x, y }: WorkflowPoint,
  grid: number | undefined,
): WorkflowPoint {
  const round = (value: number) =>
    grid ? Math.round(value / grid) * grid : Math.round(value);
  return { x: round(x), y: round(y) };
}

/** The middle of each stretch between the ends and the bend points. */
export function getMiddles(
  start: WorkflowPoint,
  points: readonly WorkflowPoint[],
  end: WorkflowPoint,
): WorkflowPoint[] {
  const all = [start, ...points, end];
  return all.slice(1).map((point, index) => ({
    x: (all[index]!.x + point.x) / 2,
    y: (all[index]!.y + point.y) / 2,
  }));
}
