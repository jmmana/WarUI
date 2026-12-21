import { exportErSql } from '@warlockcode/warui-core/diagram/er';
import type { DiagramArrange,DiagramLayer } from '@warlockcode/warui-core/diagram/layers';
import { DEFAULT_DIAGRAM_LAYER,addDiagramLayer,arrangeDiagramOrder,diagramNodeLayer,normalizeDiagramLayers,removeDiagramLayer,renameDiagramLayer,reorderDiagramLayer,updateDiagramLayer } from '@warlockcode/warui-core/diagram/layers';
import type { DiagramValidationIssue } from '@warlockcode/warui-core/diagram/serialization';
import { deserializeDiagram,validateDiagramDocument } from '@warlockcode/warui-core/diagram/serialization';
import type { DiagramHost } from './diagram-host.js';
import { restore } from './diagram-keyboard-zoom.js';

/** Executes loadFromJSON for WarDiagram. */
export function loadFromJSON(host: DiagramHost, doc: string | object, options: { mode?: 'replace' | 'merge'; strict?: boolean } = {},): { ok: boolean; errors: DiagramValidationIssue[] } {
  let parsed: unknown = doc;
  if (typeof doc === 'string') {
    try {
      parsed = JSON.parse(doc);
    } catch {
      const errors = [{ path: '$', message: 'Diagram JSON is malformed.' }];
      host.emit('load-error', { errors });
      return { ok: false, errors };
    }
  }
  const errors = validateDiagramDocument(parsed, { strict: options.strict });
  if (errors.length) {
    host.emit('load-error', { errors });
    return { ok: false, errors };
  }
  const text = typeof doc === 'string' ? doc : JSON.stringify(doc);
  const loaded = deserializeDiagram(text);
  host.setSnapshot();
  const savedLayers = (typeof doc === 'string' ? (JSON.parse(doc) as { layers?: unknown }) : (doc as { layers?: unknown })).layers;
  if (Array.isArray(savedLayers) && options.mode !== 'merge')
    host.layerList = normalizeDiagramLayers(savedLayers as Partial<DiagramLayer>[]);
  if (options.mode === 'merge') {
    const have = new Set(host.model.nodes.map((n) => n.id));
    const haveC = new Set(host.model.connectors.map((c) => c.id));
    for (const node of loaded.model.nodes)
      if (!have.has(node.id)) host.model.addNode(node);
    for (const c of loaded.model.connectors)
      if (!haveC.has(c.id) && host.model.getNode(c.source.nodeId) && host.model.getNode(c.target.nodeId))
        host.model.addConnector(c);
    host.requestUpdate();
  } else {
    restore(host, loaded.model);
    if (loaded.viewport) host.setViewport(loaded.viewport);
  }
  if (!loaded.viewport || options.mode === 'merge') host.fitToContent();
  host.emit('load', {
    mode: options.mode ?? 'replace',
    nodeCount: host.model.nodes.length,
    connectorCount: host.model.connectors.length,
  });
  return { ok: true, errors: [] };
}

/** Computes layers for WarDiagram. */
export function layers(host: DiagramHost): readonly DiagramLayer[] {
  return host.layerList;
}

/** Updates layers on WarDiagram. */
export function setLayers(host: DiagramHost, value: readonly Partial<DiagramLayer>[] | undefined): void {
  host.layerList = normalizeDiagramLayers(value);
  host.requestUpdate();
}

/** Executes changeLayers for WarDiagram. */
export function updateLayers(host: DiagramHost, event: string, detail: Record<string, unknown>, next: () => DiagramLayer[],): boolean {
  if (!host.emit(`before-${event}`, detail, { cancelable: true })) return false;
  host.setSnapshot();
  host.layerList = next();
  host.requestUpdate();
  host.emit(event, detail);
  return true;
}

/** Executes addLayer for WarDiagram. */
export function createLayer(host: DiagramHost, id: string, name?: string): boolean {
  if (host.layerList.some((l) => l.id === id) || !id.trim()) return false;
  return updateLayers(host, 'layer-add', { id }, () => addDiagramLayer(host.layerList, id, name));
}

/** Executes renameLayer for WarDiagram. */
export function updateRenameLayer(host: DiagramHost, id: string, name: string): boolean {
  if (!host.layerList.some((l) => l.id === id)) return false;
  return updateLayers(host, 'layer-change', { id, name }, () => renameDiagramLayer(host.layerList, id, name));
}

