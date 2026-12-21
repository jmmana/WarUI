import { html, nothing, svg, type TemplateResult } from 'lit';
import { getDiagramVisibleRect } from '@warlockcode/warui-core/diagram/viewport';
import { groupDiagramParallelConnectors } from '@warlockcode/warui-core/diagram/edges';
import { diagramNodeLayer, diagramNodeOpacity, isDiagramNodeLocked, isDiagramNodeVisible, sortDiagramNodesByLayer } from '@warlockcode/warui-core/diagram/layers';
import { renderDiagramToolbar } from './diagram-render-toolbar.js';
import { nodeLabel } from './diagram-constants.js';
import type { DiagramHost } from './diagram-host.js';
import { renderEffect } from './diagram-connect-effects.js';
import { renderConnector, getPageBounds } from './diagram-connector-interaction.js';
import { renderFindBar, findOverlay } from './diagram-find.js';
import { containerName, scheduleVisibleChange } from './diagram-focus-navigation.js';
import { entryItem } from './diagram-groups-toolbar.js';
import { onScrollbarInput, onMinimapPointer, renderTransform } from './diagram-keyboard-zoom.js';
import { renderEdgeHandles } from './diagram-node-render.js';
import { renderNode } from './diagram-node-view.js';
import { groupLayout } from './diagram-options-layout.js';
import { emitPointerEvent, setHoverTarget } from './diagram-surface-events.js';
import { renderEditor } from './diagram-table-editor.js';

type DiagramRectLike = { x: number; y: number; width: number; height: number };
type RenderNode = ReturnType<DiagramHost['model']['getNode']> & object;

/** Counts incoming and outgoing connectors for every node. */
function countConnections(host: DiagramHost): void {
    host.connectionCounts = new Map();
    for (const c of host.model.connectors) {
      const o = host.connectionCounts.get(c.source.nodeId) ?? { in: 0, out: 0 };
      o.out += 1;
      host.connectionCounts.set(c.source.nodeId, o);
      const i = host.connectionCounts.get(c.target.nodeId) ?? { in: 0, out: 0 };
      i.in += 1;
      host.connectionCounts.set(c.target.nodeId, i);
    }
}

/** Picks the nodes and connectors to render after layers, solo layer and virtualization. */
function setRendered(host: DiagramHost, nodes: RenderNode[], allConnectors: DiagramHost['model']['connectors']) {
  let renderedNodes = sortDiagramNodesByLayer(nodes, host.layerList).filter(
    (n) =>
      isDiagramNodeVisible(n, host.layerList) &&
      (!host.soloLayer || diagramNodeLayer(n, host.layerList) === host.soloLayer),
  );
  const shown = new Set(renderedNodes.map((n) => n.id));
  let connectors = allConnectors.filter(
    (c) => shown.has(c.source.nodeId) && shown.has(c.target.nodeId),
  );
  if (host.virtualizationEnabled) {
    const visibleSet = host.getVisibleElements(host.virtualizationBuffer);
    const nodeSet = new Set(visibleSet.nodeIds);
    // The focused node stays mounted so keyboard focus is never lost.
    if (host.focusedId) nodeSet.add(host.focusedId);
    renderedNodes = renderedNodes.filter((n) => nodeSet.has(n.id));
    const connectorSet = new Set(visibleSet.connectorIds);
    connectors = connectors.filter((c) => connectorSet.has(c.id));
    scheduleVisibleChange(host, visibleSet.nodeIds, visibleSet.connectorIds);
  }
  return { renderedNodes, connectors, shown };
}

/** Draws every rendered node with its layer opacity and lock indicator. */
function renderNodes(host: DiagramHost, renderedNodes: RenderNode[], defs: Map<string, { id: string; template: TemplateResult }>) {
  return renderedNodes.map((node, index) => {
    const drawn = renderNode(host, node, index, defs);
    const opacity = diagramNodeOpacity(node, host.layerList);
    const lock =
      host.lockIndicators && isDiagramNodeLocked(node, host.layerList)
        ? svg`<g class="lock-indicator" aria-hidden="true"><rect x=${node.x + node.width - 16} y=${node.y + 8} width="10" height="8" rx="1.5"></rect><path d=${`M${node.x + node.width - 14} ${node.y + 8}v-2.5a3 3 0 0 1 6 0v2.5`}></path></g>`
        : nothing;
    return opacity < 1 || lock !== nothing
      ? svg`<g opacity=${opacity < 1 ? opacity : nothing}>${drawn}${lock}</g>`
      : drawn;
  });
}

