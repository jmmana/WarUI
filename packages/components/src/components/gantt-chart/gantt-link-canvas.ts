/**
 * The links painted on one canvas, for plans with thousands of them. The keys
 * and the selection work on the data; the pointer is matched to the lines.
 */
import { getRowTop } from './gantt-row-geometry.js';
import { html, nothing, svg } from 'lit';
import type { Router } from './gantt-link-avoid.js';
import { createPalette } from './gantt-link-brush.js';
import { getHit } from './gantt-link-canvas-hit.js';
import { getLinkId } from './gantt-link-id.js';
import { handleMetrics } from './gantt-link-metrics.js';
import { createContext, renderItem, type Drawing } from './gantt-link-paint.js';
import { getSurface } from './gantt-link-surface.js';
import { formatLinkText } from './gantt-link-tip.js';
import { computeShape, formatList, type ShownLink } from './gantt-link-view.js';
import type { GanttView } from './gantt-view.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Draws `linkRenderBatchSize` connectors a frame until all are there. */
function createPainter(
  host: WarGanttChart,
  find: () => HTMLCanvasElement | null,
  getDrawing: () => Drawing | undefined,
): () => void {
  let frame = 0;
  const paint = (): void => {
    const view = host.ownerDocument.defaultView!;
    view.cancelAnimationFrame(frame);
    const [canvas, drawing] = [find(), getDrawing()];
    if (!canvas || !drawing) return;
    const context = createContext(host, canvas, drawing);
    if (!context) return;
    const palette = createPalette(host, canvas);
    context.font = `0.6875rem ${view.getComputedStyle(canvas).fontFamily}`;
    const size = Math.max(1, host.linkRenderBatchSize ?? 2000);
    const current = drawing;
    const step = (from: number) => {
      for (const item of current.items.slice(from, from + size))
        renderItem(context, current, item, palette);
      if (from + size < current.items.length)
        frame = view.requestAnimationFrame(() => step(from + size));
      else
        handleMetrics(host, {
          renderMs: performance.now() - current.started,
          drawn: current.items.length,
          total: current.total,
        });
    };
    step(0);
  };
  return paint;
}

/**
 * Merged connectors are few and are not selected: an unseen line over each
 * keeps the list of its links under the pointer, as with SVG.
 */
function renderLists(
  view: GanttView,
  items: Drawing['items'],
  box: Drawing['box'],
) {
  const merged = items.filter((item) => item.shown.merged);
  if (!merged.length) return nothing;
  return html`<svg
    class="links ${view.rtl ? 'rtl' : ''}"
    aria-hidden="true"
    width=${view.layout.width}
    height=${box.height}
    viewBox="0 ${box.top} ${view.layout.width} ${box.height}"
    style="inset-inline-start:0;inset-block-start:${box.top}px"
  >
    ${merged.map(
      (item) =>
        svg`<path class="hit" d=${item.shape.path}><title>${formatList(view, item.shown.merged!)}</title></path>`,
    )}
  </svg>`;
}

/** One layer for each chart. */
export function createCanvasLayer(host: WarGanttChart) {
  let drawing: Drawing | undefined;
  const find = () =>
    host.renderRoot.querySelector<HTMLCanvasElement>('canvas.links-canvas');

  const paint = createPainter(host, find, () => drawing);
  Object.assign(getSurface(host), {
    hit: (event: MouseEvent) => getHit(host, find(), drawing, event),
    paint,
  });

  /** The canvas over the dates in sight, painted after this picture. */
  return (
    view: GanttView,
    shown: ShownLink[],
    router: Router | undefined,
    [first, last]: readonly [number, number],
    started: number,
  ) => {
    const { left, width } = host.viewport;
    const start = Math.max(0, left - 200);
    const box = {
      left: start,
      top: getRowTop(host, first),
      width: Math.min(view.layout.width - start, width + 400),
      height: getRowTop(host, last) - getRowTop(host, first),
    };
    const items = shown.map((item) => ({
      shown: item,
      id: getLinkId(host, item.link.dependency),
      shape: computeShape(view, item, router),
    }));
    drawing = { view, items, box, started, total: host.dependencies.length };
    void host.updateComplete.then(paint);
    const chosen = items.find((item) => item.id === host.selectedLinkId);
    return html`<canvas
        class="links-canvas ${view.rtl ? 'rtl' : ''}"
        aria-hidden="true"
        style="inset-inline-start:${box.left}px;inset-block-start:${box.top}px;inline-size:${box.width}px;block-size:${box.height}px"
      ></canvas
      >${renderLists(view, items, box)}${
        chosen
          ? html`<p class="hidden link-focus">
              ${formatLinkText(host, chosen.shown.link.dependency)}
            </p>`
          : nothing
      }`;
  };
}
