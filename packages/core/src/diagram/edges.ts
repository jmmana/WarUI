import { resolveNodePorts } from './ports.js';
import type {
  DiagramConnector,
  DiagramDecorator,
  DiagramDecoratorShape,
  DiagramEndpoint,
  DiagramNode,
  DiagramPoint,
} from './model.js';
import { flattenDiagramPath } from './path.js';
import { n } from './shape-helpers.js';
import {
  diagramShapes,
  getDiagramNodeGeometry,
  intersectDiagramShapeOutline,
  type DiagramShapeRegistry,
} from './shapes.js';
import { normalizeDiagramDashArray } from './style.js';

export type DiagramSide = 'top' | 'right' | 'bottom' | 'left';

export type DiagramRouteType =
  'straight' | 'arc' | 'orthogonal' | 'bezier' | 'polyline' | 'loop';

/** An end of a route: where it meets the node and the direction it arrives in. */
export interface DiagramRouteEnd extends DiagramPoint {
  /** Direction pointing into the node, in radians. */
  angle: number;
}

export interface DiagramRoute {
  type: DiagramRouteType;
  /** Start, then bends or control points, then end. */
  points: DiagramPoint[];
  /** SVG path data, shortened by the insets. */
  path: string;
  source: DiagramRouteEnd;
  target: DiagramRouteEnd;
}

export interface DiagramRouteOptions {
  registry?: DiagramShapeRegistry;
  /** Position among the connectors that join the same two nodes. */
  parallelIndex?: number;
  parallelCount?: number;
  /** Distance between parallel connectors. Defaults to 24. */
  parallelSpacing?: number;
  /** Length an orthogonal route travels before its first bend. Defaults to 16. */
  minStubLength?: number;
  /** Size of a self-loop. Defaults to 36. */
  selfLoopSize?: number;
  /** Length removed from the drawn line at each end, to make room for a decorator. */
  sourceInset?: number;
  targetInset?: number;
}

const NORMALS: Record<DiagramSide, DiagramPoint> = {
  top: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
  bottom: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
};

const centre = (node: DiagramNode): DiagramPoint => ({
  x: node.x + node.width / 2,
  y: node.y + node.height / 2,
});

const add = (point: DiagramPoint, vector: DiagramPoint, scale = 1) => ({
  x: point.x + vector.x * scale,
  y: point.y + vector.y * scale,
});

const distance = (a: DiagramPoint, b: DiagramPoint) =>
  Math.hypot(b.x - a.x, b.y - a.y);

const angle = (from: DiagramPoint, to: DiagramPoint) =>
  Math.atan2(to.y - from.y, to.x - from.x);

const horizontal = (side: DiagramSide) => side === 'left' || side === 'right';

const pair = (point: DiagramPoint) => `${n(point.x)} ${n(point.y)}`;

/** Side of a node that faces a point: horizontal when the point is farther away sideways. */
export function getDiagramSideToward(
  node: DiagramNode,
  toward: DiagramPoint,
): DiagramSide {
  const from = centre(node);
  const dx = toward.x - from.x;
  const dy = toward.y - from.y;
  if (Math.abs(dx) >= Math.abs(dy)) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'bottom' : 'top';
}

interface Attachment {
  point: DiagramPoint;
  side: DiagramSide;
  fixed: boolean;
}

function portAttachment(
  node: DiagramNode,
  endpoint: DiagramEndpoint,
): Attachment | undefined {
  const port = resolveNodePorts(node).find((item) => item.id === endpoint.portId);
  if (!port) return undefined;
  const gaps: [DiagramSide, number][] = [
    ['top', port.y],
    ['right', node.width - port.x],
    ['bottom', node.height - port.y],
    ['left', port.x],
  ];
  gaps.sort((a, b) => a[1] - b[1]);
  return {
    point: { x: node.x + port.x, y: node.y + port.y },
    side: gaps[0]![0],
    fixed: true,
  };
}

function sideAttachment(
  node: DiagramNode,
  side: DiagramSide,
  registry: DiagramShapeRegistry,
): Attachment {
  const anchor = getDiagramNodeGeometry(node, registry).anchors.find(
    (item) => item.id === side,
  );
  const middle = add(
    { x: node.width / 2, y: node.height / 2 },
    NORMALS[side],
    horizontal(side) ? node.width / 2 : node.height / 2,
  );
  const local = anchor ?? middle;
  return {
    point: { x: node.x + local.x, y: node.y + local.y },
    side,
    fixed: false,
  };
}