/** Renders the page rectangles of a bounded canvas. */
function renderPages(host: DiagramHost, visible: DiagramRectLike) {
  const pageWidth = Number.isFinite(host.pageWidth) && host.pageWidth > 0 ? host.pageWidth : 1200;
  const pageHeight = Number.isFinite(host.pageHeight) && host.pageHeight > 0 ? host.pageHeight : 800;
  const canvas =
    host.canvasMode === 'bounded' ? getPageBounds(host) : visible;
  const pageColumns = Math.min(100, Math.max(1, Math.ceil(canvas.width / pageWidth)));
  const pageRows = Math.min(100, Math.max(1, Math.ceil(canvas.height / pageHeight)));
  return host.autoExpandPages
    ? svg`${Array.from({ length: pageColumns * pageRows }, (_, index) => svg`<rect class="page" x=${(index % pageColumns) * pageWidth} y=${Math.floor(index / pageColumns) * pageHeight} width=${pageWidth} height=${pageHeight}></rect>`)}`
    : svg`<rect class="page" x=${canvas.x} y=${canvas.y} width=${canvas.width} height=${canvas.height}></rect>`;
}

/** Renders the horizontal and vertical scroll bars. */
function renderScrollbars(host: DiagramHost, contentBounds: DiagramRectLike) {
  const scrollMinX = Math.min(
    host.viewport.width -
      (contentBounds.x + contentBounds.width) * host.viewport.zoom,
    -contentBounds.x * host.viewport.zoom,
  );
  const scrollMaxX = Math.max(
    host.viewport.width -
      (contentBounds.x + contentBounds.width) * host.viewport.zoom,
    -contentBounds.x * host.viewport.zoom,
  );
  const scrollMinY = Math.min(
    host.viewport.height -
      (contentBounds.y + contentBounds.height) * host.viewport.zoom,
    -contentBounds.y * host.viewport.zoom,
  );
  const scrollMaxY = Math.max(
    host.viewport.height -
      (contentBounds.y + contentBounds.height) * host.viewport.zoom,
    -contentBounds.y * host.viewport.zoom,
  );
  return html`
              <div
                class="scrollbars"
                role="group"
                aria-label="Diagram scroll bars"
              >
                <input
                  class="scrollbar-x"
                  type="range"
                  aria-label="Horizontal scroll"
                  tabindex=${host.a11yEnabled ? '-1' : nothing}
                  min=${scrollMinX}
                  max=${scrollMaxX}
                  .value=${String(host.viewport.x)}
                  @input=${(event: Event) => onScrollbarInput(host, 'x', event)}
                />
                <input
                  class="scrollbar-y"
                  type="range"
                  aria-label="Vertical scroll"
                  tabindex=${host.a11yEnabled ? '-1' : nothing}
                  min=${scrollMinY}
                  max=${scrollMaxY}
                  .value=${String(host.viewport.y)}
                  @input=${(event: Event) => onScrollbarInput(host, 'y', event)}
                />
              </div>
            `;
}

/** Renders the minimap with the node boxes and the viewport frame. */
function renderMinimap(host: DiagramHost, nodes: RenderNode[], contentBounds: DiagramRectLike, visible: DiagramRectLike) {
  return html`
              <div class="minimap" role="group" aria-label=${host.extras.t('minimap.label')}>
                <svg
                  viewBox="0 0 160 96"
                  aria-label="Minimap navigator"
                  @pointerdown=${(event: PointerEvent) => onMinimapPointer(host, event, true)}
                  @pointermove=${(event: PointerEvent) => {
                    if (host.minimapPointer) onMinimapPointer(host, event);
                  }}
                  @pointerup=${() => {
                    host.minimapPointer = false;
                  }}
                >
                  ${nodes.map((node) => svg`<rect class="minimap-node" x=${((node.x - contentBounds.x) / Math.max(contentBounds.width, 1)) * 160} y=${((node.y - contentBounds.y) / Math.max(contentBounds.height, 1)) * 96} width=${Math.max(1, (node.width / Math.max(contentBounds.width, 1)) * 160)} height=${Math.max(1, (node.height / Math.max(contentBounds.height, 1)) * 96)}></rect>`)}
                  <rect
                    class="minimap-viewport"
                    x=${((visible.x - contentBounds.x) / Math.max(contentBounds.width, 1)) * 160}
                    y=${((visible.y - contentBounds.y) / Math.max(contentBounds.height, 1)) * 96}
                    width=${Math.max(2, (visible.width / Math.max(contentBounds.width, 1)) * 160)}
                    height=${Math.max(2, (visible.height / Math.max(contentBounds.height, 1)) * 96)}
                  ></rect>
                </svg>
              </div>
            `;
}

