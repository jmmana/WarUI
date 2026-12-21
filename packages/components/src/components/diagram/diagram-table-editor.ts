import type { ErColumn } from '@warlockcode/warui-core/diagram/er';
import { createErRelationship,validateErRelationship } from '@warlockcode/warui-core/diagram/er';
import type { DiagramNode } from '@warlockcode/warui-core/diagram/model';
import type { DiagramHost } from './diagram-host.js';
import type { ErEditor } from './diagram-types.js';
import { getPlayConnectEffect } from './diagram-connect-effects.js';
import { commitSelection } from './diagram-connector-selection.js';
import { selectedEdgeId, strictBlocked } from './diagram-options-layout.js';
import { editTable } from './diagram-relationships.js';

/** Executes openEditor for WarDiagram. */
export function openEditor(host: DiagramHost, editor: ErEditor): void {
  if (host.isLocked('nodeId' in editor ? editor.nodeId : undefined)) return;
  host.draggedNode = undefined;
  host.pointer = undefined;
  host.editor = editor;
  host.setSnapshot();
  host.updateComplete.then(
    () => {
      host.shadowRoot
        ?.querySelector<HTMLElement>('.er-editor input, .er-editor select')
        ?.focus();
    },
    () => undefined,
  );
}

/** Executes editorStyle for WarDiagram. */
export function editorStyle(host: DiagramHost, editor: ErEditor): string {
  const svgEl = host.shadowRoot?.querySelector('svg');
  const frame = host.shadowRoot?.querySelector('.frame');
  const a = svgEl?.getBoundingClientRect();
  const b = frame?.getBoundingClientRect();
  const left =
    (a?.left ?? 0) -
    (b?.left ?? 0) +
    editor.x * host.viewport.zoom +
    host.viewport.x;
  const top =
    (a?.top ?? 0) -
    (b?.top ?? 0) +
    editor.y * host.viewport.zoom +
    host.viewport.y;
  return `inset-inline-start:${Math.max(0, Math.round(left))}px;inset-block-start:${Math.max(0, Math.round(top))}px`;
}

/** Executes renderEditor for WarDiagram. */
export function renderEditor(host: DiagramHost) {
  return host.renderFeature('erEditor');
}

/** Executes portAt for WarDiagram. */
export function portAt(host: DiagramHost, event: PointerEvent,): { nodeId: string; portId: string; node: DiagramNode } | undefined {
  const el =
    host.shadowRoot?.elementFromPoint?.(event.clientX, event.clientY) ??
    host.ownerDocument.elementFromPoint(event.clientX, event.clientY);
  const port = el?.closest?.('.er-port');
  const nodeId = port?.closest('.diagram-node')?.getAttribute('data-node-id');
  const portId = port?.getAttribute('data-port-id');
  const node = nodeId ? host.model.getNode(nodeId) : undefined;
  return node && portId ? { nodeId: node.id, portId, node } : undefined;
}

/** Executes relationshipError for WarDiagram. */
export function relationshipError(host: DiagramHost, from: { nodeId: string; portId: string }, to: { nodeId: string; portId: string },): string | undefined {
  return validateErRelationship(
    host.model.connectors,
    { nodeId: from.nodeId, portId: from.portId },
    { nodeId: to.nodeId, portId: to.portId },
    { allowSelfReference: host.allowSelfReference },
  );
}

/** Executes connectPorts for WarDiagram. */
export function getConnectPorts(host: DiagramHost, from: { nodeId: string; portId: string }, to: { nodeId: string; portId: string }, options: Parameters<typeof createErRelationship>[3] = {},): string | undefined {
  const error = relationshipError(host, from, to);
  if (error) {
    host.emit('relationship-rejected', {
      reason: error,
      source: from,
      target: to,
    });
    return undefined;
  }
  let id: string;
  do id = `rel-${(host.relationshipCounter += 1)}`;
  while (host.model.connectors.some((c) => c.id === id));
  const connector = createErRelationship(id, from, to, {
    routing:
      host.relationshipRouting === 'curved'
        ? 'bezier'
        : host.relationshipRouting,
    ...options,
  });
  host.setSnapshot();
  host.model.addConnector(connector);
  host.requestUpdate();
  getPlayConnectEffect(host, connector);
  host.emit('relationship-create', { id, connector });
  return id;
}