function simplify(points: DiagramPoint[]): DiagramPoint[] {
  const result: DiagramPoint[] = [];
  for (const point of points) {
    const last = result.at(-1);
    if (
      last &&
      Math.abs(last.x - point.x) < 1e-6 &&
      Math.abs(last.y - point.y) < 1e-6
    )
      continue;
    const before = result.at(-2);
    if (
      before &&
      last &&
      ((Math.abs(before.x - last.x) < 1e-6 &&
        Math.abs(last.x - point.x) < 1e-6) ||
        (Math.abs(before.y - last.y) < 1e-6 &&
          Math.abs(last.y - point.y) < 1e-6))
    )
      result.pop();
    result.push(point);
  }
  return result;
}

/**
 * Horizontal and vertical segments from `a`, leaving its side, to `b`,
 * entering its side. Obstacles are not taken into account.
 */
export function routeDiagramOrthogonal(
  a: DiagramPoint,
  sideA: DiagramSide,
  b: DiagramPoint,
  sideB: DiagramSide,
  stub = 16,
): DiagramPoint[] {
  const s1 = add(a, NORMALS[sideA], stub);
  const s2 = add(b, NORMALS[sideB], stub);
  let middle: DiagramPoint[];
  if (horizontal(sideA) && horizontal(sideB)) {
    if (sideA === sideB) {
      const x = sideA === 'right' ? Math.max(s1.x, s2.x) : Math.min(s1.x, s2.x);
      middle = [
        { x, y: a.y },
        { x, y: b.y },
      ];
    } else if (sideA === 'right' ? s2.x >= s1.x : s2.x <= s1.x) {
      const x = (s1.x + s2.x) / 2;
      middle = [
        { x, y: a.y },
        { x, y: b.y },
      ];
    } else {
      const y = (a.y + b.y) / 2;
      middle = [s1, { x: s1.x, y }, { x: s2.x, y }, s2];
    }
  } else if (!horizontal(sideA) && !horizontal(sideB)) {
    if (sideA === sideB) {
      const y =
        sideA === 'bottom' ? Math.max(s1.y, s2.y) : Math.min(s1.y, s2.y);
      middle = [
        { x: a.x, y },
        { x: b.x, y },
      ];
    } else if (sideA === 'bottom' ? s2.y >= s1.y : s2.y <= s1.y) {
      const y = (s1.y + s2.y) / 2;
      middle = [
        { x: a.x, y },
        { x: b.x, y },
      ];
    } else {
      const x = (a.x + b.x) / 2;
      middle = [s1, { x, y: s1.y }, { x, y: s2.y }, s2];
    }
  } else if (horizontal(sideA)) {
    const leaves = sideA === 'right' ? b.x >= s1.x : b.x <= s1.x;
    const enters = sideB === 'top' ? a.y <= s2.y : a.y >= s2.y;
    middle =
      leaves && enters ? [{ x: b.x, y: a.y }] : [s1, { x: s1.x, y: s2.y }, s2];
  } else {
    const leaves = sideA === 'bottom' ? b.y >= s1.y : b.y <= s1.y;
    const enters = sideB === 'left' ? a.x <= s2.x : a.x >= s2.x;
    middle =
      leaves && enters ? [{ x: a.x, y: b.y }] : [s1, { x: s2.x, y: s1.y }, s2];
  }
  return simplify([a, ...middle, b]);
}

/**
 * Path through the points with straight segments. A radius rounds each bend
 * and shrinks where the neighbouring segments are too short for it.
 */
export function getDiagramPolylinePath(
  points: readonly DiagramPoint[],
  radius = 0,
): string {
  if (points.length === 0) return '';
  let path = `M${pair(points[0]!)}`;
  for (let index = 1; index < points.length; index += 1) {
    const point = points[index]!;
    const next = points[index + 1];
    const previous = points[index - 1]!;
    const before = distance(previous, point);
    const after = next ? distance(point, next) : 0;
    const fit = Math.min(radius, before / 2, after / 2);
    if (!next || !(fit > 0.01)) {
      path += `L${pair(point)}`;
      continue;
    }
    const start = add(
      point,
      { x: previous.x - point.x, y: previous.y - point.y },
      fit / before,
    );
    const end = add(
      point,
      { x: next.x - point.x, y: next.y - point.y },
      fit / after,
    );
    path += `L${pair(start)}Q${pair(point)} ${pair(end)}`;
  }
  return path;
}

function pull(
  end: DiagramPoint,
  towards: DiagramPoint,
  inset: number,
): DiagramPoint {
  const length = distance(end, towards);
  if (!(inset > 0) || length < 1e-6) return end;
  return add(
    end,
    { x: towards.x - end.x, y: towards.y - end.y },
    Math.min(inset, Math.max(0, length - 1)) / length,
  );
}

