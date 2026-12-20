import type { DiagramLayer } from '@warlockcode/warui-core/diagram/layers';
import { normalizeDiagramLayers } from '@warlockcode/warui-core/diagram/layers';
import type { DiagramModelSnapshot } from '@warlockcode/warui-core/diagram/model';
import type { DiagramHost } from './diagram-host.js';
import type { WarDiagram } from './war-diagram.js';
import { commitSelection } from './diagram-connector-selection.js';
import { keyboardPointerEvents } from './diagram-long-press.js';
import { selectedEdgeId } from './diagram-options-layout.js';

/** Handles undo, redo and select-all style Ctrl or Meta shortcuts. */
function handleModifierKey(host: DiagramHost, event: KeyboardEvent): boolean {
  const key = event.key.toLowerCase();
  if (key === 'z') {
    event.preventDefault();
    if (host.readOnly) return true;
    if (event.shiftKey) host.redo();
    else host.undo();
    return true;
  }
  if (key === 'y') {
    event.preventDefault();
    host.redo();
    return true;
  }
  if (key === 'a') {
    event.preventDefault();
    host.selectAll();
    return true;
  }
  if (key === 'i' && host.selectionMode === 'multiple') {
    event.preventDefault();
    host.invertSelection();
    return true;
  }
  if (event.code === 'BracketRight' || event.code === 'BracketLeft') {
    event.preventDefault();
    if (!host.readOnly)
      host.arrange(
        event.code === 'BracketRight'
          ? event.shiftKey ? 'front' : 'forward'
          : event.shiftKey ? 'back' : 'backward',
      );
    return true;
  }
  if (key === 'c' && host.copySelection()) {
    event.preventDefault();
    return true;
  }
  if (key === 'v') {
    event.preventDefault();
    if (!host.readOnly) host.paste();
    return true;
  }
  return false;
}

/** Pans, zooms or navigates history on plain navigation keys. */
function handleNavigationKey(host: DiagramHost, event: KeyboardEvent): void {
  const delta = 48;
  if (event.altKey && event.key === 'ArrowLeft') host.navigateBack();
  else if (event.altKey && event.key === 'ArrowRight') host.navigateForward();
  else if (event.key === 'ArrowLeft') host.panBy(delta, 0);
  else if (event.key === 'ArrowRight') host.panBy(-delta, 0);
  else if (event.key === 'ArrowUp') host.panBy(0, delta);
  else if (event.key === 'ArrowDown') host.panBy(0, -delta);
  else if (event.key === '+' || event.key === '=') host.zoomIn();
  else if (event.key === '-') host.zoomOut();
  else if (event.key === 'Home') host.fitToContent();
  else return;
  event.preventDefault();
}

/** Handles onKeyDown for WarDiagram. */
export function handleKeyDown(host: DiagramHost, event: KeyboardEvent): void {
  if (host.feature<typeof import('./features/transform.js')>('transform')?.keyDown(host as unknown as WarDiagram, event)) {
    event.preventDefault();
    return;
  }
  keyboardPointerEvents(host, event);
  if ((event.ctrlKey || event.metaKey) && handleModifierKey(host, event)) return;
  if (event.key === 'Escape' && !host.findOpen && !host.editor && (host.selectedIds.length || host.selectedConnectorIds.length)) {
    host.clearSelection();
    return;
  }
  if (event.key === 'Delete' || event.key === 'Backspace') {
    if (host.readOnly) return;
    if (selectedEdgeId(host) || host.selectedIds.length) {
      event.preventDefault();
      host.removeSelection();
      return;
    }
  }
  if (event.key === ' ' && !event.repeat) {
    host.spaceHeld = true;
    event.preventDefault();
    return;
  }
  handleNavigationKey(host, event);
}

/** Handles onKeyUp callback for WarDiagram. */
export function onKeyUp(host: DiagramHost, event: KeyboardEvent): void {
  if (event.key === ' ') host.spaceHeld = false;
}