/** Executes motionAllowed for WarDiagram. */
export function motionAllowed(host: DiagramHost): boolean {
  if (!host.motion || host.motionPolicy === 'never') return false;
  if (host.motionPolicy === 'always') return true;
  return !(
    host.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches ?? false
  );
}

/** Executes moveColumn for WarDiagram. */
export function getMoveColumn(host: DiagramHost, nodeId: string, columnId: string, delta: number): void {
  host.setSnapshot();
  editTable(host, nodeId, (cols, name) => {
    const from = cols.findIndex((c) => c.id === columnId);
    const to = Math.max(0, Math.min(cols.length - 1, from + delta));
    if (from >= 0) cols.splice(to, 0, ...cols.splice(from, 1));
    return { name, columns: cols };
  });
}

/** Executes updateColumn for WarDiagram. */
export function updateColumn(host: DiagramHost, nodeId: string, columnId: string, patch: Partial<Omit<ErColumn, 'id'>>, record = true,): void {
  if (record) host.setSnapshot();
  editTable(host, nodeId, (cols, name) => ({
    name,
    columns: cols.map((c) => (c.id === columnId ? { ...c, ...patch } : c)),
  }));
}

/** Executes renameTable for WarDiagram. */
export function getRenameTable(host: DiagramHost, nodeId: string, name: string, record = true): void {
  if (record) host.setSnapshot();
  editTable(host, nodeId, (cols) => ({ name, columns: cols }));
}

/** Executes removeSelection for WarDiagram. */
export function closeSelection(host: DiagramHost): void {
  if (strictBlocked(host)) return;
  const edgeId = selectedEdgeId(host);
  if (edgeId) {
    host.removeRelationship(edgeId);
    return;
  }
  if (!host.selectedIds.length) return;
  host.setSnapshot();
  for (const id of host.selectedIds) if (host.can(id, 'delete')) host.model.removeNode(id);
  host.editor = undefined;
  commitSelection(host, [], host.selectedConnectorIds, 'api');
  host.requestUpdate();
}

/** Executes handleDoubleTap for WarDiagram. */
export function handleDoubleTap(host: DiagramHost, event: PointerEvent, target: Element): boolean {
  const row = target.closest('.er-row');
  const title = target.closest('.er-title-hit');
  const node = target.closest('.diagram-node');
  const key = row
    ? `row:${node?.getAttribute('data-node-id')}:${row.getAttribute('data-column-id')}`
    : title
      ? `title:${node?.getAttribute('data-node-id')}`
      : node
        ? ''
        : 'canvas';
  const prev = host.lastTap;
  host.lastTap = key
    ? { key, at: event.timeStamp, x: event.clientX, y: event.clientY }
    : undefined;
  if (!key || !prev || prev.key !== key) return false;
  if (
    event.timeStamp - prev.at > 400 ||
    Math.hypot(event.clientX - prev.x, event.clientY - prev.y) > 8
  )
    return false;
  host.lastTap = undefined;
  const at = host.clientToModel({ x: event.clientX, y: event.clientY });
  if (!at) return false;
  const nodeId = node?.getAttribute('data-node-id') ?? '';
  if (key.startsWith('row:')) {
    openEditor(host, {
      kind: 'column',
      nodeId,
      columnId: row?.getAttribute('data-column-id') ?? '',
      x: at.x,
      y: at.y,
    });
  } else if (key.startsWith('title:')) {
    openEditor(host, { kind: 'table', nodeId, x: at.x, y: at.y });
  } else {
    host.addTable(at);
  }
  return true;
}
