import type { DiagramDecoratorGeometry,DiagramRoute } from '@warlockcode/warui-core/diagram/edges';
import { getDiagramPointAlongRoute,resolveDiagramDash } from '@warlockcode/warui-core/diagram/edges';
import { DEFAULT_DIAGRAM_LAYER } from '@warlockcode/warui-core/diagram/layers';
import type { DiagramConnector,DiagramNode,DiagramRect } from '@warlockcode/warui-core/diagram/model';
import type { DiagramNodeInput } from '@warlockcode/warui-core/diagram/shapes';
import { sanitizeDiagramPaint } from '@warlockcode/warui-core/diagram/style';
import { nothing,svg } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { nodeLabel } from './diagram-constants.js';
import { getBlendCode } from './connector-blend-loader.js';
import type { DiagramHost } from './diagram-host.js';
import type { DiagramPointerTarget } from './pointer-target.js';
import { userMaySelect, computeConnectorLayout } from './diagram-connector-selection.js';
import { findLinkClass } from './diagram-find.js';
import { onItemArrow, getItemName } from './diagram-focus-navigation.js';
import { tabStop } from './diagram-groups-toolbar.js';
import { completeNode } from './diagram-node-styles.js';
import { openEditor, motionAllowed } from './diagram-table-editor.js';

/** Renders one end decorator (arrow, diamond...) of a connector. */
function renderConnectorDecorator(
  geometry: DiagramDecoratorGeometry | undefined,
  end: DiagramRoute['source'],
  name: string,
  style: NonNullable<DiagramConnector['style']>,
  width: number,
) {
  if (!geometry) return nothing;
  const own: Record<string, string> = {};
  if (style.strokeWidth !== undefined) own['stroke-width'] = String(width);
  const fill = sanitizeDiagramPaint(geometry.fillColor);
  const stroke = sanitizeDiagramPaint(geometry.strokeColor);
  if (fill && geometry.fill !== 'none') own.fill = fill;
  if (stroke) own.stroke = stroke;
  return svg`<path class=${`connector-decorator fill-${geometry.fill}`} data-decorator=${name} data-shape=${geometry.shape} d=${geometry.path} transform=${`translate(${end.x} ${end.y}) rotate(${(end.angle * 180) / Math.PI})`} style=${styleMap(own)}></path>`;
}

/** Renders the text labels placed along a connector route. */
function renderConnectorLabels(labels: DiagramConnector['labels'], route: DiagramRoute) {
  return (labels ?? []).map((label) => {
    if (typeof label?.text !== 'string') return nothing;
    const at = getDiagramPointAlongRoute(route, label.position ?? 0.5);
    const offset =
      typeof label.offset === 'number' && Number.isFinite(label.offset)
        ? label.offset
        : 0;
    const x = at.x - Math.sin(at.angle) * offset;
    const y = at.y + Math.cos(at.angle) * offset;
    let degrees = (at.angle * 180) / Math.PI;
    // Rotated text is kept the right way up.
    if (degrees > 90 || degrees < -90) degrees += 180;
    return svg`<text part="connector-label" class=${`connector-label${label.background === false ? '' : ' halo'}`} x=${x} y=${y} transform=${label.rotate ? `rotate(${degrees} ${x} ${y})` : nothing}>${label.text}</text>`;
  });
}

/** What a screen reader calls a connector; the published default word is translated. */
function getConnectorRole(host: DiagramHost): string {
  const own = host.a11yEdgeRoleDescription;
  return own && own !== 'connector' ? own : host.extras.getText('connector.role', 'connector');
}

/** Builds the line and group inline styles of a connector. */
function connectorStyles(
  host: DiagramHost,
  style: NonNullable<DiagramConnector['style']>,
  width: number,
  selected: boolean,
  hover: boolean,
) {
  const line: Record<string, string> = {};
  if (style.strokeWidth !== undefined) line['stroke-width'] = String(width);
  const dash = resolveDiagramDash(
    style.dash,
    width,
    host.dashScaleWithStroke,
  );
  if (dash) line['stroke-dasharray'] = dash;
  if (['butt', 'round', 'square'].includes(style.lineCap as string))
    line['stroke-linecap'] = style.lineCap as string;
  const group: Record<string, string> = {};
  // Hover and selection colours come from the theme and win over the authored colour.
  const colour = sanitizeDiagramPaint(style.stroke);
  if (colour && !selected && !hover && !host.highContrastActive)
    group.color = colour;
  if (typeof style.opacity === 'number' && Number.isFinite(style.opacity))
    group.opacity = String(Math.max(0, Math.min(1, style.opacity)));
  return { line, group };
}