/**
 * Computes the drawn route of a connector between two nodes: where it leaves
 * and enters their outlines or ports, its bends or control points and its
 * path data.
 */
export function routeDiagramConnector(
  connector: DiagramConnector,
  source: DiagramNode,
  target: DiagramNode,
  options: DiagramRouteOptions = {},
): DiagramRoute {
  const registry = options.registry ?? diagramShapes;
  const sourceInset = options.sourceInset ?? 0;
  const targetInset = options.targetInset ?? 0;
  const sourcePort = portAttachment(source, connector.source);
  const targetPort = portAttachment(target, connector.target);
  const waypoints = connector.points ?? [];
  const index = options.parallelIndex ?? 0;
  const count = options.parallelCount ?? 1;
  const finish = (
    type: DiagramRouteType,
    points: DiagramPoint[],
    draw: (start: DiagramPoint, end: DiagramPoint) => string,
  ): DiagramRoute => {
    const first = points[0]!;
    const last = points.at(-1)!;
    const second = points[1] ?? last;
    const beforeLast = points.at(-2) ?? first;
    return {
      type,
      points,
      path: draw(
        pull(first, second, sourceInset),
        pull(last, beforeLast, targetInset),
      ),
      source: { ...first, angle: angle(second, first) },
      target: { ...last, angle: angle(beforeLast, last) },
    };
  };

  if (source.id === target.id && waypoints.length === 0) {
    const side = connector.loopSide ?? 'top';
    const normal = NORMALS[side];
    const tangent = { x: -normal.y, y: normal.x };
    const size = (options.selfLoopSize ?? 36) * (1 + index * 0.5);
    const middle = centre(source);
    const far = add(middle, normal, 10_000);
    const a =
      sourcePort?.point ??
      intersectDiagramShapeOutline(source, add(far, tangent, -2500), registry);
    const b =
      targetPort?.point ??
      intersectDiagramShapeOutline(source, add(far, tangent, 2500), registry);
    const c1 = add(add(a, normal, size * 1.3), tangent, -size * 0.6);
    const c2 = add(add(b, normal, size * 1.3), tangent, size * 0.6);
    return finish(
      'loop',
      [a, c1, c2, b],
      (start, end) => `M${pair(start)}C${pair(c1)} ${pair(c2)} ${pair(end)}`,
    );
  }

  const type =
    connector.type === 'orthogonal' || connector.type === 'bezier'
      ? connector.type
      : waypoints.length > 0
        ? 'polyline'
        : 'straight';

  if (type === 'polyline') {
    const a =
      sourcePort?.point ??
      intersectDiagramShapeOutline(source, waypoints[0]!, registry);
    const b =
      targetPort?.point ??
      intersectDiagramShapeOutline(target, waypoints.at(-1)!, registry);
    const points = [a, ...waypoints.map((point) => ({ ...point })), b];
    return finish('polyline', points, (start, end) =>
      getDiagramPolylinePath(
        [start, ...points.slice(1, -1), end],
        connector.cornerRadius,
      ),
    );
  }

  if (type === 'straight') {
    const from = sourcePort?.point ?? centre(source);
    const to = targetPort?.point ?? centre(target);
    const offset = index - (count - 1) / 2;
    if (count > 1 && Math.abs(offset) > 1e-6) {
      // Parallel connectors fan out on both sides of the straight line.
      const forward = source.id <= target.id;
      const [p, q] = forward ? [from, to] : [to, from];
      const length = distance(p, q) || 1;
      const perpendicular = {
        x: -(q.y - p.y) / length,
        y: (q.x - p.x) / length,
      };
      const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
      const wanted = offset * (options.parallelSpacing ?? 24);
      const aim = add(middle, perpendicular, wanted * 2);
      const a =
        sourcePort?.point ??
        intersectDiagramShapeOutline(source, aim, registry);
      const b =
        targetPort?.point ??
        intersectDiagramShapeOutline(target, aim, registry);
      // Place the control point so the middle of the curve is exactly
      // `wanted` away from the straight line between the centres.
      const along = (point: DiagramPoint) =>
        (point.x - middle.x) * perpendicular.x +
        (point.y - middle.y) * perpendicular.y;
      const control = add(
        { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
        perpendicular,
        (4 * wanted - along(a) - along(b)) / 2 - (along(a) + along(b)) / 2,
      );
      return finish(
        'arc',
        [a, control, b],
        (start, end) => `M${pair(start)}Q${pair(control)} ${pair(end)}`,
      );
    }
    const a =
      sourcePort?.point ?? intersectDiagramShapeOutline(source, to, registry);
    const b =
      targetPort?.point ?? intersectDiagramShapeOutline(target, from, registry);
    return finish(
      'straight',
      [a, b],
      (start, end) => `M${pair(start)}L${pair(end)}`,
    );
  }

  const from =
    sourcePort ??
    sideAttachment(
      source,
      getDiagramSideToward(source, targetPort?.point ?? centre(target)),
      registry,
    );
  const to =
    targetPort ??
    sideAttachment(
      target,
      getDiagramSideToward(target, sourcePort?.point ?? centre(source)),
      registry,
    );

  if (type === 'orthogonal') {
    const points = routeDiagramOrthogonal(
      from.point,
      from.side,
      to.point,
      to.side,
      options.minStubLength ?? 16,
    );
    return finish('orthogonal', points, (start, end) =>
      getDiagramPolylinePath(
        [start, ...points.slice(1, -1), end],
        connector.cornerRadius,
      ),
    );
  }

  const curvature =
    typeof connector.curvature === 'number' &&
    Number.isFinite(connector.curvature)
      ? Math.max(0, Math.min(1, connector.curvature))
      : 0.5;
  const reach = Math.max(1, distance(from.point, to.point) * curvature);
  const c1 = add(from.point, NORMALS[from.side], reach);
  const c2 = add(to.point, NORMALS[to.side], reach);
  return finish(
    'bezier',
    [from.point, c1, c2, to.point],
    (start, end) => `M${pair(start)}C${pair(c1)} ${pair(c2)} ${pair(end)}`,
  );
}

/** Point and direction at a fraction of a route's length. */
export function getDiagramPointAlongRoute(
  route: Pick<DiagramRoute, 'path'>,
  fraction: number,
): DiagramPoint & { angle: number } {
  const line = flattenDiagramPath(route.path, 16)[0] ?? [];
  if (line.length === 0) return { x: 0, y: 0, angle: 0 };
  if (line.length === 1) return { ...line[0]!, angle: 0 };
  const lengths = line
    .slice(1)
    .map((point, index) => distance(line[index]!, point));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  let remaining =
    Math.max(0, Math.min(1, Number.isFinite(fraction) ? fraction : 0.5)) *
    total;
  for (let index = 0; index < lengths.length; index += 1) {
    const length = lengths[index]!;
    if (remaining <= length || index === lengths.length - 1) {
      const a = line[index]!;
      const b = line[index + 1]!;
      const t = length > 0 ? Math.min(1, remaining / length) : 0;
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        angle: angle(a, b),
      };
    }
    remaining -= length;
  }
  return { ...line.at(-1)!, angle: 0 };
}

