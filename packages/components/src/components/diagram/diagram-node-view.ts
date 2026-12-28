import { ER_NODE_TYPE } from '@warlockcode/warui-core/diagram/er';
import { DIAGRAM_GROUP_HEADER } from '@warlockcode/warui-core/diagram/groups';
import { diagramLabelAccessibility } from '@warlockcode/warui-core/diagram/labels';
import type { DiagramNode } from '@warlockcode/warui-core/diagram/model';
import { getDiagramNodeGeometry } from '@warlockcode/warui-core/diagram/shapes';
import type { TemplateResult } from 'lit';
import { nothing,svg } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { nodeLabel } from './diagram-constants.js';
import type { DiagramHost } from './diagram-host.js';
import type { WarDiagram } from './war-diagram.js';
import { findClass } from './diagram-find.js';
import { getItemName, getItemDescription } from './diagram-focus-navigation.js';
import { tabStop } from './diagram-groups-toolbar.js';
import { handleNodeKeyDown } from './diagram-node-keyboard.js';
import { renderNodeMedia } from './diagram-node-paint.js';
import { renderNodeLabels, renderErTable, handleNodeClick } from './diagram-node-render.js';
import { setNodeState, loadShapeSet } from './diagram-node-styles.js';

/** Resolves the accessible name of a node. */
function getNodeAriaLabel(host: DiagramHost, node: DiagramNode): string | undefined {
  if (host.a11yEnabled) return getItemName(host, 'node', node.id, node).name;
  return (node.labels?.length ? diagramLabelAccessibility(node).name : undefined) ?? (nodeLabel(node) || node.id);
}

/** Resolves the accessible description of a node. */
function getNodeAriaDescription(host: DiagramHost, node: DiagramNode) {
  if (!host.a11yEnabled) return diagramLabelAccessibility(node).description ?? nothing;
  const named = getItemName(host, 'node', node.id, node);
  return getItemDescription(host, 'node', node.id, named.full, named.name) ?? nothing;
}

/** Renders the title, toggle and hidden count of a group node. */
function renderGroupContent(host: DiagramHost, node: DiagramNode, collapsed: boolean, hiddenCount: number) {
  return svg`<text class="node-label group-title" x="12" y=${collapsed ? node.height / 2 : DIAGRAM_GROUP_HEADER / 2}>${nodeLabel(node)}</text>
            <g class="group-toggle" data-group-toggle aria-hidden="true" transform=${`translate(${node.width - 22} ${(collapsed ? node.height : DIAGRAM_GROUP_HEADER) / 2})`}
              @click=${(event: MouseEvent) => { event.stopPropagation(); host.toggleGroup(node.id); }}
              @pointerdown=${(event: Event) => event.stopPropagation()}>
              <rect class="group-toggle-hit" x="-10" y="-10" width="20" height="20"></rect>
              <path class="group-chevron" d=${collapsed ? 'M-3 -5L3 0L-3 5' : 'M-5 -3L0 3L5 -3'}></path>
            </g>
            ${collapsed ? svg`<text class="group-count" x=${node.width - 36} y=${node.height / 2}>${hiddenCount}</text>` : nothing}`;
}

/** Renders the centred label text of a plain node. */
function renderNodeText(node: DiagramNode, region: { x: number; y: number; width: number; height: number }, label: string | undefined) {
  return svg`<text class="node-label" x=${region.x + region.width / 2} y=${region.y + region.height / 2} style=${styleMap(label ? { fill: label } : {})}>${nodeLabel(node)}</text>`;
}

/** Renders the decoration path of a node with the stroke minus clip and mask. */
function renderNodeDecoration(decoration: string, stroke: Record<string, string>) {
  return svg`<path class="node-decoration" d=${decoration} style=${styleMap(Object.fromEntries(Object.entries(stroke).filter(([name]) => name !== 'clip-path' && name !== 'mask' && name !== 'stroke-width')))}></path>`;
}

/** Builds the class list of a node element. */
function getNodeClassName(host: DiagramHost, node: DiagramNode, collapsed: boolean): string {
  const group = node.isGroup === true ? ` group-node${collapsed ? ' collapsed' : ''}${host.showGroupBorder ? '' : ' no-border'}` : '';
  return `diagram-node${group}${findClass(host, node.id)}`;
}