/** Executes renderConnector for WarDiagram. */
export function renderConnector(host: DiagramHost, connector: DiagramConnector, nodes: Map<string, DiagramNode>, parallel: Map<string, { index: number; count: number }>,) {
  const layout = computeConnectorLayout(host, connector, nodes, parallel);
  if (!layout) return nothing;
  const { merged, width, route, source, target } = layout;
  const style = merged.style ?? {};
  const selected = host.selectedConnectorIds.includes(connector.id);
  const hover = host.hoveredConnectorId === connector.id;
  const { line, group } = connectorStyles(host, style, width, selected, hover);
  const blend = style.strokeGradient && !selected && !hover && !host.highContrastActive
    ? getBlendCode(host)?.renderConnectorBlend(host, merged, route, source, target)
    : undefined;
  if (blend) line.stroke = blend.paint;
  const decorator = (geometry: DiagramDecoratorGeometry | undefined, end: DiagramRoute['source'], name: string) =>
    renderConnectorDecorator(geometry, end, name, style, width);
  const labels = renderConnectorLabels(merged.labels, route);
  const ends = { source: nodeLabel(source) || source.id, target: nodeLabel(target) || target.id };
  const name = host.extras.getText('connector.name', `Connector from ${ends.source} to ${ends.target}`, ends);
  const selectable = host.connectorsSelectable;
  // pathLength=1 only while drawing in: it would rescale every dash pattern into a solid line.
  const drawing = host.effect?.id === connector.id;
  return svg`
    <g
      class=${`diagram-connector${drawing ? ' drawing' : ''}${(connector.data?.animated === true || (host.animatedEdges && connector.data?.er === true)) && motionAllowed(host) ? ' flow' : ''}${findLinkClass(host, connector)}${selected ? ' selected' : ''}${hover ? ' hover' : ''}${selectable ? ' selectable' : ''}`}
      data-connector-id=${connector.id}
      data-route=${route.type}
      style=${styleMap(group)}
      role=${selectable ? 'button' : 'img'}
      tabindex=${selectable ? tabStop(host, connector.id) : nothing}
      aria-label=${host.a11yEnabled ? getItemName(host, 'edge', connector.id, connector).name : name}
      aria-roledescription=${getConnectorRole(host)}
      aria-describedby=${host.tooltip?.connectorId === connector.id ? 'war-diagram-tooltip' : nothing}
      aria-pressed=${selectable ? (selected ? 'true' : 'false') : nothing}
      @click=${(event: MouseEvent) => handleConnectorClick(host, connector.id, event)}
      @keydown=${(event: KeyboardEvent) => handleConnectorKeyDown(host, connector.id, event)}
      @pointerenter=${() => setHoveredConnector(host, connector.id)}
      @pointerleave=${() => setHoveredConnector(host, undefined)}
    >
      ${blend ? blend.defs : nothing}
      <path class="connector-hit" aria-hidden="true" d=${route.path} stroke-width=${Math.max(width, host.connectorHitWidth)}></path>
      <path part="connector" class="connector" pathLength=${drawing ? '1' : nothing} d=${route.path} style=${styleMap(line)}></path>
      ${decorator(layout.sourceDecorator, route.source, 'source')}
      ${decorator(layout.targetDecorator, route.target, 'target')}
      ${labels}
    </g>
  `;
}

/** Executes setHoveredConnector for WarDiagram. */
export function setHoveredConnector(host: DiagramHost, id: string | undefined): void {
  if (host.hoveredConnectorId === id) return;
  host.hoveredConnectorId = id;
  host.emit('connector-hover', { id: id ?? null });
}

/** Executes activateConnector for WarDiagram. */
export function handleActivateConnector(host: DiagramHost, id: string, add: boolean): void {
  host.emit('connector-click', { id });
  if (host.connectorsSelectable && userMaySelect(host))
    host.selectConnector(id, {
      add: add && host.selectionMode === 'multiple',
      source: 'user',
    });
  if (host.getConnector(id)?.data?.er === true && !add) {
    const at = host.lastPointerModel ?? { x: 0, y: 0 };
    openEditor(host, { kind: 'edge', id, x: at.x, y: at.y });
  }
}

/** Executes onConnectorClick for WarDiagram. */
export function handleConnectorClick(host: DiagramHost, id: string, event: MouseEvent): void {
  if (Math.abs(event.timeStamp - host.pointerSelectedAt) < 500) return;
  handleActivateConnector(host, id, event.shiftKey);
}

/** Executes onConnectorKeyDown for WarDiagram. */
export function handleConnectorKeyDown(host: DiagramHost, id: string, event: KeyboardEvent): void {
  if (onItemArrow(host, id, event)) return;
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  event.stopPropagation();
  handleActivateConnector(host, id, event.shiftKey);
}

/** Executes addNode for WarDiagram. */
export function createNode(host: DiagramHost, node: DiagramNodeInput): void {
  const complete = completeNode(host, node);
  if (host.activeLayer !== DEFAULT_DIAGRAM_LAYER && complete.data?.layer === undefined)
    complete.data = { ...complete.data, layer: host.activeLayer };
  host.model.addNode(complete);
  host.requestUpdate();
  host.emit('node-add', { id: node.id });
}

/** Executes getPageBounds for WarDiagram. */
export function getPageBounds(host: DiagramHost): DiagramRect {
  if (!host.autoExpandPages)
    return { x: 0, y: 0, width: host.canvasWidth, height: host.canvasHeight };
  const bounds = host.getContentBounds();
  const width =
    Number.isFinite(host.pageWidth) && host.pageWidth > 0
      ? host.pageWidth
      : 1200;
  const height =
    Number.isFinite(host.pageHeight) && host.pageHeight > 0
      ? host.pageHeight
      : 800;
  const columns = Math.min(
    100,
    Math.max(
      1,
      Math.ceil(
        Math.max(host.canvasWidth, (bounds?.x ?? 0) + (bounds?.width ?? 0)) /
          width,
      ),
    ),
  );
  const rows = Math.min(
    100,
    Math.max(
      1,
      Math.ceil(
        Math.max(
          host.canvasHeight,
          (bounds?.y ?? 0) + (bounds?.height ?? 0),
        ) / height,
      ),
    ),
  );
  return { x: 0, y: 0, width: columns * width, height: rows * height };
}

/** Executes targetItem for WarDiagram. */
export function targetItem(host: DiagramHost, t: DiagramPointerTarget): unknown {
  if (t.connectorId) return host.getConnector(t.connectorId);
  const node = t.nodeId ? host.model.getNode(t.nodeId) : undefined;
  if (t.portId) return node?.ports?.find((p) => p.id === t.portId);
  return node;
}
