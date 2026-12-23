import { bindDiagramData,reconcileDiagramData } from '@warlockcode/warui-core/diagram/binding';
import type { DiagramConnector,DiagramNode } from '@warlockcode/warui-core/diagram/model';
import { createDiagramModel } from '@warlockcode/warui-core/diagram/model';
import type { DiagramNodeInput } from '@warlockcode/warui-core/diagram/shapes';
import type { DiagramViewportState } from '@warlockcode/warui-core/diagram/viewport';
import { assertDiagramViewport,constrainDiagramViewport,fitDiagramViewportToRect,fitDiagramViewportToSelection,panDiagramViewport,zoomDiagramViewportAt } from '@warlockcode/warui-core/diagram/viewport';
import type { DiagramHost } from './diagram-host.js';
import { completeNode } from './diagram-node-styles.js';

/** Executes setViewport for WarDiagram. */
export function setViewport(host: DiagramHost, viewport: DiagramViewportState, options: { recordHistory?: boolean; animate?: boolean; forceMotion?: boolean; } = {},): void {
  assertDiagramViewport(viewport);
  const previous = host.viewport;
  let next = { ...viewport };
  if (host.panBoundsMode !== 'none') {
    const bounds =
      host.panBoundsMode === 'pages'
        ? { x: 0, y: 0, width: host.canvasWidth, height: host.canvasHeight }
        : host.getContentBounds();
    if (bounds)
      next = constrainDiagramViewport(next, bounds, host.panBoundsSlack);
  }
  if (options.recordHistory) {
    host.viewportHistory.record(previous);
    host.viewportHistory.record(next);
  }
  const reducedMotion =
    host.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches ?? false;
  const canAnimate =
    host.motionDuration > 0 &&
    (host.motionPolicy === 'always' ||
      (host.motionPolicy === 'system' && !reducedMotion) ||
      (host.motionPolicy === 'never' && options.forceMotion === true));
  host.animationEnabled = options.animate === true && canAnimate;
  if (host.animationTimer) clearTimeout(host.animationTimer);
  host.animationTimer = host.animationEnabled
    ? setTimeout(() => {
        host.animationEnabled = false;
      }, host.motionDuration)
    : undefined;
  host.viewport = next;
  host.emit('viewport-change', { previous, viewport: next });
}

/** Executes panBy for WarDiagram. */
export function panBy(host: DiagramHost, deltaX: number, deltaY: number): void {
  host.setViewport(
    panDiagramViewport(host.viewport, { x: deltaX, y: deltaY }),
  );
}

/** Executes zoomAt for WarDiagram. */
export function zoomAt(host: DiagramHost, zoom: number, x = host.viewport.width / 2, y = host.viewport.height / 2,): void {
  host.setViewport(
    zoomDiagramViewportAt(
      host.viewport,
      zoom,
      { x, y },
      { minZoom: host.minZoom, maxZoom: host.maxZoom },
    ),
  );
}

/** Executes zoomIn for WarDiagram. */
export function zoomIn(host: DiagramHost): void {
  host.zoomAt(host.viewport.zoom * (1 + host.zoomStep));
}

/** Executes zoomOut for WarDiagram. */
export function zoomOut(host: DiagramHost): void {
  host.zoomAt(host.viewport.zoom / (1 + host.zoomStep));
}

/** Executes fitToContent for WarDiagram. */
export function fitToContent(host: DiagramHost): void {
  const bounds = host.getContentBounds();
  if (bounds)
    host.setViewport(
      fitDiagramViewportToRect(host.viewport, bounds, {
        padding: 32,
        minZoom: host.minZoom,
        maxZoom: host.maxZoom,
      }),
      { recordHistory: true, animate: true },
    );
}

/** Executes fitToSelection for WarDiagram. */
export function fitToSelection(host: DiagramHost): void {
  const nodes = host.selectedIds
    .map((id) => host.model.getNode(id))
    .filter((node): node is DiagramNode => node !== undefined);
  host.setViewport(
    fitDiagramViewportToSelection(host.viewport, nodes, {
      padding: 32,
      minZoom: host.minZoom,
      maxZoom: host.maxZoom,
    }),
    { recordHistory: true, animate: true },
  );
}

/** Computes nodes for WarDiagram. */
export function nodes(host: DiagramHost): DiagramNode[] {
  return host.model.nodes;
}

/** Updates nodes on WarDiagram. */
export function setNodes(host: DiagramHost, value: readonly DiagramNodeInput[]): void {
  host.declaredNodes = value ?? [];
  createModel(host);
}

/** Computes connectors for WarDiagram. */
export function connectors(host: DiagramHost): DiagramConnector[] {
  return host.model.connectors;
}

/** Updates connectors on WarDiagram. */
export function setConnectors(host: DiagramHost, value: readonly DiagramConnector[]): void {
  host.declaredConnectors = value ?? [];
  createModel(host);
}

/** Executes setData for WarDiagram. */
export function setData(host: DiagramHost, nodes: readonly Record<string, unknown>[], edges: readonly Record<string, unknown>[] = [],): void {
  host.boundNodes = nodes ?? [];
  host.boundEdges = edges ?? [];
  applyBoundData(host);
}

/** Executes rebindData for WarDiagram. */
export function syncRebindData(host: DiagramHost): void {
  if (host.boundNodes) applyBoundData(host);
}

/** Executes applyBoundData for WarDiagram. */
export function applyBoundData(host: DiagramHost): void {
  host.boundWith = [host.nodeFields, host.edgeFields];
  const bound = bindDiagramData({
    nodes: host.boundNodes ?? [],
    edges: host.boundEdges ?? [],
    nodeFields: host.nodeFields,
    edgeFields: host.edgeFields,
  });
  const had = host.model.nodes.length > 0;
  const result = reconcileDiagramData(host.model.getSnapshot(), bound, {
    mode: host.reconcile,
    preserveLayout: host.preserveLayoutOnUpdate,
  });
  host.declaredNodes = result.nodes;
  host.declaredConnectors = result.connectors;
  createModel(host);
  host.selectedIds = host.selectedIds.filter((id) => host.model.getNode(id));
  host.selectedConnectorIds = host.selectedConnectorIds.filter((id) =>
    host.model.connectors.some((c) => c.id === id),
  );
  host.requestUpdate();
  for (const warning of bound.warnings) console.warn(`WarDiagram: ${warning}`);
  host.emit('data-bound', {
    nodeCount: host.model.nodes.length,
    edgeCount: host.model.connectors.length,
    warnings: bound.warnings,
  });
  if (
    host.layout.autoRun &&
    (!had ||
      host.reconcile === 'replace' ||
      result.added.length === result.nodes.length)
  )
    host.runLayout();
  if (had)
    host.emit('data-reconciled', {
      mode: host.reconcile,
      added: result.added,
      removed: result.removed,
      updated: result.updated,
    });
}

/** Executes rebuildModel for WarDiagram. */
export function createModel(host: DiagramHost): void {
  const nodes = (host.declaredNodes ?? host.model.nodes).map((node) =>
    completeNode(host, node),
  );
  const ids = new Set(nodes.map((node) => node.id));
  host.model = createDiagramModel({
    nodes,
    connectors: (host.declaredConnectors ?? host.model.connectors).filter(
      (connector) =>
        ids.has(connector.source.nodeId) && ids.has(connector.target.nodeId),
    ),
  });
}
