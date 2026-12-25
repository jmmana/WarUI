import type { DiagramDirection } from '@warlockcode/warui-core/diagram/a11y';
import { navigateDiagramDirection,stepDiagramOrder } from '@warlockcode/warui-core/diagram/a11y';
import type { DiagramConnector,DiagramNode } from '@warlockcode/warui-core/diagram/model';
import type { DiagramSpatialIndex } from '@warlockcode/warui-core/diagram/spatial';
import { buildDiagramSpatialIndex,queryDiagramVisible } from '@warlockcode/warui-core/diagram/spatial';
import { getDiagramVisibleRect } from '@warlockcode/warui-core/diagram/viewport';
import { nodeLabel } from './diagram-constants.js';
import type { DiagramHost } from './diagram-host.js';
import { focusItem } from './diagram-groups-toolbar.js';

/** Handles onFrameFocusOut callback for WarDiagram. */
export function onFrameFocusOut(host: DiagramHost, event: FocusEvent): void {
  if (!host.a11yEnabled) return;
  const to = event.relatedTarget as Node | null;
  if (to && host.shadowRoot?.contains(to)) return;
  const previous = host.lastFocusedItem;
  if (!host.a11yRememberLastFocus) host.rovingId = undefined;
  if (previous) {
    host.lastFocusedItem = undefined;
    host.emit('focus-change', { previous, next: null });
  }
}

/** Executes navigateDirection for WarDiagram. */
export function getNavigateDirection(host: DiagramHost, fromId: string, direction: DiagramDirection): string | undefined {
  const nodes = host.model.nodes.map((n) => ({
    id: n.id, x: n.x, y: n.y, width: n.width, height: n.height,
  }));
  const connector = host.model.getNode(fromId) ? undefined : host.getConnector(fromId);
  const items = [...nodes];
  if (connector) {
    const a = host.model.getNode(connector.source.nodeId);
    const b = host.model.getNode(connector.target.nodeId);
    if (a && b)
      items.push({ id: fromId, x: (a.x + a.width / 2 + b.x + b.width / 2) / 2, y: (a.y + a.height / 2 + b.y + b.height / 2) / 2, width: 1, height: 1 });
  }
  let to: string | undefined;
  if (host.a11yArrowNavigation === 'order') {
    to = stepDiagramOrder(
      nodes,
      connector ? (nodes[0]?.id ?? fromId) : fromId,
      direction === 'right' || direction === 'down' ? 1 : -1,
      host.a11yWrap,
    );
  } else {
    to = navigateDiagramDirection(items, fromId, direction, {
      coneAngle: host.a11yDirectionalCone,
      wrap: host.a11yWrap,
    });
  }
  host.emit('navigate', { from: fromId, to: to ?? null, direction, result: to ? 'moved' : 'none' });
  if (!to) {
    const where = direction === 'up' ? 'above' : direction === 'down' ? 'below' : `to the ${direction}`;
    host.a11yAnnouncement = host.extras.getText(`focus.noNode.${direction}`, `No node ${where}`);
    return undefined;
  }
  host.a11yAnnouncement = '';
  focusItem(host, to);
  return to;
}