/** Executes onScrollbarInput for WarDiagram. */
export function onScrollbarInput(host: DiagramHost, axis: 'x' | 'y', event: Event): void {
  const value = Number((event.currentTarget as HTMLInputElement).value);
  host.setViewport({ ...host.viewport, [axis]: value });
}

/** Executes onZoomPreset for WarDiagram. */
export function onZoomPreset(host: DiagramHost, event: Event): void {
  const value = Number((event.currentTarget as HTMLSelectElement).value);
  if (Number.isFinite(value) && value > 0) host.zoomAt(value);
}

/** Executes onZoomValue for WarDiagram. */
export function onZoomValue(host: DiagramHost, event: Event): void {
  const input = event.currentTarget as HTMLInputElement;
  const value = Number(input.value) / 100;
  if (Number.isFinite(value) && value > 0) host.zoomAt(value);
}

/** Executes onMinimapPointer for WarDiagram. */
export function onMinimapPointer(host: DiagramHost, event: PointerEvent, begin = false): void {
  if (begin) host.minimapPointer = true;
  event.preventDefault();
  const svg = event.currentTarget as SVGSVGElement;
  const rect = svg.getBoundingClientRect();
  const bounds = host.getContentBounds();
  if (!bounds || rect.width <= 0 || rect.height <= 0) return;
  const x =
    bounds.x + ((event.clientX - rect.left) / rect.width) * bounds.width;
  const y =
    bounds.y + ((event.clientY - rect.top) / rect.height) * bounds.height;
  host.setViewport(
    {
      ...host.viewport,
      x: host.viewport.width / 2 - x * host.viewport.zoom,
      y: host.viewport.height / 2 - y * host.viewport.zoom,
    },
    { recordHistory: begin },
  );
}

/** Executes renderTransform for WarDiagram. */
export function renderTransform(host: DiagramHost) {
  return host.renderFeature('transform');
}

/** Executes selectFromGesture for WarDiagram. */
export function setFromGesture(host: DiagramHost, ids: readonly string[], additive: boolean): void {
  const next = additive ? [...host.selectedIds, ...ids] : ids;
  commitSelection(host, next, additive ? host.selectedConnectorIds : [], 'user');
}

/** Executes emitTransform for WarDiagram. */
export function emitTransform(host: DiagramHost, name: string, detail: Record<string, unknown>): void {
  host.emit(name, detail as never);
}

/** Executes announce for WarDiagram. */
export function announce(host: DiagramHost, text: string): void {
  host.selectionAnnouncement = text;
}

/** Executes record for WarDiagram. */
export function setSrc(host: DiagramHost, snapshot: DiagramModelSnapshot = snapshotWithLayers(host),): void {
  host.history.push(snapshot);
  if (host.history.length > 100) host.history.shift();
  host.future = [];
}

/** Computes canUndo for WarDiagram. */
export function canUndo(host: DiagramHost): boolean {
  return host.history.length > 0;
}

/** Computes canRedo for WarDiagram. */
export function canRedo(host: DiagramHost): boolean {
  return host.future.length > 0;
}

/** Executes snapshotWithLayers for WarDiagram. */
export function snapshotWithLayers(host: DiagramHost): DiagramModelSnapshot {
  return Object.assign(host.model.getSnapshot(), {
    layers: host.layerList.map((l) => ({ ...l })),
  });
}

/** Executes restore for WarDiagram. */
export function applySrc(host: DiagramHost, snapshot: DiagramModelSnapshot): void {
  const layers = (snapshot as { layers?: DiagramLayer[] }).layers;
  if (layers) host.layerList = normalizeDiagramLayers(layers);
  for (const node of host.model.nodes) host.model.removeNode(node.id);
  for (const node of snapshot.nodes) host.model.addNode(node);
  for (const connector of snapshot.connectors)
    host.model.addConnector(connector);
  host.editor = undefined;
  commitSelection(host, 
    host.selectedIds.filter((id) => host.model.getNode(id)),
    [],
    'api',
  );
  host.requestUpdate();
}