/** Renders buttons that reveal nodes outside the visible area. */
function renderOffscreenNodes(host: DiagramHost, offscreenNodes: RenderNode[]) {
  return html`
              <div
                class="sr-only"
                role="list"
                aria-label="Offscreen diagram nodes"
              >
                ${offscreenNodes.map((node) => html`<button type="button" tabindex=${host.a11yEnabled ? '-1' : nothing} aria-label=${nodeLabel(node)} @click=${() => host.ensureVisible(node.id)}>${nodeLabel(node)}</button>`)}
              </div>
            `;
}

type SurfaceParts = {
  nodes: RenderNode[];
  nodeById: Map<string, RenderNode>;
  drawnNodes: unknown[];
  defs: Map<string, { id: string; template: TemplateResult }>;
  connectors: DiagramHost['model']['connectors'];
  parallel: ReturnType<typeof groupDiagramParallelConnectors>;
  visible: DiagramRectLike;
};

/** Renders the main diagram SVG surface with pages, connectors, nodes and overlays. */
function renderSurface(host: DiagramHost, parts: SurfaceParts) {
  const { nodes, nodeById, drawnNodes, defs, connectors, parallel, visible } = parts;
  return svg`
      <svg
        part="surface"
        role=${host.a11yContainerRole}
        tabindex=${host.a11yEnabled && nodes.length > 0 ? '-1' : '0'}
        aria-label=${containerName(host, nodes.length)}
        aria-readonly=${host.readOnly ? 'true' : nothing}
        viewBox=${`0 0 ${host.viewport.width} ${host.viewport.height}`}
        @click=${host.handleSurfaceClickEvent}
        @dblclick=${(e: MouseEvent) => emitPointerEvent(host, 'item-double-click', e)}
        @contextmenu=${host.handleSurfaceContextMenuEvent}
        @pointerover=${host.handleSurfaceOverEvent}
        @pointerout=${host.handleSurfaceOutEvent}
        @focusin=${(e: FocusEvent) => setHoverTarget(host, e.target as Element, e, 'keyboard')}
        @focusout=${(e: FocusEvent) => setHoverTarget(host, null, e, 'keyboard')}
        @pointerdown=${host.handlePointerDownEvent}
        @pointermove=${host.handlePointerMoveEvent}
        @pointerup=${host.handlePointerUpEvent}
        @pointercancel=${host.handlePointerUpEvent}
        @wheel=${host.onWheel}
        @keydown=${host.handleKeyDownEvent}
        @keyup=${host.onKeyUp}
        style=${
          host.background === 'plain'
            ? 'background-image:none'
            : host.adaptiveGrid
              ? `background-size:${Math.max(10, 20 * host.viewport.zoom)}px ${Math.max(10, 20 * host.viewport.zoom)}px`
              : ''
        }
      >
        <title>${host.label}</title>
        <g
          class=${`viewport-group${host.animationEnabled ? ' animate' : ''}`}
          style=${`transform:translate(${host.viewport.x}px, ${host.viewport.y}px) scale(${host.viewport.zoom});--war-diagram-motion-duration:${host.motionDuration}ms;--war-diagram-motion-easing:${host.motionEasing}`}
        >
          ${host.canvasMode === 'bounded' ? renderPages(host, visible) : ''}
          ${host.connectorLayer === 'above' ? nothing : connectors.map((connector) => renderConnector(host, connector, nodeById, parallel))}
          <defs>${[...defs.values()].map((entry) => entry.template)}</defs>
          <g role="listbox" aria-label="Nodes" aria-multiselectable=${host.selectionMode === 'multiple' ? 'true' : 'false'}>${drawnNodes}</g> ${host.connectorLayer === 'above' ? connectors.map((connector) => renderConnector(host, connector, nodeById, parallel)) : nothing} ${findOverlay(host)} ${renderEdgeHandles(host, nodeById)}
          ${renderEffect(host)}
          ${renderTransform(host)}
          ${host.connectPreview ? svg`<path class=${`er-preview${host.connectPreview.valid ? '' : ' invalid'}`} d=${`M${host.connectPreview.from.x} ${host.connectPreview.from.y}L${host.connectPreview.to.x} ${host.connectPreview.to.y}`}></path>` : ''}
        </g>
      </svg>`;
}

