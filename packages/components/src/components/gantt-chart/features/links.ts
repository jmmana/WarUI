/** Dependency lines (loaded when there are dependencies). */
import { css, html, nothing, svg } from 'lit';
import {
  getDiagramPolylinePath,
  routeDiagramOrthogonal,
} from '@warlockcode/warui-core/diagram/edges';
import type { GanttLink } from '@warlockcode/warui-core/gantt/graph';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { getGraph } from '../gantt-graph.js';
import { getRows } from '../gantt-state.js';
import type { WarGanttDependency } from '../gantt-types.js';
import { computePlace, type GanttView } from '../gantt-view.js';
import type { WarGanttChart } from '../war-gantt-chart.js';

export const styles = css`
  .links {
    position: absolute;
    inset-block-start: 0;
    z-index: 2;
    overflow: hidden;
    pointer-events: none;
    fill: none;
    stroke: var(--war-gantt-link-color, var(--war-color-on-surface));
  }
  .links.rtl {
    scale: -1 1;
  }
  .link {
    stroke-width: 1.5;
    opacity: 0.6;
  }
  .hit {
    stroke: transparent;
    stroke-width: 10;
    pointer-events: stroke;
    cursor: pointer;
    outline: none;
  }
  .arrow {
    stroke: none;
    fill: var(--war-gantt-link-color, var(--war-color-on-surface));
    opacity: 0.8;
  }
  .critical {
    stroke: var(--war-gantt-critical-color, var(--war-color-danger));
    stroke-width: 2.5;
    opacity: 1;
  }
  .selected,
  .hit:focus + .link {
    stroke: var(--war-color-primary);
    stroke-width: 3;
    opacity: 1;
  }
`;

/** Accepted links that end at a task. */
export function getIncoming(
  host: WarGanttChart,
  node: GanttNode,
): readonly GanttLink[] {
  return getGraph(host).incoming.get(node.id) ?? [];
}

/** True when a dependency is left out of the chart. */
export function isRejected(
  host: WarGanttChart,
  dependency: WarGanttDependency,
): boolean {
  return getGraph(host).rejected.includes(dependency);
}

/** The row a task shows on: its own, or that of the closed summary that holds it. */
function getShownRow(view: GanttView, node: GanttNode) {
  const { index } = getRows(view.host);
  let shown: GanttNode | undefined = node;
  while (shown && !index.has(shown)) shown = shown.parent;
  return shown && { node: shown, at: index.get(shown)! };
}

/** The line and arrow head of one link. */
function computeRoute(
  view: GanttView,
  link: GanttLink,
  from: { node: GanttNode; at: number },
  to: { node: GanttNode; at: number },
) {
  const { rowHeight, draft } = view.host;
  const edge = (row: { node: GanttNode; at: number }, side: string) => {
    const span = draft?.id === row.node.id ? draft : row.node;
    const { x, width } = computePlace(view, span.start, span.end);
    const pad = row.node.type === 'milestone' ? 8 : 0;
    return {
      x: side === 'S' ? x - pad : x + width + pad,
      y: row.at * rowHeight + rowHeight / 2,
    };
  };
  const [a, b] = [edge(from, link.type[0]!), edge(to, link.type[1]!)];
  const points = routeDiagramOrthogonal(
    a,
    link.type[0] === 'F' ? 'right' : 'left',
    b,
    link.type[1] === 'S' ? 'left' : 'right',
    10,
  );
  const tip = link.type[1] === 'S' ? -6 : 6;
  return {
    path: getDiagramPolylinePath(points, 4),
    head: `${b.x},${b.y} ${b.x + tip},${b.y - 4} ${b.x + tip},${b.y + 4}`,
  };
}

/** One dependency, drawn and clickable. */
function renderLink(
  view: GanttView,
  link: GanttLink,
  first: number,
  last: number,
) {
  const from = getShownRow(view, link.from);
  const to = getShownRow(view, link.to);
  if (!from || !to || from.node === to.node) return nothing;
  if (Math.max(from.at, to.at) < first || Math.min(from.at, to.at) >= last)
    return nothing;
  if (!link.from.dated || !link.to.dated) return nothing;
  const { host } = view;
  const { path, head } = computeRoute(view, link, from, to);
  const critical = host.critical?.critical;
  const isCritical = critical?.has(link.from.id) && critical.has(link.to.id);
  const isSelected = host.getEditor()?.isSelected(link.dependency);
  const name = `link ${isCritical ? 'critical' : ''} ${isSelected ? 'selected' : ''}`;
  const key = `${link.from.id}\u0000${link.to.id}`;
  return svg`${
    host.readonly
      ? nothing
      : svg`<path class="hit" d=${path} data-link=${key} tabindex="-1"></path>`
  }<path class=${name} part=${name} d=${path}></path>
    <polygon class="arrow" points=${head}></polygon>`;
}

/** The lines of the links that cross the rows in view. */
export function render(
  host: WarGanttChart,
  view: GanttView,
  first: number,
  last: number,
) {
  const height = getRows(host).rows.length * host.rowHeight;
  return html`<svg
    class="links ${view.rtl ? 'rtl' : ''}"
    aria-hidden="true"
    width=${view.layout.width}
    height=${height}
    style="inset-inline-start:${view.tableWidth}px"
  >
    ${getGraph(host).links.map((link) => renderLink(view, link, first, last))}
  </svg>`;
}
