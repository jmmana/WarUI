import type { DiagramConnector, DiagramNode, DiagramPort } from './model.js';

const SIDES = ['top', 'right', 'bottom', 'left'] as const;

/** Ports with group defaults applied and side/offset placement turned into `x`/`y`. */
export function resolveNodePorts(node: DiagramNode): DiagramPort[] {
  const ports = (node.ports ?? []).map((p) => ({ ...(p.group ? node.portGroups?.[p.group] : undefined), ...p }) as DiagramPort);
  for (const side of SIDES) {
    const onSide = ports.filter((p) => p.side === side);
    const free = onSide.filter((p) => p.offset === undefined);
    for (const p of onSide) {
      const t = p.offset ?? (free.indexOf(p) + 1) / (free.length + 1);
      if (side === 'top' || side === 'bottom') {
        p.x = t * node.width;
        p.y = side === 'top' ? 0 : node.height;
      } else {
        p.x = side === 'left' ? 0 : node.width;
        p.y = t * node.height;
      }
    }
  }
  return ports;
}

export function resolveNodePort(node: DiagramNode, portId: string): DiagramPort | undefined {
  return resolveNodePorts(node).find((p) => p.id === portId);
}

/** Absolute model position of a port. */
export function portPosition(node: DiagramNode, port: DiagramPort): { x: number; y: number } {
  return { x: node.x + port.x, y: node.y + port.y };
}

export function portConnectionCount(connectors: readonly DiagramConnector[], nodeId: string, portId: string): number {
  return connectors.filter((c) => (c.source.nodeId === nodeId && c.source.portId === portId) || (c.target.nodeId === nodeId && c.target.portId === portId)).length;
}

export interface PortRef { node: DiagramNode; port: DiagramPort }

/** Why `from` -> `to` is not allowed, or undefined when it is. */
export function validatePortConnection(
  from: PortRef,
  to: PortRef,
  connectors: readonly DiagramConnector[],
  custom?: (from: PortRef, to: PortRef) => string | undefined,
): string | undefined {
  if (from.node.id === to.node.id && from.port.id === to.port.id) return 'A port cannot connect to itself.';
  if (from.port.direction === 'input') return 'The source port only accepts incoming connections.';
  if (to.port.direction === 'output') return 'The target port only provides outgoing connections.';
  if (to.port.accepts?.length && !to.port.accepts.includes(from.port.portType ?? '')) return `The target port does not accept ${from.port.portType ?? 'untyped'} connections.`;
  for (const r of [from, to]) {
    if (r.port.maxConnections !== undefined && portConnectionCount(connectors, r.node.id, r.port.id) >= r.port.maxConnections)
      return `Port ${r.port.label ?? r.port.id} allows at most ${r.port.maxConnections} connection(s).`;
  }
  return custom?.(from, to);
}

/** Nearest port within `radius` of a model point (magnetic snapping). */
export function nearestPort(point: { x: number; y: number }, nodes: readonly DiagramNode[], radius: number, accept?: (ref: PortRef) => boolean): PortRef | undefined {
  let best: PortRef | undefined;
  let bestDistance = radius;
  for (const node of nodes)
    for (const port of resolveNodePorts(node)) {
      const at = portPosition(node, port);
      const d = Math.hypot(at.x - point.x, at.y - point.y);
      if (d <= bestDistance && (!accept || accept({ node, port }))) { best = { node, port }; bestDistance = d; }
    }
  return best;
}

/** Accessible name of a port, with its connection count. */
export function portAccessibleName(node: DiagramNode, port: DiagramPort, connectors: readonly DiagramConnector[]): string {
  const n = portConnectionCount(connectors, node.id, port.id);
  const dir = port.direction === 'input' ? 'input' : port.direction === 'output' ? 'output' : 'port';
  return `${port.label ?? port.id}, ${dir}, ${n} connection${n === 1 ? '' : 's'}`;
}

/** Spreads the connectors of one port sideways so they do not overlap. Offsets in model units. */
export function fanOffsets(count: number, spacing = 8): number[] {
  return Array.from({ length: count }, (_, i) => (i - (count - 1) / 2) * spacing);
}