/** Renders the tooltip, read-only badge and screen reader announcements. */
function renderAnnouncements(host: DiagramHost, visible: DiagramRectLike) {
  return html`
      <span class="sr-only" aria-live="polite">${host.findAnnouncement}</span>
      <span class="sr-only" aria-live="polite">${host.a11yAnnouncement}</span>
      ${host.tooltip ? html`<div class="tooltip" id="war-diagram-tooltip" role="tooltip" style=${`left:${host.tooltip.x}px;top:${host.tooltip.y}px`}>${host.tooltip.text}</div>` : nothing}
      ${host.readOnly ? html`<span class="read-only-badge" part="read-only">View only</span>` : nothing}
      <span class="sr-only" role="status" aria-live="polite"
        >${host.selectionAnnouncement}</span
      >
      <span class="sr-only" aria-live="polite"
        >Visible area ${Math.round(visible.x)}, ${Math.round(visible.y)}</span
      >
  `;
}

/** Executes render for WarDiagram. */
export function render(host: DiagramHost) {
  const groups = groupLayout(host);
  const nodes = groups.nodes.filter((n) => !groups.hidden.has(n.id));
  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  host.groupCounts = groups.descendantCount;
  host.entryNow = host.a11yEnabled ? entryItem(host) : undefined;
  if (host.a11yEnabled && host.a11yConnectionCounts) countConnections(host);
  const visible = getDiagramVisibleRect(host.viewport);
  const contentBounds = host.getContentBounds() ?? visible;
  const allConnectors = host.model.connectors.filter(
    (c) => !groups.hidden.has(c.source.nodeId) && !groups.hidden.has(c.target.nodeId),
  );
  const { renderedNodes, connectors, shown } = setRendered(host, nodes, allConnectors);
  const renderedIds = new Set(renderedNodes.map((node) => node.id));
  const parallel = groupDiagramParallelConnectors(allConnectors);
  const defs = new Map<string, { id: string; template: TemplateResult }>();
  const drawnNodes = renderNodes(host, renderedNodes, defs);
  const offscreenNodes = nodes.filter((node) => !renderedIds.has(node.id) && shown.has(node.id));
  return html`
    <section
      class=${`frame${host.themeTransition ? ' theme-animate' : ''}${host.highContrastActive ? ' high-contrast' : ''}${host.findIds.length && host.searchDimNonMatches ? ' finding-dim' : ''}`}
      style=${`--war-diagram-find-dim:${host.searchDimOpacity}`}
      aria-label=${host.label}
      @keydown=${host.handleFrameKeyDownEvent}
      @focusin=${host.onFrameFocusIn}
      @focusout=${host.onFrameFocusOut}
    >
      ${renderFindBar(host)}
      ${renderDiagramToolbar(host)}
      ${renderSurface(host, { nodes, nodeById, drawnNodes, defs, connectors, parallel, visible })}
      ${renderEditor(host)}
      ${host.showScrollbars ? renderScrollbars(host, contentBounds) : ''}
      ${host.showMinimap && nodes.length > 0 ? renderMinimap(host, nodes, contentBounds, visible) : ''}
      ${offscreenNodes.length > 0 ? renderOffscreenNodes(host, offscreenNodes) : ''}
      ${renderAnnouncements(host, visible)}
    </section>
  `;
}
