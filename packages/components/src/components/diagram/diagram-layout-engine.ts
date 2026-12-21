import { layoutErTables } from '@warlockcode/warui-core/diagram/er';
import type { DiagramLayoutOptions } from '@warlockcode/warui-core/diagram/layout';
import { layoutDiagram } from '@warlockcode/warui-core/diagram/layout';
import { deserializeDiagram,serializeDiagram } from '@warlockcode/warui-core/diagram/serialization';
import { diagramModelToScreen,fitDiagramViewportToRect } from '@warlockcode/warui-core/diagram/viewport';
import type { DiagramHost } from './diagram-host.js';
import { snap } from './diagram-connect-effects.js';
import { restore } from './diagram-keyboard-zoom.js';
import { strictBlocked } from './diagram-options-layout.js';

/** Resolves the layout animation duration in milliseconds. */
function layoutDuration(options: DiagramLayoutOptions): number {
  return options.animate === true ? 300 : typeof options.animate === 'number' ? options.animate : 0;
}

/** Tells whether the layout should animate under the motion policy. */
function isLayoutAnimated(host: DiagramHost, duration: number): boolean {
  const reduced =
    host.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  return duration > 0 && host.motionPolicy !== 'never' && !(reduced && host.motionPolicy === 'system');
}

/** Moves the viewport after a layout as the options ask. */
function applyViewportAfter(
  host: DiagramHost,
  options: DiagramLayoutOptions,
  focusId: string | undefined,
  screenBefore: { x: number; y: number } | undefined,
): void {
  const mode = options.viewportAfter ?? 'fitAll';
  const after = focusId ? host.model.getNode(focusId) : undefined;
  if (mode === 'keepFocused' && after && screenBefore) {
    const now = diagramModelToScreen(host.viewport, { x: after.x, y: after.y });
    host.setViewport({
      ...host.viewport,
      x: host.viewport.x + now.x - screenBefore.x,
      y: host.viewport.y + now.y - screenBefore.y,
    });
  } else if (mode === 'centerFocused' && after) {
    host.ensureVisible(after.id);
    const z = host.viewport.zoom;
    host.setViewport({
      ...host.viewport,
      x: after.x + after.width / 2 - host.viewport.width / (2 * z),
      y: after.y + after.height / 2 - host.viewport.height / (2 * z),
    });
  } else if (mode === 'fitAll' || mode === 'keepFocused' || mode === 'centerFocused') {
    const bounds = host.getContentBounds();
    if (bounds)
      host.setViewport(
        fitDiagramViewportToRect(host.viewport, bounds, {
          padding: options.fitPadding ?? 32,
          minZoom: host.minZoom,
          maxZoom: Math.min(host.maxZoom, options.maxZoomOnFit ?? host.maxZoom),
        }),
        { recordHistory: true, animate: true },
      );
  }
}

/** Executes runLayout for WarDiagram. */
export function handleRunLayout(host: DiagramHost, overrides: DiagramLayoutOptions = {}): void {
  const options = { ...host.layout, ...overrides };
  const focusId = host.focusedId ?? host.selectedIds[0];
  const before = focusId ? host.model.getNode(focusId) : undefined;
  const screenBefore = before
    ? diagramModelToScreen(host.viewport, { x: before.x, y: before.y })
    : undefined;
  const type = options.type ?? 'hierarchical';
  const count = options.only?.length ?? host.model.nodes.length;
  if (!host.emit('layout-start', { type, count }, { cancelable: true })) {
    host.emit('layout-cancel', { type, count });
    return;
  }
  host.setSnapshot();
  const layoutBefore = new Map(host.model.nodes.map((n) => [n.id, { x: n.x, y: n.y }]));
  const positions = layoutDiagram(
    host.model.nodes,
    host.model.connectors,
    options,
  );
  const duration = layoutDuration(options);
  const animated = isLayoutAnimated(host, duration);
  if (animated) applyTweenNodes(host, positions, duration);
  else
    for (const [id, at] of positions)
      host.model.updateNode(id, { x: snap(host, at.x), y: snap(host, at.y) });
  if (options.edgeRouting) {
    const routing = options.edgeRouting;
    restore(host, {
      nodes: host.model.nodes,
      connectors: host.model.connectors.map((c) => ({ ...c, type: routing, points: undefined })),
    });
  }
  host.declaredNodes = host.model.nodes;
  host.declaredConnectors = host.model.connectors;
  host.extras.layoutFrom(layoutBefore);
  host.requestUpdate();
  applyViewportAfter(host, options, focusId, screenBefore);
  host.emit('layout-end', { type, count: positions.size });
}