type NodePaint = ReturnType<DiagramHost['renderPaintedNode']>;

/** Renders the node outline path and, for offset strokes, its stroke path. */
function renderNodeShape(path: string, paint: NodePaint, selected: boolean) {
  const split = paint.alignment !== 'center';
  const classes = `${selected ? ' selected' : ''}${paint.patterned ? ' patterned' : ''}`;
  return svg`<path part="node" class=${`node${classes}`} d=${path} style=${styleMap(split ? { ...paint.shape, stroke: 'none' } : { ...paint.shape, ...paint.stroke })}></path>
      ${split ? svg`<path class=${`node-stroke${classes}`} d=${path} style=${styleMap(paint.stroke)}></path>` : nothing}`;
}

/** Renders the connection points of a node. */
function renderNodeAnchors(anchors: ReturnType<typeof getDiagramNodeGeometry>['anchors']) {
  return anchors.map(
    (anchor) =>
      svg`<circle part="anchor" class="anchor" data-anchor=${anchor.id} cx=${anchor.x} cy=${anchor.y} r="3.5"></circle>`,
  );
}

/** What a screen reader calls a node. */
function getRoleText(host: DiagramHost, isGroup: boolean, shape: string): string {
  if (isGroup) return host.extras.getText('node.group', 'group');
  return host.extras.getText('node.role', `${shape} node`, { shape });
}

/** Executes renderNode for WarDiagram. */
export function renderNode(host: DiagramHost, node: DiagramNode, index: number, defs: Map<string, { id: string; template: TemplateResult }>,) {
  if (node.type === ER_NODE_TYPE) {
    const tables = host.feature<typeof import('./features/er-tables.js')>('erTables');
    return renderErTable(host, tables ? tables.resolveShownNode(host, node) : node);
  }
  const geometry = getDiagramNodeGeometry(node, (host.constructor as unknown as typeof WarDiagram).shapes);
  if (geometry.pending) loadShapeSet(host, geometry.pending);
  const region = geometry.textRegion;
  const selected = host.selectedIds.includes(node.id);
  const paint = host.renderPaintedNode(node, geometry.path, index, defs);
  const isGroup = node.isGroup === true;
  const collapsed = isGroup && node.collapsed === true;
  const hiddenCount = host.groupCounts.get(node.id) ?? 0;
  return svg`
    <g
      class=${getNodeClassName(host, node, collapsed)}
      data-node-id=${node.id}
      data-shape=${geometry.shape}
      transform=${`translate(${node.x} ${node.y})${node.rotation ? ` rotate(${node.rotation} ${node.width / 2} ${node.height / 2})` : ''}`}
      style=${styleMap(paint.group)}
      role="option"
      tabindex=${tabStop(host, node.id)}
      aria-label=${getNodeAriaLabel(host, node)}
      aria-description=${getNodeAriaDescription(host, node)}
      aria-roledescription=${host.a11yNodeRoleDescription || getRoleText(host, isGroup, geometry.shape)}
      aria-expanded=${isGroup ? (collapsed ? 'false' : 'true') : nothing}
      aria-describedby=${host.tooltip?.nodeId === node.id && !host.tooltip.connectorId ? 'war-diagram-tooltip' : nothing}
      aria-selected=${selected ? 'true' : 'false'}
      aria-disabled=${node.disabled ? 'true' : nothing}
      @click=${(event: MouseEvent) => handleNodeClick(host, node.id, event)}
      @keydown=${(event: KeyboardEvent) => handleNodeKeyDown(host, node.id, event)}
      @pointerenter=${() => setNodeState(host, 'hoveredId', node.id)}
      @pointerleave=${() => setNodeState(host, 'hoveredId', undefined)}
      @focus=${() => setNodeState(host, 'focusedId', node.id)}
      @blur=${() => setNodeState(host, 'focusedId', undefined)}
    >
      ${renderNodeShape(geometry.path, paint, selected)}
      ${geometry.decoration ? renderNodeDecoration(geometry.decoration, paint.stroke) : nothing}
      ${isGroup ? renderGroupContent(host, node, collapsed, hiddenCount) : renderNodeText(node, region, paint.label)}
      ${renderNodeMedia(host, node)}
      ${renderNodeLabels(host, node, true)}
      ${host.showAnchors ? renderNodeAnchors(geometry.anchors) : nothing}
    </g>
  `;
}
