import { rectAnchorToward } from './anchors.js';
import { diagramValidateConnection, type DiagramConnectionRules } from './edge-tools.js';
import type { DiagramConnector, DiagramEndpoint, DiagramNode, DiagramPoint, DiagramPort } from './model.js';
import { portPosition, resolveNodePorts } from './ports.js';

export type DiagramAttachmentMode = 'fixed' | 'floating';

/** Where an edge end touches `node`: the port position when fixed, else the boundary point facing `toward`. */
export function diagramAttachmentPoint(
  node: DiagramNode,
  mode: DiagramAttachmentMode,
  toward: DiagramPoint,
  port?: DiagramPort,
): DiagramPoint {
  if (mode === 'fixed' && port) return portPosition(node, port);
  return rectAnchorToward(node, toward);
}

const SIDES = ['top', 'right', 'bottom', 'left'] as const;

/** Builds a dynamic port on the boundary of `node` at the boundary point nearest `point` (model coordinates). */
export function diagramDynamicPort(node: DiagramNode, point: DiagramPoint, id: string): DiagramPort & { dynamic: true } {
  const lx = Math.min(Math.max(point.x - node.x, 0), node.width);
  const ly = Math.min(Math.max(point.y - node.y, 0), node.height);
  const dist = [ly, node.width - lx, node.height - ly, lx];
  const side = SIDES[dist.indexOf(Math.min(...dist))]!;
  const horizontal = side === 'top' || side === 'bottom';
  const offset = horizontal ? lx / (node.width || 1) : ly / (node.height || 1);
  return { id, x: 0, y: 0, side, offset: Math.round(offset * 1000) / 1000, dynamic: true };
}

/** Removes dynamic ports no connector uses any more. */
export function diagramPruneDynamicPorts(node: DiagramNode, connectors: readonly DiagramConnector[]): DiagramPort[] {
  const used = new Set<string>();
  for (const c of connectors) {
    if (c.source.nodeId === node.id && c.source.portId) used.add(c.source.portId);
    if (c.target.nodeId === node.id && c.target.portId) used.add(c.target.portId);
  }
  return (node.ports ?? []).filter((p) => !(p as { dynamic?: boolean }).dynamic || used.has(p.id));
}

export interface DiagramReconnectPlan {
  ok: boolean;
  reason?: string;
  connector?: DiagramConnector;
  detached?: boolean;
}

/** Validates dragging one end of connector `id` to `to`; `null` detaches the end to floating attachment. */
export function diagramPlanReconnect(
  connectors: readonly DiagramConnector[],
  id: string,
  end: 'source' | 'target',
  to: DiagramEndpoint | null,
  options: { rules?: DiagramConnectionRules; allowDetachToFloating?: boolean; reconnectable?: boolean } = {},
): DiagramReconnectPlan {
  const c = connectors.find((x) => x.id === id);
  if (!c) return { ok: false, reason: 'unknown' };
  if (options.reconnectable === false) return { ok: false, reason: 'locked' };
  if (to === null) {
    if (!options.allowDetachToFloating) return { ok: false, reason: 'detach' };
    const { portId: _drop, ...rest } = c[end];
    return { ok: true, detached: true, connector: { ...c, [end]: rest } };
  }
  const source = end === 'source' ? to : c.source;
  const target = end === 'target' ? to : c.target;
  const verdict = diagramValidateConnection(connectors, source, target, options.rules, id);
  if (!verdict.ok) return { ok: false, reason: verdict.reason };
  return { ok: true, connector: { ...c, [end]: { ...to } } };
}

export interface DiagramIndexedPort { nodeId: string; portId: string; x: number; y: number }

/** Grid index over port positions so hit-testing scales to very large diagrams. */
export class DiagramPortIndex {
  private readonly cells = new Map<string, DiagramIndexedPort[]>();
  constructor(nodes: readonly DiagramNode[], private readonly cell = 64) {
    for (const n of nodes) {
      for (const p of resolveNodePorts(n)) {
        const at = portPosition(n, p);
        const key = `${Math.floor(at.x / cell)},${Math.floor(at.y / cell)}`;
        const list = this.cells.get(key) ?? [];
        list.push({ nodeId: n.id, portId: p.id, ...at });
        this.cells.set(key, list);
      }
    }
  }

  get size(): number {
    let n = 0;
    for (const l of this.cells.values()) n += l.length;
    return n;
  }

  /** Nearest port within `radius`, or undefined. */
  nearest(point: DiagramPoint, radius: number): DiagramIndexedPort | undefined {
    const r = Math.ceil(radius / this.cell);
    const cx = Math.floor(point.x / this.cell), cy = Math.floor(point.y / this.cell);
    let best: DiagramIndexedPort | undefined;
    let bestD = radius;
    for (let x = cx - r; x <= cx + r; x++) {
      for (let y = cy - r; y <= cy + r; y++) {
        for (const p of this.cells.get(`${x},${y}`) ?? []) {
          const d = Math.hypot(p.x - point.x, p.y - point.y);
          if (d <= bestD) { best = p; bestD = d; }
        }
      }
    }
    return best;
  }
}

export type DiagramPortDetail = 'full' | 'simple' | 'hidden';

/** Level of detail for ports at a zoom level. */
export function diagramPortLOD(zoom: number, thresholds: { simple?: number; hidden?: number } = {}): DiagramPortDetail {
  const hidden = thresholds.hidden ?? 0.25, simple = thresholds.simple ?? 0.6;
  return zoom < hidden ? 'hidden' : zoom < simple ? 'simple' : 'full';
}
