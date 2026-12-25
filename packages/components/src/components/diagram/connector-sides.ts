import type { DiagramSide } from '@warlockcode/warui-core/diagram/edges';
import type { DiagramConnector, DiagramEndpoint, DiagramNode } from '@warlockcode/warui-core/diagram/model';

/** Id of the virtual port that stands for a chosen attach side. */
const SIDE_PORT = 'war-attach-side';

type Sides = [DiagramSide, DiagramSide];

/** Picks the sides that face each other from the relative position of two nodes. */
export function resolveAutoSides(source: DiagramNode, target: DiagramNode, connector?: DiagramConnector): Sides {
  if (source.id === target.id) {
    const from = connector && getPortOffset(source, connector.source);
    const to = connector && getPortOffset(source, connector.target);
    // Two different rows loop out of one side; otherwise take a corner.
    return from !== undefined && to !== undefined && from !== to ? ['right', 'right'] : ['right', 'top'];
  }
  if (target.x >= source.x + source.width) return ['right', 'left'];
  if (source.x >= target.x + target.width) return ['left', 'right'];
  if (target.y >= source.y + source.height) return ['bottom', 'top'];
  if (source.y >= target.y + target.height) return ['top', 'bottom'];
  return ['right', 'right'];
}

/** The height of the endpoint's port, if it has one. */
function getPortOffset(node: DiagramNode, endpoint: DiagramEndpoint): number | undefined {
  return node.ports?.find((port) => port.id === endpoint.portId)?.y;
}

/** Puts a virtual port on the wanted side; left and right keep the height of the own port. */
function createSidePort(node: DiagramNode, endpoint: DiagramEndpoint, side: DiagramSide): [DiagramNode, DiagramEndpoint] {
  const sideways = side === 'left' || side === 'right';
  const along = Number.isFinite(endpoint.offset) ? Math.min(1, Math.max(0, endpoint.offset!)) : undefined;
  const x = sideways ? (side === 'left' ? 0 : node.width) : node.width * (along ?? 0.5);
  const middle = getPortOffset(node, endpoint) ?? node.height / 2;
  const y = sideways ? (along === undefined ? middle : node.height * along) : side === 'top' ? 0 : node.height;
  // Both ends of a loop may use one side, at two places.
  const id = `${SIDE_PORT}-${side}${along === undefined ? '' : `-${along}`}`;
  return [
    { ...node, ports: [...(node.ports ?? []), { id, x, y }] },
    { ...endpoint, portId: id },
  ];
}

/**
 * Rewrites a connector and its two nodes so the router leaves and enters by
 * the sides the endpoints ask for. Ends without a `side` are left as they are.
 */
export function applyAttachSides(connector: DiagramConnector, source: DiagramNode, target: DiagramNode) {
  const wanted = [connector.source.side, connector.target.side];
  if (!wanted[0] && !wanted[1]) return { connector, source, target };
  const auto = resolveAutoSides(source, target, connector);
  const next = { ...connector };
  const nodes: [DiagramNode, DiagramNode] = [source, target];
  (['source', 'target'] as const).forEach((end, index) => {
    const side = wanted[index];
    if (!side) return;
    const resolved = side === 'auto' ? auto[index]! : side;
    const [node, endpoint] = createSidePort(nodes[index]!, next[end], resolved);
    nodes[index] = node;
    next[end] = endpoint;
    if (source.id === target.id && end === 'source') next.loopSide ??= resolved;
  });
  // A self-reference is one node: both virtual ports must be on it.
  if (source.id === target.id) {
    const ports = [...new Map([...(nodes[0].ports ?? []), ...(nodes[1].ports ?? [])].map((p) => [p.id, p])).values()];
    nodes[0] = nodes[1] = { ...source, ports };
  }
  return { connector: next, source: nodes[0], target: nodes[1] };
}
