/** Dependency lines (loaded when there are dependencies). */
import { css, html, nothing, svg } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import {
  getDiagramPolylinePath,
  routeDiagramOrthogonal,
} from '@warlockcode/warui-core/diagram/edges';
import {
  readLinkType,
  type GanttLink,
} from '@warlockcode/warui-core/gantt/graph';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { getGraph } from '../gantt-graph.js';
import { getCyclePath } from '../gantt-link-cycle.js';
import { renderLagLabel } from '../gantt-link-label.js';
import { getLinkId } from '../gantt-link-id.js';
import { getData, getRows } from '../gantt-state.js';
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
  @media (forced-colors: active) {
    .links {
      stroke: CanvasText;
    }
    .arrow {
      fill: CanvasText;
    }
    .link.critical {
      stroke: CanvasText;
      stroke-width: 3.5;
    }
    .link.selected {
      stroke: Highlight;
    }
  }
  .lag {
    stroke: var(--war-color-surface);
    stroke-width: 3;
    paint-order: stroke;
    fill: var(--war-color-on-surface);
    font-size: 0.6875rem;
    text-anchor: middle;
    dominant-baseline: central;
  }
  /* The drawing is mirrored from right to left; its words are not. */
  .rtl .lag {
    transform-box: fill-box;
    transform-origin: center;
    scale: -1 1;
  }
  .link.cycle {
    stroke: var(--war-color-danger);
    stroke-dasharray: 6 3;
    opacity: 1;
  }
  .link-menu {
    position: absolute;
    z-index: 6;
    padding: 4px;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm, 4px);
    background: var(--war-color-surface);
  }
  .link-menu button {
    min-block-size: 32px;
    padding-inline: 10px;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .link-band {
    position: absolute;
    z-index: 6;
    transform-origin: 0 0;
    border-block-start: 2px dashed var(--war-color-primary);
    pointer-events: none;
  }
  .selected {
    stroke: var(--war-color-primary);
    stroke-width: 3;
    opacity: 1;
  }
`;

export {
  applyLinkAddition,
  applyLinkRemoval,
  applyLinkUpdate,
  applySelection,
  applyStep,
  createController,
  setSelectedLink,
} from '../gantt-link-actions.js';
export { getLinkId };
export { applyBatch } from '../gantt-link-commit.js';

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
    points,
    path: getDiagramPolylinePath(points, 4),
    head: `${b.x},${b.y} ${b.x + tip},${b.y - 4} ${b.x + tip},${b.y + 4}`,
  };
}

interface ShownLink {
  link: GanttLink;
  from: { node: GanttNode; at: number };
  to: { node: GanttNode; at: number };
}

/** The left-out dependencies that close a loop, drawn all the same. */
function getLoops(
  host: WarGanttChart,
  drawn: readonly GanttLink[],
  rejected: readonly WarGanttDependency[],
): (GanttLink & { isLoop: true })[] {
  const { model } = getData(host);
  const kept = drawn.map((link) => link.dependency);
  const seen = new Set<string>();
  return rejected.flatMap((dependency) => {
    const from = model.byId.get(String(dependency.from));
    const to = model.byId.get(String(dependency.to));
    const key = JSON.stringify([from?.id, to?.id]);
    if (!from || !to || from === to || seen.has(key)) return [];
    if (!getCyclePath(model, kept, from.id, to.id)) return [];
    seen.add(key);
    const type = readLinkType(dependency.type) ?? 'FS';
    return [{ dependency, from, to, type, lag: 0, isLoop: true as const }];
  });
}

/** True when a link is a step of the loop being shown. */
function isOnPath(host: WarGanttChart, link: GanttLink): boolean {
  const path = host.cyclePath ?? [];
  return path.some(
    (id, at) => id === link.from.id && path[at + 1] === link.to.id,
  );
}

/** The links whose lines cross the rows `first` to `last`. */
function getShownLinks(
  view: GanttView,
  first: number,
  last: number,
): ShownLink[] {
  const shown: ShownLink[] = [];
  const { links, rejected } = getGraph(view.host);
  const loops = view.host.allowCycles
    ? getLoops(view.host, links, rejected)
    : [];
  for (const link of [...links, ...loops]) {
    if (!link.from.dated || !link.to.dated) continue;
    const from = getShownRow(view, link.from);
    const to = getShownRow(view, link.to);
    if (!from || !to || from.node === to.node) continue;
    if (Math.max(from.at, to.at) < first || Math.min(from.at, to.at) >= last)
      continue;
    shown.push({ link, from, to });
  }
  return shown;
}

/** One dependency, drawn and clickable. */
function renderLink(view: GanttView, { link, from, to }: ShownLink) {
  const { host } = view;
  const { path, head, points } = computeRoute(view, link, from, to);
  const critical = host.critical?.critical;
  const isCritical = critical?.has(link.from.id) && critical.has(link.to.id);
  const id = getLinkId(host, link.dependency);
  const isSelected = host.linkSelection && host.selectedLinkId === id;
  const isLoop = 'isLoop' in link || isOnPath(host, link);
  const name = `link ${isCritical ? 'critical' : ''} ${isSelected ? 'selected' : ''} ${isLoop ? 'cycle' : ''}`;
  return svg`<g>${
    host.linkSelection
      ? svg`<path class="hit" d=${path} data-link=${id}></path>`
      : nothing
  }<path class=${name} part=${name} d=${path} pathLength="1"
      data-id=${id}></path>
    <polygon class="arrow" points=${head}></polygon
    >${renderLagLabel(view, link.dependency, points)}</g>`;
}

/** The lines of the links that cross the rows in view. */
export function render(
  host: WarGanttChart,
  view: GanttView,
  first: number,
  last: number,
) {
  if (!host.showLinks) return nothing;
  // Only the band of the rows in view: a plan of thousands of rows would
  // otherwise make one enormous drawing.
  const top = first * host.rowHeight;
  const height = (last - first) * host.rowHeight;
  return html`<svg
    class="links ${view.rtl ? 'rtl' : ''}"
    aria-hidden="true"
    width=${view.layout.width}
    height=${height}
    viewBox="0 ${top} ${view.layout.width} ${height}"
    style="inset-inline-start:0;inset-block-start:${top}px"
  >
    ${repeat(
      getShownLinks(view, first, last),
      (item) => getLinkId(view.host, item.link.dependency),
      (item) => renderLink(view, item),
    )}
  </svg>`;
}
