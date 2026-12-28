/** Dependency lines (loaded when there are dependencies). */
import { getRowTop } from '../gantt-row-geometry.js';
import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import {
  readLinkType,
  type GanttLink,
} from '@warlockcode/warui-core/gantt/graph';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { getGraph } from '../gantt-graph.js';
import { getMarkedLinks } from '../gantt-link-issues.js';
import { getCyclePath } from '../gantt-link-cycle.js';
import { applyCollapsedMode, getShownRow } from '../gantt-link-collapse.js';
import type { createCanvasLayer } from '../gantt-link-canvas.js';
import { handleMetrics } from '../gantt-link-metrics.js';
import { linkStyles } from '../gantt-link-styles.js';
import { isAcross, renderLink, type ShownLink } from '../gantt-link-view.js';
import { getLinkId } from '../gantt-link-id.js';
import { getData } from '../gantt-state.js';
import type { WarGanttDependency } from '../gantt-types.js';
import type { GanttView } from '../gantt-view.js';
import type { WarGanttChart } from '../war-gantt-chart.js';

export { linkStyles as styles };

export {
  applyLinkAddition,
  applyLinkRemoval,
  applyLinkUpdate,
  applyLinkFocus,
  applySelection,
  applyStep,
  createController,
  setSelectedLink,
} from '../gantt-link-actions.js';
export { getLinkId };
export { applyValidation } from '../gantt-link-issues.js';
export { getViolations } from '../gantt-link-violations.js';
export { getChain } from '../gantt-link-chain.js';
export { formatIncoming } from '../gantt-link-words.js';
export { applyLinkEditor } from '../gantt-link-editor.js';
export { formatNotation, parseNotation } from '../gantt-link-notation.js';
export { applyEndpointScroll } from '../gantt-link-offscreen.js';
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

/** The links whose lines cross the rows `first` to `last`. */
function getShownLinks(
  view: GanttView,
  first: number,
  last: number,
): ShownLink[] {
  const shown: ShownLink[] = [];
  const { links, rejected } = getGraph(view.host);
  const marked = getMarkedLinks(view.host);
  const loops =
    view.host.allowCycles || marked.size
      ? getLoops(view.host, links, rejected).filter(
          (link) => view.host.allowCycles || marked.has(link.dependency),
        )
      : [];
  for (const link of [...links, ...loops]) {
    if (!link.from.dated || !link.to.dated) continue;
    const from = getShownRow(view, link.from);
    const to = getShownRow(view, link.to);
    if (!from || !to || from.node === to.node) continue;
    if (Math.max(from.at, to.at) < first || Math.min(from.at, to.at) >= last)
      continue;
    if (isAcross(view, { link, from, to })) shown.push({ link, from, to });
  }
  return applyCollapsedMode(view.host, shown);
}

type Layer = ReturnType<typeof createCanvasLayer>;

const layers = new WeakMap<WarGanttChart, Layer>();

/** The canvas renderer; its code is asked for the first time it is wanted. */
function renderCanvas(
  host: WarGanttChart,
  ...args: Parameters<Layer>
): unknown {
  const layer = layers.get(host);
  if (layer) return layer(...args);
  void import('../gantt-link-canvas.js').then(({ createCanvasLayer }) => {
    if (!layers.has(host)) layers.set(host, createCanvasLayer(host));
    host.requestUpdate();
  });
  return nothing;
}

let createRouter:
  typeof import('../gantt-link-avoid.js').createRouter | undefined;

/** The routing round bars, loaded with the first chart that asks for it. */
function getRouter(host: WarGanttChart) {
  if (createRouter) return createRouter();
  void import('../gantt-link-avoid.js').then((loaded) => {
    createRouter = loaded.createRouter;
    host.requestUpdate();
  });
  return undefined;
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
  const top = getRowTop(host, first);
  const height = getRowTop(host, last) - getRowTop(host, first);
  const router = host.linkAvoidBars ? getRouter(host) : undefined;
  const started = performance.now();
  const shown = getShownLinks(view, first, last);
  if (host.linkRenderer === 'canvas')
    return renderCanvas(host, view, shown, router, [first, last], started);
  if (host.performanceMetrics)
    void host.updateComplete.then(() =>
      handleMetrics(host, {
        renderMs: performance.now() - started,
        drawn: shown.length,
        total: host.dependencies.length,
      }),
    );
  return html`<svg
    class="links ${view.rtl ? 'rtl' : ''}"
    aria-hidden="true"
    width=${view.layout.width}
    height=${height}
    viewBox="0 ${top} ${view.layout.width} ${height}"
    style="inset-inline-start:0;inset-block-start:${top}px"
  >
    ${repeat(
      shown,
      (item) => getLinkId(view.host, item.link.dependency),
      (item) => renderLink(view, item, router),
    )}
  </svg>`;
}
