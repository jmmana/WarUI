import type { DiagramConnector, DiagramEndpoint, DiagramPoint, DiagramRect } from './model.js';

export interface DiagramConnectionRules {
  /** Allowed `sourcePort->targetPort` pairs. Absent means any. */
  allowedPortPairs?: readonly string[];
  maxConnectionsPerPort?: number;
  allowDuplicates?: boolean;
  allowCycles?: boolean;
  allowSelfReference?: boolean;
  validate?: (source: DiagramEndpoint, target: DiagramEndpoint) => boolean | string;
}
export interface DiagramConnectionVerdict {
  ok: boolean;
  reason?: 'self' | 'pair' | 'max' | 'duplicate' | 'cycle' | 'custom';
  message?: string;
}

const key = (e: DiagramEndpoint) => `${e.nodeId}:${e.portId ?? ''}`;

function reaches(connectors: readonly DiagramConnector[], from: string, to: string): boolean {
  const seen = new Set<string>();
  const stack = [from];
  while (stack.length) {
    const id = stack.pop()!;
    if (id === to) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    for (const c of connectors) if (c.source.nodeId === id) stack.push(c.target.nodeId);
  }
  return false;
}

/** Decides whether `source -> target` may be added to `connectors`. `ignoreId` skips a connector being reconnected. */
export function diagramValidateConnection(
  connectors: readonly DiagramConnector[],
  source: DiagramEndpoint,
  target: DiagramEndpoint,
  rules: DiagramConnectionRules = {},
  ignoreId?: string,
): DiagramConnectionVerdict {
  const others = connectors.filter((c) => c.id !== ignoreId);
  if (source.nodeId === target.nodeId && rules.allowSelfReference === false) return { ok: false, reason: 'self' };
  if (rules.allowedPortPairs && !rules.allowedPortPairs.includes(`${source.portId ?? ''}->${target.portId ?? ''}`)) {
    return { ok: false, reason: 'pair' };
  }
  if (rules.maxConnectionsPerPort !== undefined) {
    for (const e of [source, target]) {
      if (!e.portId) continue;
      const n = others.filter((c) => key(c.source) === key(e) || key(c.target) === key(e)).length;
      if (n >= rules.maxConnectionsPerPort) return { ok: false, reason: 'max' };
    }
  }
  if (rules.allowDuplicates === false && others.some((c) => key(c.source) === key(source) && key(c.target) === key(target))) {
    return { ok: false, reason: 'duplicate' };
  }
  if (rules.allowCycles === false && reaches(others, target.nodeId, source.nodeId)) return { ok: false, reason: 'cycle' };
  if (rules.validate) {
    const r = rules.validate(source, target);
    if (r !== true) return { ok: false, reason: 'custom', message: typeof r === 'string' ? r : undefined };
  }
  return { ok: true };
}

export interface DiagramPortTarget {
  nodeId: string;
  portId: string;
  x: number;
  y: number;
}
/** Nearest port to `point` within `radius`, skipping ports the `accept` predicate refuses. */
export function diagramSnapToPort(
  ports: readonly DiagramPortTarget[],
  point: DiagramPoint,
  radius: number,
  accept: (p: DiagramPortTarget) => boolean = () => true,
): DiagramPortTarget | null {
  let best: DiagramPortTarget | null = null;
  let bestD = radius;
  for (const p of ports) {
    if (!accept(p)) continue;
    const d = Math.hypot(p.x - point.x, p.y - point.y);
    if (d <= bestD) {
      best = p;
      bestD = d;
    }
  }
  return best;
}

/** Retargets one end of a connector; the caller validates first. */
export function diagramReconnect(connector: DiagramConnector, end: 'source' | 'target', to: DiagramEndpoint): DiagramConnector {
  return { ...connector, [end]: { ...to } };
}