/**
 * Position of each connector among those joining the same two nodes, so
 * parallel connectors and repeated self-loops can be spread apart.
 */
export function groupDiagramParallelConnectors(
  connectors: readonly DiagramConnector[],
): Map<string, { index: number; count: number }> {
  const groups = new Map<string, string[]>();
  for (const connector of connectors) {
    const key = [connector.source.nodeId, connector.target.nodeId]
      .sort()
      .join('\u0000');
    groups.set(key, [...(groups.get(key) ?? []), connector.id]);
  }
  const result = new Map<string, { index: number; count: number }>();
  for (const ids of groups.values())
    ids.forEach((id, index) => result.set(id, { index, count: ids.length }));
  return result;
}

export const DIAGRAM_DECORATOR_SHAPES: readonly DiagramDecoratorShape[] = [
  'none',
  'arrow',
  'open-arrow',
  'triangle',
  'diamond',
  'open-diamond',
  'circle',
  'bar',
  'crows-foot',
  'er-one',
  'er-zero-one',
  'er-zero-many',
  'er-one-many',
];

export interface DiagramDecoratorGeometry {
  shape: DiagramDecoratorShape;
  size: number;
  /** Path whose tip is at the origin and whose body lies along the negative x axis. */
  path: string;
  /** `stroke` fills with the line colour, `surface` with the background. */
  fill: 'stroke' | 'surface' | 'none';
  /** Length of line hidden behind the decorator. */
  inset: number;
  /** Colours set on the decorator itself. */
  fillColor?: string;
  strokeColor?: string;
}

/**
 * Geometry of an end decorator. With `scaleWithStroke` the size grows with
 * strokes wider than 2 units.
 */