/** Executes onItemArrow for WarDiagram. */
export function onItemArrow(host: DiagramHost, id: string, event: KeyboardEvent): boolean {
  if (!host.a11yEnabled || host.a11yArrowNavigation === 'off') return false;
  const direction = (
    { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' } as Record<string, DiagramDirection>
  )[event.key];
  if (!direction || event.altKey || event.ctrlKey || event.metaKey) return false;
  event.preventDefault();
  event.stopPropagation();
  host.navigateDirection(id, direction);
  return true;
}

/** The short and full accessible names of a node or connector. */
export function getItemName(host: DiagramHost, kind: 'node' | 'edge', id: string, item?: DiagramNode | DiagramConnector,): { name: string; full: string } {
  let full = '';
  if (kind === 'node') {
    const node = (item as DiagramNode | undefined) ?? host.model.getNode(id);
    if (!node) return { name: id, full: id };
    full = host.a11yGetNodeLabel?.(node) ?? (typeof node.data?.label === 'string' ? node.data.label : '');
    if (!full.trim())
      full = `${node.type} ${host.model.nodes.findIndex((n) => n.id === id) + 1}`;
  } else {
    const c = (item as DiagramConnector | undefined) ?? host.getConnector(id);
    const a = c && host.model.getNode(c.source.nodeId);
    const b = c && host.model.getNode(c.target.nodeId);
    full = (c && host.a11yGetEdgeLabel?.(c)) ?? getConnectorText(host, id, a, b);
  }
  const name = full.length > 80 ? `${full.slice(0, 79)}\u2026` : full;
  return { name, full };
}

/** The built-in name of a connector: its ends, or its place in the list. */
function getConnectorText(host: DiagramHost, id: string, a: DiagramNode | undefined, b: DiagramNode | undefined): string {
  if (!a || !b) {
    const index = host.model.connectors.findIndex((x) => x.id === id) + 1;
    return host.extras.getText('connector.number', `Connector ${index}`, { index });
  }
  const ends = { source: nodeLabel(a) || a.id, target: nodeLabel(b) || b.id };
  return host.extras.getText('connector.name', `Connector from ${ends.source} to ${ends.target}`, ends);
}

/** The accessible description of a node or connector. */
export function getItemDescription(host: DiagramHost, kind: 'node' | 'edge', id: string, full: string, name: string): string | undefined {
  const custom = host.a11yGetItemDescription?.({ kind, id });
  if (custom !== undefined) return custom;
  const parts: string[] = [];
  if (full !== name) parts.push(full);
  if (kind === 'node' && host.a11yConnectionCounts) {
    const c = host.connectionCounts.get(id) ?? { in: 0, out: 0 };
    parts.push(getConnectionsText(host, c.in, c.out));
  }
  return parts.length ? parts.join('. ') : undefined;
}

/** How many connectors arrive at and leave a node. */
export function getConnectionsText(host: DiagramHost, incoming: number, outgoing: number): string {
  const total = incoming + outgoing;
  const english = `${incoming} incoming, ${outgoing} outgoing ${total === 1 ? 'connection' : 'connections'}`;
  return host.extras.getText('node.connections', english, { incoming, outgoing, total });
}

/** The name a screen reader gives the canvas. */
export function getContainerName(host: DiagramHost, nodeCount: number): string {
  const own = host.getAttribute('aria-label');
  const ref = host.getAttribute('aria-labelledby');
  if (ref) {
    const root = host.getRootNode() as Document | ShadowRoot;
    const text = ref
      .split(/\s+/)
      .map((i) => root.getElementById?.(i)?.textContent?.trim() ?? '')
      .filter(Boolean)
      .join(' ');
    if (text) return text;
  }
  const label = own || host.extras.getLabel() || 'Diagram';
  const english = `${label}; ${nodeCount} ${nodeCount === 1 ? 'node' : 'nodes'}`;
  return host.extras.getText('canvas.name', english, { label, count: nodeCount });
}

/** Computes spatialIndex for WarDiagram. */
export function spatialIndex(host: DiagramHost): DiagramSpatialIndex {
  return buildDiagramSpatialIndex(host.model.nodes, host.model.connectors);
}

/** Executes getVisibleElements for WarDiagram. */
export function getVisibleElements(host: DiagramHost, buffer = 0): { nodeIds: string[]; connectorIds: string[] } {
  const v = getDiagramVisibleRect(host.viewport);
  return queryDiagramVisible(
    host.model.nodes,
    host.model.connectors,
    {
      x: v.x - buffer,
      y: v.y - buffer,
      width: v.width + 2 * buffer,
      height: v.height + 2 * buffer,
    },
    host.spatialIndex,
  );
}

/** Executes scheduleVisibleChange for WarDiagram. */
export function scheduleVisibleChange(host: DiagramHost, nodeIds: string[], connectorIds: string[]): void {
  const key = `${nodeIds.join(',')}|${connectorIds.join(',')}`;
  if (key === host.lastVisibleKey) return;
  host.lastVisibleKey = key;
  host.pendingVisible = { nodeIds, connectorIds };
  if (host.visibleFrame !== undefined) return;
  host.visibleFrame = requestAnimationFrame(() => {
    host.visibleFrame = undefined;
    if (host.pendingVisible) host.emit('visible-change', host.pendingVisible);
  });
}

/** Executes openFind for WarDiagram. */
export function openFind(host: DiagramHost): void {
  if (!host.searchEnabled) return;
  const active = host.shadowRoot?.activeElement;
  host.findReturnFocus = active instanceof HTMLElement ? active : null;
  host.findOpen = true;
  void host.updateComplete.then(() =>
    host.shadowRoot?.querySelector<HTMLInputElement>('.find-input')?.focus(),
  );
}

/** Executes closeFind for WarDiagram. */
export function closeFind(host: DiagramHost): void {
  if (!host.findOpen) return;
  host.findOpen = false;
  const target = host.findReturnFocus;
  host.findReturnFocus = null;
  void host.updateComplete.then(() => {
    const active = host.findIndex >= 0 ? host.findIds[host.findIndex] : undefined;
    const match =
      host.searchAutoFocusMatch && active
        ? host.shadowRoot?.querySelector<HTMLElement>(
            `[data-node-id="${CSS.escape(active)}"],[data-connector-id="${CSS.escape(active)}"]`,
          )
        : null;
    (match ?? target ?? host.shadowRoot?.querySelector<HTMLElement>('svg[part="surface"]'))?.focus();
  });
}
