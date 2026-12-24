/** The line of a connector: orthogonal, straight or curved, and its arrowhead. */
import {
  getDiagramPolylinePath,
  routeDiagramOrthogonal,
} from '@warlockcode/warui-core/diagram/edges';
import type { DiagramPoint } from '@warlockcode/warui-core/diagram/model';
import type { GanttLinkType } from '@warlockcode/warui-core/gantt/types';
import type { WarGanttChart } from './war-gantt-chart.js';

export interface LinkRoute {
  path: string;
  /** Corners of the line, to place what is written on it. */
  points: readonly DiagramPoint[];
  head: string;
}

type Side = 'left' | 'right';

const getLength = (value: number, fallback: number) =>
  Number.isFinite(value) && value >= 0 ? value : fallback;

/**
 * A link that goes back in time runs between the rows: out of the bar, along
 * the edge of its row and into the other one, never through them.
 */
function computeCorners(
  host: WarGanttChart,
  [a, b]: readonly [DiagramPoint, DiagramPoint],
  [from, to]: readonly [Side, Side],
  stub: number,
): DiagramPoint[] {
  const ahead = from === 'right' ? 1 : -1;
  const back = to === 'right' ? 1 : -1;
  const out = { x: a.x + ahead * stub, y: a.y };
  const into = { x: b.x + back * stub, y: b.y };
  if (from === to || (into.x - out.x) * ahead >= 0)
    return routeDiagramOrthogonal(a, from, b, to, stub);
  const y = a.y + ((b.y >= a.y ? 1 : -1) * host.rowHeight) / 2;
  return [a, out, { x: out.x, y }, { x: into.x, y }, into, b];
}

/** A cubic curve that leaves and enters level with the rows. */
function formatCurve(
  a: DiagramPoint,
  b: DiagramPoint,
  [from, to]: readonly [Side, Side],
  stub: number,
): string {
  const reach = Math.max(stub * 2, Math.abs(b.x - a.x) / 2);
  const push = (side: Side) => (side === 'right' ? reach : -reach);
  return `M${a.x} ${a.y}C${a.x + push(from)} ${a.y} ${b.x + push(to)} ${b.y} ${b.x} ${b.y}`;
}

/** The line from the anchor `a` to the anchor `b` in the shape asked for. */
export function computeLinkRoute(
  host: WarGanttChart,
  type: GanttLinkType,
  a: DiagramPoint,
  b: DiagramPoint,
): LinkRoute {
  const sides: [Side, Side] = [
    type[0] === 'F' ? 'right' : 'left',
    type[1] === 'S' ? 'left' : 'right',
  ];
  const stub = getLength(host.linkStubLength, 10);
  const size = getLength(host.linkArrowSize, 6);
  const tip = sides[1] === 'left' ? -size : size;
  const half = (size * 2) / 3;
  const head = `${b.x},${b.y} ${b.x + tip},${b.y - half} ${b.x + tip},${b.y + half}`;
  if (host.linkRouting === 'curved')
    return { path: formatCurve(a, b, sides, stub), points: [a, b], head };
  if (host.linkRouting === 'straight') {
    // A level stub at each end, so that the arrow points into the bar.
    const reach = (side: Side) => (side === 'right' ? stub : -stub);
    const out = { x: a.x + reach(sides[0]), y: a.y };
    const into = { x: b.x + reach(sides[1]), y: b.y };
    const points = [a, out, into, b];
    return { path: getDiagramPolylinePath(points, 0), points, head };
  }
  const points = computeCorners(host, [a, b], sides, stub);
  const radius = getLength(host.linkCornerRadius, 4);
  return { path: getDiagramPolylinePath(points, radius), points, head };
}
