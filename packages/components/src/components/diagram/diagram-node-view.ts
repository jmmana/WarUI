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

/** Resolves the accessible name of a node. */
function nodeAriaLabel(host: DiagramHost, node: DiagramNode): string | undefined {
  if (host.a11yEnabled) return host.itemName('node', node.id, node).name;
  return (node.labels?.length ? diagramLabelAccessibility(node).name : undefined) ?? (nodeLabel(node) || node.id);
}

/** Resolves the accessible description of a node. */
function nodeAriaDescription(host: DiagramHost, node: DiagramNode) {
  if (!host.a11yEnabled) return diagramLabelAccessibility(node).description ?? nothing;
  const named = host.itemName('node', node.id, node);
  return host.itemDescription('node', node.id, named.full, named.name) ?? nothing;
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
function nodeClassName(host: DiagramHost, node: DiagramNode, collapsed: boolean): string {
  const group = node.isGroup === true ? ` group-node${collapsed ? ' collapsed' : ''}${host.showGroupBorder ? '' : ' no-border'}` : '';
  return `diagram-node${group}${host.findClass(node.id)}`;
}

type NodePaint = ReturnType<DiagramHost['paintNode']>;

/** Renders the node outline path and, for offset strokes, its stroke path. */
function renderNodeShape(path: string, paint: NodePaint, selected: boolean) {
  const split = paint.alignment !== 'center';
  const classes = `${selected ? ' selected' : ''}${paint.patterned ? ' patterned' : ''}`;
  return svg`<path part="node" class=${`node${classes}`} d=${path} style=${styleMap(split ? { ...paint.shape, stroke: 'none' } : { ...paint.shape, ...paint.stroke })}></path>
      ${split ? svg`<path class=${`node-stroke${classes}`} d=${path} style=${styleMap(paint.stroke)}></path>` : nothing}`;
}

/** Executes renderNode for WarDiagram. */
export function renderNode(host: DiagramHost, node: DiagramNode, index: number, defs: Map<string, { id: string; template: TemplateResult }>,) {
  if (node.type === ER_NODE_TYPE) return host.renderErTable(node);
  const geometry = getDiagramNodeGeometry(node, (host.constructor as unknown as typeof WarDiagram).shapes);
  if (geometry.pending) host.loadShapeSet(geometry.pending);
  const region = geometry.textRegion;
  const selected = host.selectedIds.includes(node.id);
  const paint = host.paintNode(node, geometry.path, index, defs);
  const isGroup = node.isGroup === true;
  const collapsed = isGroup && node.collapsed === true;
  const hiddenCount = host.groupCounts.get(node.id) ?? 0;
  return svg`
    <g
      class=${nodeClassName(host, node, collapsed)}
      data-node-id=${node.id}
      data-shape=${geometry.shape}
      transform=${`translate(${node.x} ${node.y})${node.rotation ? ` rotate(${node.rotation} ${node.width / 2} ${node.height / 2})` : ''}`}
      style=${styleMap(paint.group)}
      role="option"
      tabindex=${host.tabStop(node.id)}
      aria-label=${nodeAriaLabel(host, node)}
      aria-description=${nodeAriaDescription(host, node)}
      aria-roledescription=${host.a11yNodeRoleDescription || (isGroup ? 'group' : `${geometry.shape} node`)}
      aria-expanded=${isGroup ? (collapsed ? 'false' : 'true') : nothing}
      aria-describedby=${host.tooltip?.nodeId === node.id && !host.tooltip.connectorId ? 'war-diagram-tooltip' : nothing}
      aria-selected=${selected ? 'true' : 'false'}
      aria-disabled=${node.disabled ? 'true' : nothing}
      @click=${(event: MouseEvent) => host.onNodeClick(node.id, event)}
      @keydown=${(event: KeyboardEvent) => host.onNodeKeyDown(node.id, event)}
      @pointerenter=${() => host.setNodeState('hoveredId', node.id)}
      @pointerleave=${() => host.setNodeState('hoveredId', undefined)}
      @focus=${() => host.setNodeState('focusedId', node.id)}
      @blur=${() => host.setNodeState('focusedId', undefined)}
    >
      ${renderNodeShape(geometry.path, paint, selected)}
      ${geometry.decoration ? renderNodeDecoration(geometry.decoration, paint.stroke) : nothing}
      ${isGroup ? renderGroupContent(host, node, collapsed, hiddenCount) : renderNodeText(node, region, paint.label)}
      ${host.renderNodeMedia(node)}
      ${host.renderNodeLabels(node, true)}
      ${
        host.showAnchors
          ? geometry.anchors.map(
              (anchor) =>
                svg`<circle part="anchor" class="anchor" data-anchor=${anchor.id} cx=${anchor.x} cy=${anchor.y} r="3.5"></circle>`,
            )
          : nothing
      }
    </g>
  `;
}
