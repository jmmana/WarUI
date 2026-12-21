import type { ErCardinality,ErColumn } from '@warlockcode/warui-core/diagram/er';
import { applyErRelationship,createErTableNode,erColumnsOf as erColumnsOfNode,refreshErTableNode,validateErRelationship } from '@warlockcode/warui-core/diagram/er';
import type { DiagramConnector,DiagramJsonValue,DiagramPoint } from '@warlockcode/warui-core/diagram/model';
import type { DiagramHost } from './diagram-host.js';
import { getPlayConnectEffect } from './diagram-connect-effects.js';
import { commitSelection } from './diagram-connector-selection.js';
import { snapshotWithLayers, applySrc } from './diagram-keyboard-zoom.js';

/** Executes undo for WarDiagram. */
export function getUndo(host: DiagramHost): boolean {
  const previous = host.history.pop();
  if (!previous) return false;
  host.future.push(snapshotWithLayers(host));
  applySrc(host, previous);
  host.emit('history-change', {
    canUndo: host.canUndo,
    canRedo: host.canRedo,
  });
  return true;
}

/** Executes redo for WarDiagram. */
export function getRedo(host: DiagramHost): boolean {
  const next = host.future.pop();
  if (!next) return false;
  host.history.push(snapshotWithLayers(host));
  applySrc(host, next);
  host.emit('history-change', {
    canUndo: host.canUndo,
    canRedo: host.canRedo,
  });
  return true;
}

/** Executes updateRelationship for WarDiagram. */
export function updateRelationship(host: DiagramHost, id: string, patch: { sourceCard?: ErCardinality; targetCard?: ErCardinality; label?: string; identifying?: boolean; },): boolean {
  const connector = host.model.connectors.find((c) => c.id === id);
  if (!connector) return false;
  host.setSnapshot();
  replaceConnector(host, applyErRelationship(connector, patch));
  host.emit('relationship-change', {
    id,
    connector: host.model.connectors.find((c) => c.id === id),
  });
  return true;
}

/** Executes replaceConnector for WarDiagram. */
export function replaceConnector(host: DiagramHost, next: DiagramConnector): void {
  const index = host.model.connectors.findIndex((c) => c.id === next.id);
  const rest = host.model.connectors.filter((c) => c.id !== next.id);
  for (const c of host.model.connectors) host.model.removeConnector(c.id);
  rest.splice(index, 0, next);
  for (const c of rest) host.model.addConnector(c);
  host.requestUpdate();
}

/** Executes removeRelationship for WarDiagram. */
export function removeRelationship(host: DiagramHost, id: string): boolean {
  if (!host.model.connectors.some((c) => c.id === id)) return false;
  host.setSnapshot();
  host.model.removeConnector(id);
  host.selectedConnectorIds = host.selectedConnectorIds.filter(
    (c) => c !== id,
  );
  host.editor = undefined;
  host.requestUpdate();
  host.emit('relationship-remove', { id });
  return true;
}

/** Executes reconnect for WarDiagram. */
export function getReconnect(host: DiagramHost, from: { nodeId: string; portId: string; reconnect?: { id: string; end: 'source' | 'target' }; }, hit: { nodeId: string; portId: string },): void {
  if (!from.reconnect) return;
  const connector = host.model.connectors.find(
    (c) => c.id === from.reconnect?.id,
  );
  if (!connector) return;
  const moving = from.reconnect.end;
  const source =
    moving === 'source' ? hit : { nodeId: from.nodeId, portId: from.portId };
  const target =
    moving === 'target' ? hit : { nodeId: from.nodeId, portId: from.portId };
  const error = validateErRelationship(
    host.model.connectors,
    source,
    target,
    { allowSelfReference: host.allowSelfReference },
    connector.id,
  );
  if (error) {
    host.emit('relationship-rejected', { reason: error, source, target });
    return;
  }
  host.setSnapshot();
  replaceConnector(host, { ...connector, source, target });
  getPlayConnectEffect(host, { ...connector, source, target });
  host.emit('relationship-change', {
    id: connector.id,
    connector: host.model.connectors.find((c) => c.id === connector.id),
  });
}

/** Executes addTable for WarDiagram. */
export function createTable(host: DiagramHost, position?: DiagramPoint, name?: string): string {
  let id: string;
  do id = `table_${(host.tableCounter += 1)}`;
  while (host.model.getNode(id));
  const at = position ?? {
    x: (host.viewport.width / 2 - host.viewport.x) / host.viewport.zoom - 100,
    y: (host.viewport.height / 3 - host.viewport.y) / host.viewport.zoom,
  };
  host.setSnapshot();
  host.model.addNode(
    createErTableNode({
      id,
      name: name ?? id,
      x: Math.round(at.x),
      y: Math.round(at.y),
      columns: [{ id: 'id', name: 'id', type: 'INTEGER', pk: true }],
    }),
  );
  commitSelection(host, [id], [], 'api');
  host.requestUpdate();
  host.emit('table-add', { id });
  return id;
}

/** Executes editTable for WarDiagram. */
export function editTable(host: DiagramHost, nodeId: string, edit: ( columns: ErColumn[], name: string, ) => { columns: ErColumn[]; name: string },): void {
  const node = host.model.getNode(nodeId);
  if (!node) return;
  const name =
    typeof node.data?.label === 'string' ? node.data.label : node.id;
  const result = edit(
    erColumnsOfNode(node).map((c) => ({ ...c })),
    name,
  );
  const columnIds = new Set(result.columns.map((c) => `${c.id}:`));
  const next = refreshErTableNode({
    ...node,
    data: {
      ...node.data,
      label: result.name,
      columns: result.columns as unknown as DiagramJsonValue,
    },
  });
  // Relationships that point at a removed column go with it.
  for (const c of host.model.connectors) {
    for (const end of [c.source, c.target]) {
      if (
        end.nodeId === nodeId &&
        end.portId &&
        !columnIds.has(end.portId.replace(/[lr]$/, ''))
      ) {
        host.model.removeConnector(c.id);
        break;
      }
    }
  }
  host.model.updateNode(nodeId, {
    width: next.width,
    height: next.height,
    ports: next.ports,
    data: next.data,
  });
  host.requestUpdate();
}

/** Executes addColumn for WarDiagram. */
export function createColumn(host: DiagramHost, nodeId: string, column?: Partial<ErColumn>): string | undefined {
  const node = host.model.getNode(nodeId);
  if (!node) return undefined;
  const existing = erColumnsOfNode(node);
  let n = existing.length + 1;
  while (existing.some((c) => c.id === `column_${n}`)) n += 1;
  const id = column?.id ?? `column_${n}`;
  host.setSnapshot();
  editTable(host, nodeId, (cols, name) => ({
    name,
    columns: [...cols, { id, name: id, type: 'VARCHAR(255)', ...column }],
  }));
  return id;
}

/** Executes removeColumn for WarDiagram. */
export function closeColumn(host: DiagramHost, nodeId: string, columnId: string): void {
  host.setSnapshot();
  editTable(host, nodeId, (cols, name) => ({
    name,
    columns: cols.filter((c) => c.id !== columnId),
  }));
  if (host.editor?.kind === 'column' && host.editor.columnId === columnId)
    host.editor = undefined;
}
