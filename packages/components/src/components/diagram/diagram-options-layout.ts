import type { DiagramGroupLayout } from '@warlockcode/warui-core/diagram/groups';
import { getDiagramChildren,getDiagramParent,layoutDiagramGroups,validateDiagramParent } from '@warlockcode/warui-core/diagram/groups';
import { isDiagramNodeLocked } from '@warlockcode/warui-core/diagram/layers';
import type { DiagramLayoutOptions,DiagramLayoutType } from '@warlockcode/warui-core/diagram/layout';
import { getDiagramLayoutNames } from '@warlockcode/warui-core/diagram/layout';
import type { DiagramRect } from '@warlockcode/warui-core/diagram/model';
import { getDiagramContentBounds,resizeDiagramViewport } from '@warlockcode/warui-core/diagram/viewport';
import { LAYOUT_PRESETS } from './diagram-constants.js';
import type { DiagramHost } from './diagram-host.js';
import type { WarDiagram } from './war-diagram.js';
import { toolbarControls, syncToolbarStops } from './diagram-groups-toolbar.js';
import { emitPointerEvent, hideTooltip } from './diagram-surface-events.js';

/** Computes selectedEdgeId for WarDiagram. */
export function selectedEdgeId(host: DiagramHost): string | undefined {
  const id = host.selectedConnectorIds[0];
  return id && host.getConnector(id)?.data?.er === true ? id : undefined;
}

/** Computes layout for WarDiagram. */
export function layout(host: DiagramHost): DiagramLayoutOptions {
  return host.layoutOptions;
}

/** Updates layout on WarDiagram. */
export function setLayout(host: DiagramHost, value: DiagramLayoutOptions | DiagramLayoutType | (string & {}) | 'manual' | null | undefined): void {
  const old = host.layoutOptions;
  if (typeof value === 'string') {
    if (value === 'manual') host.layoutOptions = {};
    else if (LAYOUT_PRESETS.has(value as DiagramLayoutType) || getDiagramLayoutNames().includes(value)) {
      host.layoutOptions = { ...old, type: value };
      void host.updateComplete.then(() => {
        if (host.model.nodes.length) host.runLayout();
      });
    } else {
      console.warn(`war-diagram: unknown layout "${value}", ignored.`);
      return;
    }
  } else host.layoutOptions = value ?? {};
  host.requestUpdate('layout', old);
}

/** Computes options for WarDiagram. */
export function options(host: DiagramHost): Record<string, unknown> | undefined {
  return host.appliedOptions;
}

/** Updates options on WarDiagram. */
export function setOptions(host: DiagramHost, value: Record<string, unknown> | undefined): void {
  host.appliedOptions = value;
  const known = new Set(
    Object.entries((host.constructor as unknown as typeof WarDiagram).properties)
      .filter(([, def]) => !(def as { state?: boolean }).state)
      .map(([key]) => key),
  );
  for (const [key, v] of Object.entries(value ?? {})) {
    if (known.has(key) || key === 'nodes' || key === 'edges' || key === 'connectors')
      (host as unknown as Record<string, unknown>)[key] = v;
    else console.warn(`war-diagram: unknown option "${key}".`);
  }
}

/** Executes fitView for WarDiagram. */
export function fitView(host: DiagramHost): void {
  host.fitToContent();
}

/** Keeps the viewport size in step with the surface. */
export function syncSurfaceObserver(host: DiagramHost): void {
  const surface = host.shadowRoot?.querySelector('svg[part="surface"]');
  if (!surface || !host.isConnected || host.resizeObserver) return;
  if (typeof ResizeObserver === 'undefined') return;
  host.resizeObserver = new ResizeObserver((entries) => {
    const rect = entries[0]?.contentRect;
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    if (
      rect.width === host.viewport.width &&
      rect.height === host.viewport.height
    ) {
      // The surface has the default size: nothing to resize, but it is measured.
      if (!host.surfaceMeasured && host.fitOnLoad) host.requestUpdate();
      host.surfaceMeasured = true;
      return;
    }
    host.setViewport(
      host.surfaceMeasured
        ? resizeDiagramViewport(host.viewport, rect.width, rect.height)
        : { ...host.viewport, width: rect.width, height: rect.height },
    );
    host.surfaceMeasured = true;
  });
  host.resizeObserver.observe(surface);
}

