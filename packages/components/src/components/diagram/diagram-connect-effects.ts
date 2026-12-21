import { erPortPoint } from '@warlockcode/warui-core/diagram/er';
import { isDiagramNodeLocked,sortDiagramNodesByLayer } from '@warlockcode/warui-core/diagram/layers';
import type { DiagramLayoutOptions } from '@warlockcode/warui-core/diagram/layout';
import type { DiagramConnector } from '@warlockcode/warui-core/diagram/model';
import type { DiagramHost } from './diagram-host.js';
import { commitSelection, userMaySelect } from './diagram-connector-selection.js';
import { applySrc } from './diagram-keyboard-zoom.js';
import { motionAllowed } from './diagram-table-editor.js';

/** Executes copySelection for WarDiagram. */
export function copySelection(host: DiagramHost): boolean {
  const ids = new Set(host.selectedIds);
  if (!ids.size) return false;
  host.clipboard = {
    nodes: host.model.nodes.filter((n) => ids.has(n.id)),
    connectors: host.model.connectors.filter(
      (c) => ids.has(c.source.nodeId) && ids.has(c.target.nodeId),
    ),
  };
  return true;
}

/** Executes paste for WarDiagram. */
export function getPaste(host: DiagramHost, offset = 32): string[] {
  const clip = host.clipboard;
  if (!clip) return [];
  host.setSnapshot();
  const map = new Map<string, string>();
  for (const node of clip.nodes) {
    let id: string;
    do id = `${node.id}_copy${(host.tableCounter += 1)}`;
    while (host.model.getNode(id));
    map.set(node.id, id);
    host.model.addNode({
      ...node,
      id,
      x: node.x + offset,
      y: node.y + offset,
      data: node.data && {
        ...node.data,
        label: `${typeof node.data.label === 'string' ? node.data.label : node.id}_copy`,
      },
    });
  }
  for (const c of clip.connectors) {
    host.model.addConnector({
      ...c,
      id: `rel-${(host.relationshipCounter += 1)}-${map.get(c.source.nodeId)}`,
      source: { ...c.source, nodeId: map.get(c.source.nodeId)! },
      target: { ...c.target, nodeId: map.get(c.target.nodeId)! },
    });
  }
  host.clipboard = {
    nodes: clip.nodes.map((n) => ({
      ...n,
      x: n.x + offset,
      y: n.y + offset,
    })),
    connectors: clip.connectors,
  };
  commitSelection(host, [...map.values()], [], 'api');
  host.requestUpdate();
  return host.selectedIds;
}

/** Executes getLayout for WarDiagram. */
export function getLayout(host: DiagramHost): DiagramLayoutOptions {
  return { ...host.layout };
}

/** Executes playConnectEffect for WarDiagram. */
export function getPlayConnectEffect(host: DiagramHost, connector: DiagramConnector): void {
  if (!motionAllowed(host)) return;
  const source = host.model.getNode(connector.source.nodeId);
  const target = host.model.getNode(connector.target.nodeId);
  if (!source || !target) return;
  clearTimeout(host.effectTimer);
  host.effect = {
    id: connector.id,
    a: erPortPoint(source, connector.source.portId),
    b: erPortPoint(target, connector.target.portId),
  };
  host.effectTimer = setTimeout(() => {
    host.effect = undefined;
  }, 1600);
}

/** Executes renderEffect for WarDiagram. */
export function renderEffect(host: DiagramHost) {
  return host.renderFeature('erEditor', 'effect');
}

/** Executes snap for WarDiagram. */
export function snap(host: DiagramHost, value: number): number {
  return host.snapToGrid > 0
    ? Math.round(value / host.snapToGrid) * host.snapToGrid
    : value;
}

/** Executes can for WarDiagram. */
export function can(host: DiagramHost, id: string, action: 'select' | 'move' | 'resize' | 'delete' | 'edit' | 'connect'): boolean {
  const node = host.model.getNode(id);
  if (!node) return false;
  if (host.editPolicy?.({ action, id }) === false) return false;
  const permissions = node.data?.permissions;
  if (typeof permissions === 'object' && permissions !== null && !Array.isArray(permissions) && permissions[action] === false)
    return false;
  if (action === 'select') return true;
  // Granular flags: data.lockFlags = { move: true } locks only that action (A11-F14).
  const flags = node.data?.lockFlags;
  if (typeof flags === 'object' && flags !== null && !Array.isArray(flags) && flags[action] === true) return false;
  if (isDiagramNodeLocked(node, host.layerList)) return false;
  // A locked container locks its children (A07-F18).
  const parent = typeof node.data?.parent === 'string' ? host.model.getNode(node.data.parent) : undefined;
  return !(parent && !host.can(parent.id, action));
}

/** Executes setNodeLockFlags for WarDiagram. */
export function setNodeLockFlags(host: DiagramHost, ids: readonly string[], flags: Partial<Record<'move' | 'resize' | 'delete' | 'edit' | 'connect', boolean>>): void {
  host.setSnapshot();
  for (const id of ids) {
    const n = host.model.getNode(id);
    if (n) host.model.updateNode(id, { data: { ...n.data, lockFlags: { ...(n.data?.lockFlags as object | undefined), ...flags } } });
  }
  host.requestUpdate();
}

/** Executes normalizeZOrder for WarDiagram. */
export function resolveZOrder(host: DiagramHost): boolean {
  const nodes = host.model.nodes;
  const sorted = sortDiagramNodesByLayer(nodes, host.layerList);
  if (sorted.every((n, i) => n.id === nodes[i]!.id)) return false;
  host.setSnapshot();
  const layers = host.layerList;
  const connectors = host.model.getSnapshot().connectors;
  applySrc(host, { nodes: sorted.map((n) => ({ ...n })), connectors });
  host.layerList = layers;
  return true;
}

/** Executes invertSelection for WarDiagram. */
export function getInvertSelection(host: DiagramHost): void {
  const chosen = new Set(host.selectedIds);
  commitSelection(host, 
    host.model.nodes.filter((n) => !chosen.has(n.id) && userMaySelect(host, n.id)).map((n) => n.id),
    [],
    'api',
  );
}

/** Executes nudge for WarDiagram. */
export function getNudge(host: DiagramHost, dx: number, dy: number, ids: readonly string[] = host.selectedIds): number {
  const movable = ids.filter((id) => host.can(id, 'move'));
  if (!movable.length || (!dx && !dy)) return 0;
  if (!host.emit('before-node-move', { ids: movable, dx, dy }, { cancelable: true })) return 0;
  host.setSnapshot();
  for (const id of movable) {
    const n = host.model.getNode(id)!;
    host.model.updateNode(id, { x: snap(host, n.x + dx), y: snap(host, n.y + dy) });
    host.emit('node-move', { id, node: host.model.getNode(id) });
  }
  host.requestUpdate();
  return movable.length;
}

/** Executes selectAll for WarDiagram. */
export function setAll(host: DiagramHost): void {
  commitSelection(host, 
    host.model.nodes.map((n) => n.id),
    [],
    'api',
  );
}