/** Moves the segment `index` (between points[index] and points[index+1]) of an orthogonal path perpendicular to itself. */
export function diagramMoveOrthogonalSegment(points: readonly DiagramPoint[], index: number, delta: number): DiagramPoint[] {
  const out = points.map((p) => ({ ...p }));
  const a = out[index];
  const b = out[index + 1];
  if (!a || !b) return out;
  if (a.y === b.y) {
    a.y += delta;
    b.y += delta;
  } else if (a.x === b.x) {
    a.x += delta;
    b.x += delta;
  }
  return out;
}

/** Control point handles of a cubic edge with the guide line each one belongs to. */
export function diagramBezierHandles(
  start: DiagramPoint,
  end: DiagramPoint,
  control: readonly [DiagramPoint, DiagramPoint],
): { handle: DiagramPoint; from: DiagramPoint }[] {
  return [
    { handle: control[0], from: start },
    { handle: control[1], from: end },
  ];
}
export function diagramBezierPath(start: DiagramPoint, c: readonly [DiagramPoint, DiagramPoint], end: DiagramPoint): string {
  return `M ${start.x} ${start.y} C ${c[0].x} ${c[0].y} ${c[1].x} ${c[1].y} ${end.x} ${end.y}`;
}

/** Inserts a waypoint on the segment nearest `at` (index into the full route start..end). */
export function diagramAddWaypoint(route: readonly DiagramPoint[], at: DiagramPoint): { points: DiagramPoint[]; index: number } {
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < route.length - 1; i++) {
    const d = distanceToSegment(at, route[i]!, route[i + 1]!);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  const points = [...route.slice(1, -1)];
  points.splice(best, 0, { ...at });
  return { points, index: best };
}
export function diagramRemoveWaypoint(points: readonly DiagramPoint[], index: number): DiagramPoint[] {
  return points.filter((_, i) => i !== index);
}
function distanceToSegment(p: DiagramPoint, a: DiagramPoint, b: DiagramPoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = dx * dx + dy * dy;
  const t = len === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/**
 * Orthogonal route from `start` to `end` that avoids `obstacles` inflated by `margin`.
 * Grid search over the lines through every obstacle edge; fewer bends win ties.
 * Returns the straight L route when no path exists.
 */
export function diagramRouteAroundObstacles(
  start: DiagramPoint,
  end: DiagramPoint,
  obstacles: readonly DiagramRect[],
  margin = 8,
): DiagramPoint[] {
  const boxes = obstacles.map((o) => ({ x1: o.x - margin, y1: o.y - margin, x2: o.x + o.width + margin, y2: o.y + o.height + margin }));
  const inside = (x: number, y: number) => boxes.some((b) => x > b.x1 && x < b.x2 && y > b.y1 && y < b.y2);
  const xs = [...new Set([start.x, end.x, ...boxes.flatMap((b) => [b.x1, b.x2])])].sort((a, b) => a - b);
  const ys = [...new Set([start.y, end.y, ...boxes.flatMap((b) => [b.y1, b.y2])])].sort((a, b) => a - b);
  const blocked = (x1: number, y1: number, x2: number, y2: number) =>
    boxes.some((b) => {
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      return mx > b.x1 && mx < b.x2 && my > b.y1 && my < b.y2;
    });
  const id = (xi: number, yi: number) => xi * ys.length + yi;
  const sx = xs.indexOf(start.x);
  const sy = ys.indexOf(start.y);
  const ex = xs.indexOf(end.x);
  const ey = ys.indexOf(end.y);
  type State = { xi: number; yi: number; dir: number; cost: number };
  const best = new Map<string, number>();
  const prev = new Map<string, string>();
  const open: State[] = [{ xi: sx, yi: sy, dir: -1, cost: 0 }];
  const k = (s: { xi: number; yi: number; dir: number }) => `${id(s.xi, s.yi)}:${s.dir}`;
  best.set(k(open[0]!), 0);
  const moves = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
  let goal: string | null = null;
  while (open.length) {
    open.sort((a, b) => a.cost - b.cost);
    const cur = open.shift()!;
    if (cur.cost > (best.get(k(cur)) ?? Infinity)) continue;
    if (cur.xi === ex && cur.yi === ey) {
      goal = k(cur);
      break;
    }
    moves.forEach(([dx, dy], dir) => {
      const nx = cur.xi + dx;
      const ny = cur.yi + dy;
      if (nx < 0 || ny < 0 || nx >= xs.length || ny >= ys.length) return;
      if (inside(xs[nx]!, ys[ny]!) || blocked(xs[cur.xi]!, ys[cur.yi]!, xs[nx]!, ys[ny]!)) return;
      const len = Math.abs(xs[nx]! - xs[cur.xi]!) + Math.abs(ys[ny]! - ys[cur.yi]!);
      const bend = cur.dir !== -1 && cur.dir !== dir ? 1000 : 0;
      const next = { xi: nx, yi: ny, dir, cost: cur.cost + len + bend };
      if (next.cost < (best.get(k(next)) ?? Infinity)) {
        best.set(k(next), next.cost);
        prev.set(k(next), k(cur));
        open.push(next);
      }
    });
  }
  if (!goal) return [start, { x: end.x, y: start.y }, end];
  const cells: DiagramPoint[] = [];
  for (let s: string | undefined = goal; s; s = prev.get(s)) {
    const cell = Number(s.split(':')[0]);
    cells.push({ x: xs[Math.floor(cell / ys.length)]!, y: ys[cell % ys.length]! });
  }
  cells.reverse();
  return cells.filter((p, i) => {
    const a = cells[i - 1];
    const b = cells[i + 1];
    return !a || !b || !((a.x === p.x && p.x === b.x) || (a.y === p.y && p.y === b.y));
  });
}

export type DiagramReroutePolicy = 'auto' | 'preserve' | 'near-endpoint';
/** Route of an edge after one end moved by `delta`: manual waypoints survive per the policy. */
export function diagramRerouteOnMove(
  points: readonly DiagramPoint[],
  manual: boolean,
  policy: DiagramReroutePolicy,
  end: 'source' | 'target',
  delta: DiagramPoint,
): DiagramPoint[] {
  if (!manual || policy === 'auto') return [];
  if (policy === 'preserve' || points.length === 0) return points.map((p) => ({ ...p }));
  const out = points.map((p) => ({ ...p }));
  const p = end === 'source' ? out[0] : out[out.length - 1];
  if (p) {
    p.x += delta.x;
    p.y += delta.y;
  }
  return out;
}

export type DiagramJumpStyle = 'arc' | 'square' | 'gap';
/** Crossings of horizontal segments of `route` over vertical segments of `other`, as path with a jump at each. */
export function diagramLineJumps(
  route: readonly DiagramPoint[],
  other: readonly DiagramPoint[],
  style: DiagramJumpStyle = 'arc',
  radius = 5,
): { path: string; crossings: DiagramPoint[] } {
  const crossings: DiagramPoint[] = [];
  let path = `M ${route[0]!.x} ${route[0]!.y}`;
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1]!;
    const b = route[i]!;
    const hits: number[] = [];
    if (a.y === b.y) {
      for (let j = 1; j < other.length; j++) {
        const c = other[j - 1]!;
        const d = other[j]!;
        if (c.x !== d.x) continue;
        const lo = Math.min(a.x, b.x);
        const hi = Math.max(a.x, b.x);
        const [y1, y2] = c.y < d.y ? [c.y, d.y] : [d.y, c.y];
        if (c.x > lo + radius && c.x < hi - radius && a.y > y1 && a.y < y2) {
          hits.push(c.x);
          crossings.push({ x: c.x, y: a.y });
        }
      }
      const dir = b.x >= a.x ? 1 : -1;
      hits.sort((p, q) => dir * (p - q));
      for (const x of hits) {
        path += ` L ${x - dir * radius} ${a.y}`;
        if (style === 'arc') path += ` A ${radius} ${radius} 0 0 ${dir > 0 ? 0 : 1} ${x + dir * radius} ${a.y}`;
        else if (style === 'square') path += ` L ${x - dir * radius} ${a.y - radius} L ${x + dir * radius} ${a.y - radius} L ${x + dir * radius} ${a.y}`;
        else path += ` M ${x + dir * radius} ${a.y}`;
      }
    }
    path += ` L ${b.x} ${b.y}`;
  }
  return { path, crossings };
}

