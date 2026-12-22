import type { DiagramRoute } from '@warlockcode/warui-core/diagram/edges';
import { getDiagramDecorator,getDiagramPointAlongRoute,groupDiagramParallelConnectors,routeDiagramConnector } from '@warlockcode/warui-core/diagram/edges';
import type { DiagramConnector,DiagramNode } from '@warlockcode/warui-core/diagram/model';
import type { DiagramHost } from './diagram-host.js';
import type { SelectionSource } from './diagram-types.js';
import type { WarDiagram } from './war-diagram.js';

/** Executes removeConnector for WarDiagram. */
export function removeConnector(host: DiagramHost, id: string): boolean {
  if (!host.model.removeConnector(id)) return false;
  if (host.selectedConnectorIds.includes(id))
    host.selectedConnectorIds = host.selectedConnectorIds.filter(
      (item) => item !== id,
    );
  host.requestUpdate();
  host.emit('connector-remove', { id });
  return true;
}

/** Executes getConnectorRoute for WarDiagram. */
export function getConnectorRoute(host: DiagramHost, id: string): DiagramRoute | undefined {
  const connectors = host.model.connectors;
  const connector = connectors.find((item) => item.id === id);
  if (!connector) return undefined;
  const nodes = new Map(host.model.nodes.map((node) => [node.id, node]));
  return computeConnectorLayout(host, 
    connector,
    nodes,
    groupDiagramParallelConnectors(connectors),
  )?.route;
}

/** Executes selectConnector for WarDiagram. */
export function selectConnector(host: DiagramHost, id: string, options: { add?: boolean; source?: SelectionSource } = {},): void {
  if (!host.getConnector(id)) return;
  const source = options.source ?? 'api';
  if (options.add) {
    host.commitSelection(
      host.selectedIds,
      host.selectedConnectorIds.includes(id)
        ? host.selectedConnectorIds.filter((item) => item !== id)
        : [...host.selectedConnectorIds, id],
      source,
    );
  } else host.commitSelection([], [id], source);
}

/** Executes clearSelection for WarDiagram. */
export function clearSelection(host: DiagramHost, source: SelectionSource = 'api'): void {
  host.commitSelection([], [], source);
}

/** Executes getSelection for WarDiagram. */
export function getSelection(host: DiagramHost): string[] {
  return [...host.selectedIds, ...host.selectedConnectorIds];
}

/** Executes select for WarDiagram. */
export function select(host: DiagramHost, ids: readonly string[], source: SelectionSource = 'api'): void {
  const nodes = ids.filter((id) => host.model.getNode(id));
  const connectors = ids.filter((id) => host.getConnector(id));
  host.commitSelection(nodes, connectors, source);
}

/** Executes deselect for WarDiagram. */
export function deselect(host: DiagramHost, ids: readonly string[], source: SelectionSource = 'api'): void {
  const drop = new Set(ids);
  host.commitSelection(
    host.selectedIds.filter((id) => !drop.has(id)),
    host.selectedConnectorIds.filter((id) => !drop.has(id)),
    source,
  );
}

/** Executes commitSelection for WarDiagram. */
export function applySelectionChange(host: DiagramHost, nodeIds: readonly string[], connectorIds: readonly string[], source: SelectionSource,): boolean {
  const before = new Set(host.getSelection());
  const nodes = [...new Set(nodeIds)];
  const connectors = [...new Set(connectorIds)];
  const after = new Set([...nodes, ...connectors]);
  const added = [...after].filter((id) => !before.has(id));
  const removed = [...before].filter((id) => !after.has(id));
  if (!added.length && !removed.length) return false;
  host.selectedIds = nodes;
  host.selectedConnectorIds = connectors;
  host.selectionAnnouncement = after.size
    ? host.extras.t('selection.selected', { count: after.size })
    : host.extras.t('selection.cleared');
  host.emit('selection-change', {
    ids: nodes,
    connectorIds: connectors,
    added,
    removed,
    current: [...after],
    source,
  });
  const last = host.selectedIds.at(-1);
  if (last)
    host.emit('node-select', {
      id: last,
      ids: host.selectedIds,
      node: host.model.getNode(last),
    });
  return true;
}

/** Executes userMaySelect for WarDiagram. */
export function userMaySelect(host: DiagramHost, id?: string): boolean {
  if (host.selectionMode === 'none') return false;
  if (!id) return true;
  const node = host.model.getNode(id);
  if (host.selectableTypes && node && !host.selectableTypes.includes(node.type)) return false;
  return node?.data?.selectable !== false && host.can(id, 'select');
}

/** Computes the merged settings, decorators and route of one connector. */
export function computeConnectorLayout(host: DiagramHost, connector: DiagramConnector, nodes: Map<string, DiagramNode>, parallel: Map<string, { index: number; count: number }>,) {
  const source = nodes.get(connector.source.nodeId);
  const target = nodes.get(connector.target.nodeId);
  if (!source || !target) return undefined;
  const merged: DiagramConnector = {
    ...host.connectorDefaults,
    ...connector,
    style: { ...host.connectorDefaults.style, ...connector.style },
  };
  const width =
    typeof merged.style?.strokeWidth === 'number' &&
    Number.isFinite(merged.style.strokeWidth)
      ? Math.max(0, Math.min(200, merged.style.strokeWidth))
      : 2;
  const sourceDecorator = getDiagramDecorator(
    merged.sourceDecorator,
    width,
    host.decoratorScaleWithStroke,
  );
  const targetDecorator = getDiagramDecorator(
    merged.targetDecorator,
    width,
    host.decoratorScaleWithStroke,
  );
  const position = parallel.get(connector.id);
  const routing = host.feature<typeof import('./features/connector-routing.js')>('connectorRouting');
  const route = (routing?.computeRoute ?? routeDiagramConnector)(merged, source, target, {
    registry: (host.constructor as unknown as typeof WarDiagram).shapes,
    parallelIndex: position?.index,
    parallelCount: position?.count,
    parallelSpacing: host.parallelSpacing,
    sourceInset: sourceDecorator?.inset,
    targetInset: targetDecorator?.inset,
  }, host, { routeDiagramConnector, getDiagramPointAlongRoute });
  return {
    merged,
    width,
    route,
    sourceDecorator,
    targetDecorator,
    source,
    target,
  };
}

/** Former name, kept for deep imports. */
export { computeConnectorLayout as layoutConnector };