/** Executes isLocked for WarDiagram. */
export function isLocked(host: DiagramHost, nodeId?: string): boolean {
  const own = nodeId ? host.model.getNode(nodeId) : undefined;
  if (own && isDiagramNodeLocked(own, host.layerList)) return true;
  if (!host.readOnly) return false;
  const layer = nodeId ? host.model.getNode(nodeId)?.data?.layer : undefined;
  return !(
    typeof layer === 'string' && host.readOnlyExceptions.layers?.includes(layer)
  );
}

/** Executes strictBlocked for WarDiagram. */
export function strictBlocked(host: DiagramHost): boolean {
  return host.readOnly && host.strictLock;
}

/** Executes updated for WarDiagram. */
export function updated(host: DiagramHost, changed: Map<PropertyKey, unknown>): void {
  // The host is not a tab stop of its own once the roving items are.
  // A negative tabindex on the host would hide the whole shadow tree from
  // Tab, so the default one is removed instead.
  if (changed.has('a11yEnabled') && host.hostTabindexDefaulted) {
    if (host.a11yEnabled) host.removeAttribute('tabindex');
    else host.tabIndex = 0;
  }
  if (changed.has('theme')) host.applyTheme();
  if (host.a11yEnabled) syncToolbarStops(host);
  else if (changed.has('a11yEnabled'))
    toolbarControls(host).forEach((c) => c.removeAttribute('tabindex'));
  if (
    changed.has('readOnly') &&
    (changed.get('readOnly') !== undefined || host.readOnly)
  )
    host.emit('read-only-change', { readOnly: host.readOnly });
  // An item removed while hovered reports leave before it is gone.
  const tip = host.tooltip;
  if (
    tip &&
    ((tip.nodeId && !host.model.getNode(tip.nodeId)) ||
      (tip.connectorId && !host.getConnector(tip.connectorId)))
  )
    hideTooltip(host);
  const hovered = host.hoverTarget;
  if (
    hovered &&
    ((hovered.nodeId && !host.model.getNode(hovered.nodeId)) ||
      (hovered.connectorId && !host.getConnector(hovered.connectorId)))
  ) {
    host.hoverTarget = undefined;
    emitPointerEvent(host, 'item-pointer-leave', new Event('removed'), {
      target: hovered,
    });
  }
  // Options are rendered after the select's own bindings, so its value is
  // applied once they exist.
  const preset = host.shadowRoot?.querySelector<HTMLSelectElement>(
    `select[aria-label="${host.extras.t('toolbar.zoomPreset')}"]`,
  );
  if (preset)
    preset.value = host.zoomPresets.includes(host.viewport.zoom)
      ? String(host.viewport.zoom)
      : '';
}

/** Computes canNavigateBack for WarDiagram. */
export function canNavigateBack(host: DiagramHost): boolean {
  return host.viewportHistory.canGoBack;
}

/** Computes canNavigateForward for WarDiagram. */
export function canNavigateForward(host: DiagramHost): boolean {
  return host.viewportHistory.canGoForward;
}

/** Executes getContentBounds for WarDiagram. */
export function getContentBounds(host: DiagramHost): DiagramRect | null {
  const { nodes, hidden } = groupLayout(host);
  return getDiagramContentBounds(nodes.filter((n) => !hidden.has(n.id)));
}

/** Executes groupLayout for WarDiagram. */
export function groupLayout(host: DiagramHost): DiagramGroupLayout {
  return layoutDiagramGroups(host.model.nodes, {
    padding: host.groupPadding,
    collapsedSize: host.collapsedSize,
  });
}

/** Executes getChildren for WarDiagram. */
export function getChildren(host: DiagramHost, groupId: string): string[] {
  return getDiagramChildren(host.model.nodes, groupId).map((n) => n.id);
}

/** Executes getParent for WarDiagram. */
export function getParent(host: DiagramHost, id: string): string | undefined {
  return getDiagramParent(host.model.nodes, id)?.id;
}

/** Executes setParent for WarDiagram. */
export function setParent(host: DiagramHost, id: string, parentId: string | null): void {
  if (!host.model.getNode(id)) throw new Error(`Unknown node ${id}.`);
  const reason = validateDiagramParent(host.model.nodes, id, parentId);
  if (reason) throw new Error(reason);
  host.setSnapshot();
  host.model.updateNode(id, { parentId: parentId ?? '' });
  host.requestUpdate();
  host.emit('group-parent-change', { id, parentId });
}

export { syncSurfaceObserver as observeSurface };