/** Executes removeLayer for WarDiagram. */
export function closeLayer(host: DiagramHost, id: string): boolean {
  if (id === DEFAULT_DIAGRAM_LAYER || !host.layerList.some((l) => l.id === id)) return false;
  return updateLayers(host, 'layer-remove', { id }, () => {
    for (const n of host.model.nodes)
      if (n.data?.layer === id) host.model.updateNode(n.id, { data: { ...n.data, layer: DEFAULT_DIAGRAM_LAYER } });
    if (host.activeLayer === id) host.activeLayer = DEFAULT_DIAGRAM_LAYER;
    return removeDiagramLayer(host.layerList, id);
  });
}

/** Executes setLayerVisible for WarDiagram. */
export function setLayerVisible(host: DiagramHost, id: string, visible: boolean): boolean {
  return updateLayers(host, 'layer-change', { id, visible }, () => updateDiagramLayer(host.layerList, id, { visible }));
}

/** Executes setLayerLocked for WarDiagram. */
export function setLayerLocked(host: DiagramHost, id: string, locked: boolean): boolean {
  return updateLayers(host, 'layer-change', { id, locked }, () => updateDiagramLayer(host.layerList, id, { locked }));
}

/** Executes setLayerOpacity for WarDiagram. */
export function setLayerOpacity(host: DiagramHost, id: string, opacity: number): boolean {
  return updateLayers(host, 'layer-change', { id, opacity }, () => updateDiagramLayer(host.layerList, id, { opacity }));
}

/** Executes moveLayer for WarDiagram. */
export function updateMoveLayer(host: DiagramHost, id: string, index: number): boolean {
  return updateLayers(host, 'layer-change', { id, index }, () => reorderDiagramLayer(host.layerList, id, index));
}

/** Executes moveToLayer for WarDiagram. */
export function updateMoveToLayer(host: DiagramHost, ids: readonly string[], layerId: string): number {
  if (!host.layerList.some((l) => l.id === layerId)) return 0;
  const nodes = ids.map((id) => host.model.getNode(id)).filter((n) => n !== undefined);
  if (!nodes.length) return 0;
  host.setSnapshot();
  for (const n of nodes) host.model.updateNode(n.id, { data: { ...n.data, layer: layerId } });
  host.requestUpdate();
  host.emit('layer-assign', { ids: nodes.map((n) => n.id), layerId });
  return nodes.length;
}

/** Executes setNodeLocked for WarDiagram. */
export function setNodeLocked(host: DiagramHost, ids: readonly string[], locked: boolean): void {
  host.setSnapshot();
  for (const id of ids) {
    const n = host.model.getNode(id);
    if (n) host.model.updateNode(id, { data: { ...n.data, locked } });
  }
  host.requestUpdate();
}

/** Executes getNodeLayer for WarDiagram. */
export function getNodeLayer(host: DiagramHost, id: string): string | undefined {
  const n = host.model.getNode(id);
  return n ? diagramNodeLayer(n, host.layerList) : undefined;
}

/** Executes arrange for WarDiagram. */
export function applyArrange(host: DiagramHost, action: DiagramArrange, ids: readonly string[] = host.selectedIds): boolean {
  const movable = ids.filter((id) => host.model.getNode(id) && !host.isLocked(id));
  if (!movable.length) return false;
  const order = host.model.nodes.map((n) => n.id);
  const parentOf = (id: string) => {
    const p = host.model.getNode(id)?.data?.parent;
    return typeof p === 'string' ? p : '';
  };
  const next = arrangeDiagramOrder(order, movable, action, parentOf);
  if (next.every((id, i) => id === order[i])) return false;
  if (!host.emit('before-arrange', { action, ids: movable }, { cancelable: true })) return false;
  host.setSnapshot();
  const layers = host.layerList;
  const snapshot = host.model.getSnapshot();
  const byId = new Map(snapshot.nodes.map((n) => [n.id, n]));
  restore(host, { nodes: next.map((id) => byId.get(id)!), connectors: snapshot.connectors });
  host.layerList = layers;
  host.emit('arrange', { action, ids: movable });
  return true;
}

/** Executes bringForward for WarDiagram. */
export function bringForward(host: DiagramHost, ids?: readonly string[]): boolean {
  return host.arrange('forward', ids);
}

/** Executes sendBackward for WarDiagram. */
export function sendBackward(host: DiagramHost, ids?: readonly string[]): boolean {
  return host.arrange('backward', ids);
}

/** Executes bringToFront for WarDiagram. */
export function bringToFront(host: DiagramHost, ids?: readonly string[]): boolean {
  return host.arrange('front', ids);
}

/** Executes sendToBack for WarDiagram. */
export function sendToBack(host: DiagramHost, ids?: readonly string[]): boolean {
  return host.arrange('back', ids);
}

/** Executes exportSql for WarDiagram. */
export function exportSql(host: DiagramHost): string {
  return exportErSql(host.model.nodes, host.model.connectors);
}