/** Marker positions along a polyline route, by fractions or a repeat interval, with direction in degrees. */
export function diagramMarkersAlong(
  route: readonly DiagramPoint[],
  spec: { at?: readonly number[]; every?: number },
): { x: number; y: number; angle: number }[] {
  const segs: { a: DiagramPoint; b: DiagramPoint; len: number }[] = [];
  let total = 0;
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1]!;
    const b = route[i]!;
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    segs.push({ a, b, len });
    total += len;
  }
  const distances = spec.every && spec.every > 0
    ? Array.from({ length: Math.floor(total / spec.every) }, (_, i) => (i + 1) * spec.every! - spec.every! / 2)
    : (spec.at ?? []).map((f) => Math.min(1, Math.max(0, f)) * total);
  return distances.map((d) => {
    let rest = d;
    for (const s of segs) {
      if (rest <= s.len || s === segs[segs.length - 1]) {
        const t = s.len === 0 ? 0 : Math.min(1, rest / s.len);
        return {
          x: s.a.x + (s.b.x - s.a.x) * t,
          y: s.a.y + (s.b.y - s.a.y) * t,
          angle: (Math.atan2(s.b.y - s.a.y, s.b.x - s.a.x) * 180) / Math.PI,
        };
      }
      rest -= s.len;
    }
    return { x: 0, y: 0, angle: 0 };
  });
}

