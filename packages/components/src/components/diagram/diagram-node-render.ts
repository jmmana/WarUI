import { ER_HEADER_HEIGHT,ER_ROW_HEIGHT,erColumnsOf as erColumnsOfNode,erPortPoint } from '@warlockcode/warui-core/diagram/er';
import { diagramLabelAccessibility,diagramNodeLabels,estimateDiagramLabelWidth,placeDiagramLabel } from '@warlockcode/warui-core/diagram/labels';
import type { DiagramNode } from '@warlockcode/warui-core/diagram/model';
import { nothing,svg } from 'lit';
import { guard } from 'lit/directives/guard.js';
import { badgeOffset,badgeWidth,nodeLabel } from './diagram-constants.js';
import type { DiagramHost } from './diagram-host.js';
import { userMaySelect } from './diagram-connector-selection.js';
import { findClass } from './diagram-find.js';
import { getItemName, getConnectionsText } from './diagram-focus-navigation.js';
import { tabStop } from './diagram-groups-toolbar.js';
import { handleNodeKeyDown } from './diagram-node-keyboard.js';
import { setNodeState } from './diagram-node-styles.js';
import { selectedEdgeId } from './diagram-options-layout.js';

/** Executes renderEdgeHandles for WarDiagram. */
export function renderEdgeHandles(host: DiagramHost, nodeById: Map<string, DiagramNode>) {
  const connector = host.model.connectors.find(
    (c) => c.id === selectedEdgeId(host),
  );
  const source = connector && nodeById.get(connector.source.nodeId);
  const target = connector && nodeById.get(connector.target.nodeId);
  if (!connector || !source || !target) return '';
  const a = erPortPoint(source, connector.source.portId);
  const b = erPortPoint(target, connector.target.portId);
  return svg`<circle class="er-handle" data-end="source" cx=${a.x} cy=${a.y} r="7"></circle><circle class="er-handle" data-end="target" cx=${b.x} cy=${b.y} r="7"></circle>`;
}

/** Executes renderNodeLabels for WarDiagram. */
export function renderNodeLabels(host: DiagramHost, node: DiagramNode, relative: boolean) {
  const labels = node.labels?.length
    ? diagramNodeLabels(node).filter((l) => l.visible !== false)
    : [];
  if (!labels.length) return nothing;
  return svg`<g class="node-labels" aria-hidden="true" transform=${relative ? `translate(${-node.x} ${-node.y})` : nothing}>
    ${labels.map((label) => {
      const at = placeDiagramLabel(node, label);
      const size = label.style?.fontSize ?? 11;
      const width = estimateDiagramLabelWidth(label);
      const left =
        at.textAnchor === 'start' ? at.x - 5 : at.textAnchor === 'end' ? at.x + 5 - width : at.x - width / 2;
      const top = at.baseline === 'hanging' ? at.y - 3 : at.baseline === 'middle' ? at.y - size / 2 - 3 : at.y - size - 3;
      return svg`<g class="node-label-extra" data-label-id=${label.id}>
        ${label.style?.background ? svg`<rect x=${left} y=${top} width=${width} height=${size + 6} rx="4" fill=${label.style.background}></rect>` : nothing}
        <text x=${at.textAnchor === 'start' ? at.x : at.textAnchor === 'end' ? at.x : at.x} y=${label.style?.background ? top + (size + 6) / 2 : at.y} text-anchor=${at.textAnchor} dominant-baseline=${label.style?.background ? 'middle' : at.baseline} font-size=${size} font-weight=${label.style?.fontWeight ?? nothing} fill=${label.style?.color ?? 'currentColor'}>${label.text}</text>
      </g>`;
    })}
  </g>`;
}

/** The name, description and role of a drawn table. */
function getTableTexts(host: DiagramHost, node: DiagramNode, count: number) {
  const { extras } = host;
  const own = diagramLabelAccessibility(node);
  const columns = extras.getText('table.columns', `${count} ${count === 1 ? 'column' : 'columns'}`, { count });
  const role = host.a11yNodeRoleDescription || extras.getText('table.role', 'table');
  if (!host.a11yEnabled) {
    const name = own.name ?? nodeLabel(node);
    const label = `${extras.getText('table.name', `Table ${name}`, { name })}, ${columns}`;
    return { label, description: own.description, role };
  }
  const links = host.connectionCounts.get(node.id);
  const connections = host.a11yConnectionCounts
    ? `. ${getConnectionsText(host, links?.in ?? 0, links?.out ?? 0)}`
    : '';
  return { label: getItemName(host, 'node', node.id, node).name, description: `${columns}${connections}`, role };
}

/** The short marks drawn before the name of a column. */
function getColumnBadges(column: ReturnType<typeof erColumnsOfNode>[number]): string[] {
  return [column.pk ? 'PK' : '', column.fk ? 'FK' : '', column.unique ? 'UQ' : '', column.nullable ? 'NULL' : ''].filter(Boolean);
}