/** Executes tweenNodes for WarDiagram. */
export function applyTweenNodes(host: DiagramHost, target: Map<string, { x: number; y: number }>, duration: number): void {
  const from = new Map([...target.keys()].map((id) => [id, { x: host.model.getNode(id)!.x, y: host.model.getNode(id)!.y }]));
  const token = ++host.layoutTween;
  const started = performance.now();
  const step = (now: number) => {
    if (token !== host.layoutTween) return;
    const t = Math.min(1, (now - started) / duration);
    const e = 1 - (1 - t) ** 3;
    for (const [id, to] of target) {
      const f = from.get(id)!;
      host.model.updateNode(id, {
        x: t === 1 ? snap(host, to.x) : Math.round(f.x + (to.x - f.x) * e),
        y: t === 1 ? snap(host, to.y) : Math.round(f.y + (to.y - f.y) * e),
      });
    }
    host.requestUpdate();
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Executes layoutSelection for WarDiagram. */
export function layoutSelection(host: DiagramHost, overrides: DiagramLayoutOptions = {}): void {
  if (!host.selectedIds.length) return;
  host.runLayout({ viewportAfter: 'keepCurrent', ...overrides, only: [...host.selectedIds] });
}

/** Executes getLayoutPositions for WarDiagram. */
export function getLayoutPositions(host: DiagramHost): Record<string, { x: number; y: number }> {
  return Object.fromEntries(host.model.nodes.map((n) => [n.id, { x: n.x, y: n.y }]));
}

/** Executes applyLayoutPositions for WarDiagram. */
export function applyLayoutPositions(host: DiagramHost, positions: Record<string, { x: number; y: number }>): number {
  let moved = 0;
  host.setSnapshot();
  for (const [id, at] of Object.entries(positions)) {
    const node = host.model.getNode(id);
    if (!node || !Number.isFinite(at?.x) || !Number.isFinite(at?.y)) continue;
    host.model.updateNode(id, { x: at.x, y: at.y });
    moved += 1;
  }
  host.declaredNodes = host.model.nodes;
  host.requestUpdate();
  return moved;
}

/** Executes autoLayout for WarDiagram. */
export function applyAutoLayout(host: DiagramHost): void {
  if (strictBlocked(host)) return;
  host.setSnapshot();
  const positions = layoutErTables(host.model.nodes, host.model.connectors);
  for (const [id, at] of positions)
    host.model.updateNode(id, { x: snap(host, at.x), y: snap(host, at.y) });
  host.requestUpdate();
  host.updateComplete.then(
    () => host.fitToContent(),
    () => undefined,
  );
}

/** Executes exportJson for WarDiagram. */
export function exportJson(host: DiagramHost): string {
  return serializeDiagram(host.model, host.viewport);
}

/** Executes importJson for WarDiagram. */
export function loadImportJson(host: DiagramHost, text: string): void {
  const doc = deserializeDiagram(text);
  host.setSnapshot();
  restore(host, doc.model);
  host.fitToContent();
}

/** Executes saveToJSON for WarDiagram. */
export function saveToJSON(host: DiagramHost, options: { includeViewport?: boolean; pretty?: boolean } = {}): string {
  const text = serializeDiagram(
    host.model,
    options.includeViewport === false ? undefined : host.viewport,
  );
  let json = options.pretty
    ? JSON.stringify(JSON.parse(text), null, 2)
    : text;
  if (host.layerList.length > 1 || host.layerList.some((l) => !l.visible || l.locked || l.opacity < 1)) {
    const doc = JSON.parse(json) as Record<string, unknown>;
    doc.layers = host.layerList.map((l) => ({ ...l }));
    json = JSON.stringify(doc, null, options.pretty ? 2 : undefined);
  }
  host.emit('serialize', { json });
  return json;
}