export function getDiagramDecorator(
  value: DiagramDecorator | DiagramDecoratorShape | null | undefined,
  strokeWidth = 2,
  scaleWithStroke = true,
): DiagramDecoratorGeometry | undefined {
  const decorator = typeof value === 'string' ? { shape: value } : value;
  if (!decorator || !DIAGRAM_DECORATOR_SHAPES.includes(decorator.shape))
    return undefined;
  if (decorator.shape === 'none') return undefined;
  const base =
    typeof decorator.size === 'number' && decorator.size > 0
      ? Math.min(decorator.size, 200)
      : 10;
  const s = n(base * (scaleWithStroke ? Math.max(1, strokeWidth / 2) : 1));
  const h = n(s * 0.4);
  const shapes: Record<
    Exclude<DiagramDecoratorShape, 'none'>,
    [string, DiagramDecoratorGeometry['fill'], number]
  > = {
    arrow: [`M0 0L${-s} ${-h}L${-s} ${h}Z`, 'stroke', s * 0.9],
    'open-arrow': [`M${-s} ${-h}L0 0L${-s} ${h}`, 'none', 0],
    triangle: [`M0 0L${-s} ${-h}L${-s} ${h}Z`, 'surface', s],
    diamond: [`M0 0L${-s / 2} ${-h}L${-s} 0L${-s / 2} ${h}Z`, 'stroke', s],
    'open-diamond': [
      `M0 0L${-s / 2} ${-h}L${-s} 0L${-s / 2} ${h}Z`,
      'surface',
      s,
    ],
    circle: [
      `M0 0A${h} ${h} 0 1 1 ${-h * 2} 0A${h} ${h} 0 1 1 0 0Z`,
      'surface',
      h * 2,
    ],
    bar: [`M${-h} ${-s / 2}L${-h} ${s / 2}`, 'none', 0],
    'crows-foot': [
      `M${-s} 0L0 ${-s / 2}M${-s} 0L0 0M${-s} 0L0 ${s / 2}`,
      'none',
      0,
    ],
    'er-one': [
      `M${-s * 0.6} ${-s * 0.5}L${-s * 0.6} ${s * 0.5}M${-s * 0.95} ${-s * 0.5}L${-s * 0.95} ${s * 0.5}`,
      'none',
      0,
    ],
    'er-zero-one': [
      `M${-s * 0.55} ${-s * 0.5}L${-s * 0.55} ${s * 0.5}M${-s * 0.9} 0A${s * 0.35} ${s * 0.35} 0 1 1 ${-s * 1.6} 0A${s * 0.35} ${s * 0.35} 0 1 1 ${-s * 0.9} 0Z`,
      'surface',
      0,
    ],
    'er-zero-many': [
      `M${-s} 0L0 ${-s / 2}M${-s} 0L0 0M${-s} 0L0 ${s / 2}M${-s} 0A${s * 0.35} ${s * 0.35} 0 1 1 ${-s * 1.7} 0A${s * 0.35} ${s * 0.35} 0 1 1 ${-s} 0Z`,
      'surface',
      0,
    ],
    'er-one-many': [
      `M${-s} 0L0 ${-s / 2}M${-s} 0L0 0M${-s} 0L0 ${s / 2}M${-s * 1.35} ${-s * 0.5}L${-s * 1.35} ${s * 0.5}`,
      'none',
      0,
    ],
  };
  const [path, fill, inset] = shapes[decorator.shape];
  return {
    shape: decorator.shape,
    size: s,
    path,
    fill,
    inset: n(inset),
    fillColor: decorator.fill,
    strokeColor: decorator.stroke,
  };
}

/** Named dash patterns for a stroke of 2 units. */
export const DIAGRAM_DASH_PRESETS: Readonly<Record<string, readonly number[]>> =
  {
    solid: [],
    dashed: [6, 4],
    dotted: [1, 4],
    'dash-dot': [8, 4, 1, 4],
  };

/**
 * `stroke-dasharray` value for a preset name or a list of lengths. With
 * `scaleWithStroke` the lengths grow with the stroke width.
 */
export function resolveDiagramDash(
  dash: unknown,
  strokeWidth = 2,
  scaleWithStroke = true,
): string | undefined {
  const preset =
    typeof dash === 'string'
      ? DIAGRAM_DASH_PRESETS[dash.trim().toLowerCase()]
      : undefined;
  const lengths = normalizeDiagramDashArray(preset ? [...preset] : dash);
  if (!lengths) return undefined;
  const factor = scaleWithStroke ? Math.max(0.5, strokeWidth / 2) : 1;
  return lengths
    .split(' ')
    .map((length) => n(Number(length) * factor))
    .join(' ');
}