/** Executes renderErTable for WarDiagram. */
export function renderErTable(host: DiagramHost, node: DiagramNode) {
  const columns = erColumnsOfNode(node);
  const selected = host.selectedIds.includes(node.id);
  // Panning re-renders the same tables: the subtree is only diffed when
  // something it draws changed.
  const counts = host.connectionCounts.get(node.id);
  const key = [
    node.x, node.y, node.width, node.height, selected, host.connecting !== undefined,
    findClass(host, node.id), tabStop(host, node.id), host.a11yEnabled,
    host.a11yConnectionCounts, host.a11yNodeRoleDescription, counts?.in, counts?.out,
    host.a11yEnabled ? getItemName(host, 'node', node.id, node).name : '',
    JSON.stringify(node.data), JSON.stringify(node.ports), JSON.stringify(node.labels), host.tooltip?.nodeId === node.id && !host.tooltip.connectorId,
    host.extras.textsReady, host.locale, JSON.stringify(host.messages),
  ].join('|');
  // The texts are a default argument so that they are built only when the table is drawn again.
  return guard([key], (texts = getTableTexts(host, node, columns.length)) => svg`<g class=${`diagram-node er-node${host.connecting ? ' connecting' : ''}${findClass(host, node.id)}`} data-node-id=${node.id}
      role="option" tabindex=${tabStop(host, node.id)} aria-selected=${selected ? 'true' : 'false'}
      aria-label=${texts.label}
      aria-description=${texts.description ?? nothing}
      aria-roledescription=${texts.role}
      aria-describedby=${host.tooltip?.nodeId === node.id && !host.tooltip.connectorId ? 'war-diagram-tooltip' : nothing}
      @focus=${() => setNodeState(host, 'focusedId', node.id)}
      @blur=${() => setNodeState(host, 'focusedId', undefined)}
      @click=${(event: MouseEvent) => handleNodeClick(host, node.id, event)}
      @keydown=${(event: KeyboardEvent) => handleNodeKeyDown(host, node.id, event)}>
    <rect part="node" class=${`er-table${selected ? ' selected' : ''}`} x=${node.x} y=${node.y} width=${node.width} height=${node.height} rx="6"></rect>
    <path class="er-header" d=${`M${node.x} ${node.y + ER_HEADER_HEIGHT}V${node.y + 6}a6 6 0 0 1 6 -6H${node.x + node.width - 6}a6 6 0 0 1 6 6V${node.y + ER_HEADER_HEIGHT}Z`}></path>
    <rect class="er-title-hit" x=${node.x} y=${node.y} width=${node.width} height=${ER_HEADER_HEIGHT} fill="transparent"></rect>
    <text class="er-title" x=${node.x + 12} y=${node.y + ER_HEADER_HEIGHT / 2}>${nodeLabel(node)}</text>
    ${columns.map((c, i) => {
      const y = node.y + ER_HEADER_HEIGHT + i * ER_ROW_HEIGHT;
      const tags = getColumnBadges(c);
      return svg`<g class="er-row" data-column-id=${c.id}>
        <rect class="er-row-hit" x=${node.x} y=${y} width=${node.width} height=${ER_ROW_HEIGHT} fill="transparent"></rect>
        ${i > 0 ? svg`<line class="er-row-line" x1=${node.x} x2=${node.x + node.width} y1=${y} y2=${y}></line>` : ''}
        ${tags.map((t, k) => svg`<rect class="er-badge" x=${node.x + 8 + badgeOffset(tags, k)} y=${y + 6} width=${badgeWidth(t)} height="14" rx="3"></rect><text class="er-badge-text" x=${node.x + 8 + badgeOffset(tags, k) + badgeWidth(t) / 2} y=${y + 13.5}>${t}</text>`)}
        <text class="er-cell" x=${node.x + 12 + badgeOffset(tags, tags.length)} y=${y + ER_ROW_HEIGHT / 2}>${c.name}</text>
        ${host.showTypes ? svg`<text class="er-type" x=${node.x + node.width - 12} y=${y + ER_ROW_HEIGHT / 2}>${c.type}</text>` : nothing}
      </g>`;
    })}
    <rect class="er-resize" x=${node.x + node.width - 4} y=${node.y + ER_HEADER_HEIGHT} width="8" height=${Math.max(0, node.height - ER_HEADER_HEIGHT)}></rect>
    ${renderNodeLabels(host, node, false)}
    ${(node.ports ?? []).map((p) => svg`<circle class="er-port" data-port-id=${p.id} cx=${node.x + p.x} cy=${node.y + p.y} r="5" role="presentation"></circle>`)}
  </g>`);
}

/** Executes onNodeClick for WarDiagram. */
export function handleNodeClick(host: DiagramHost, id: string, event: MouseEvent): void {
  if (Math.abs(event.timeStamp - host.pointerSelectedAt) < 500) return;
  setNode(host, id, event);
}

/** Executes selectNode for WarDiagram. */
export function setNode(host: DiagramHost, id: string, event: MouseEvent | KeyboardEvent): void {
  if (!userMaySelect(host, id)) return;
  const source = event.type === 'keydown' ? 'keyboard' : 'user';
  if (event.shiftKey && host.selectionMode === 'multiple') {
    host.commitSelection(
      host.selectedIds.includes(id)
        ? host.selectedIds.filter((selectedId) => selectedId !== id)
        : [...host.selectedIds, id],
      host.selectedConnectorIds,
      source,
    );
  } else host.commitSelection([id], [], source);
}