/** Dash offset for a flowing edge at `time` ms; 0 when motion is reduced. */
export function diagramFlowDashOffset(time: number, speed: number, reducedMotion: boolean, reverse = false): number {
  if (reducedMotion) return 0;
  return (reverse ? 1 : -1) * ((time / 1000) * speed);
}

/** Groups connectors sharing a corridor: same source node and target node ignoring direction when `undirected`. */
export function diagramBundleConnectors(
  connectors: readonly DiagramConnector[],
  undirected = true,
): { key: string; ids: string[] }[] {
  const map = new Map<string, string[]>();
  for (const c of connectors) {
    const pair = [c.source.nodeId, c.target.nodeId];
    const k = (undirected ? pair.sort() : pair).join('|');
    map.set(k, [...(map.get(k) ?? []), c.id]);
  }
  return [...map].filter(([, ids]) => ids.length > 1).map(([k, ids]) => ({ key: k, ids }));
}
/** Offsets that fan the members of a bundle symmetrically across the corridor. */
export function diagramBundleOffsets(count: number, spacing: number, strength = 1): number[] {
  return Array.from({ length: count }, (_, i) => (i - (count - 1) / 2) * spacing * Math.max(0, Math.min(1, strength)));
}

export const DIAGRAM_ROUTES_VERSION = 1;
export interface DiagramRoutesDocument {
  version: number;
  connectors: DiagramConnector[];
}
/** Versioned JSON of full edge state. */
export function diagramSerializeRoutes(connectors: readonly DiagramConnector[]): string {
  return JSON.stringify({ version: DIAGRAM_ROUTES_VERSION, connectors });
}
export function diagramRestoreRoutes(json: string): DiagramConnector[] {
  const doc = JSON.parse(json) as DiagramRoutesDocument;
  if (doc.version !== DIAGRAM_ROUTES_VERSION) throw new Error(`Unsupported routes version ${String(doc.version)}`);
  return doc.connectors;
}
