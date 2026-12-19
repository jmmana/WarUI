import { WarDocumentViewerError } from './viewer-types.js';
import {
  acquireSharedWorker,
  WarDocumentViewerRenderWorkerClient,
  type WarDocumentViewerWorkerFailure,
  type WarDocumentViewerWorkerPort,
} from './viewer-render-worker.js';
import type {
  WarDocumentViewerWorkerOptions,
  WarDocumentViewerDocumentHandle,
  WarDocumentViewerPageHandle,
} from './viewer-types.js';
import {
  planTiles,
  selectTiles,
  type TileSpec,
  clampRenderScale,
  DEFAULT_MAX_CANVAS_DIMENSION,
  DEFAULT_MAX_CANVAS_PIXELS,
} from './viewer-render-math.js';
import type {
  WarDocumentViewerPaintContext,
  WarDocumentViewerRegion,
  WarDocumentViewerTiling,
  WarDocumentViewerProgressive,
  WarDocumentViewerRenderDiagnostics,
  WarDocumentViewerLayerName,
  WarDocumentViewerLayers,
  WarDocumentViewerRenderTimings,
} from './viewer-render-types.js';

/** The built-in layers from the bottom of the stack to the top. */
import type { WarDocumentViewerRenderer } from './viewer-render.js';
import { ABORT, LAYER_ORDER, isLayerName, getRendererInternals, type PageFrame, type RenderSettings, type RendererHost } from './viewer-render-internals.js';
import { createPaintContext, getCanvasContext, renderPagePreview } from './viewer-render-canvas.js';
import { clear, ensurePageLayer } from './viewer-render-frames.js';
import { getEffectiveZoom } from './viewer-render-layers.js';
import { pixelRatio } from './viewer-render-offload.js';

/** Whether pages render as tiles at the current zoom. */
export function tilingActive(host: WarDocumentViewerRenderer): boolean {
  const internals = getRendererInternals(host);
  const { tiling, zoom } = internals.host.settings();
  return tiling?.enabled === true && zoom > (tiling.threshold ?? 2);

}

/** Executes buildPageTiles for WarDocumentViewerRenderer. */
export async function buildPageTiles(host: WarDocumentViewerRenderer, frame: PageFrame, page: WarDocumentViewerPageHandle, signal: AbortSignal, scale: number, ratio: number,): Promise<void> {
  const layer = ensurePageLayer(host, frame, 'canvas');
  if (!layer.querySelector(':scope > .tiles')) {
    const holder = frame.element.ownerDocument.createElement('div');
    holder.className = 'tiles';
    layer.replaceChildren(holder);
    frame.tiles.clear();
    host.layerBuilds['canvas'] = (host.layerBuilds['canvas'] ?? 0) + 1;
    await renderPagePreview(host, frame, page, signal, scale, ratio, () => false, true);
  }
  if (frame.renderScale !== scale) {
    for (const tile of frame.tiles.values()) tile.canvas.remove();
    frame.tiles.clear();
  }
  frame.renderScale = scale;
  await host.updateTiles(frame, signal, ratio, page);

}

/** The viewport over a page in css pixels relative to the page. */
export function measurePageViewport(host: WarDocumentViewerRenderer, frame: PageFrame): WarDocumentViewerRegion {
  const internals = getRendererInternals(host);
  const root = internals.host.root();
  const page = frame.page;
  const w = (page?.width ?? 0) * getEffectiveZoom(host);
  const h = (page?.height ?? 0) * getEffectiveZoom(host);
  const sr = root?.getBoundingClientRect();
  if (!sr || (!sr.width && !sr.height))
    return {
      x: 0,
      y: 0,
      width: Math.min(w, 1024),
      height: Math.min(h, 1024),
    };
  const fr = frame.element.getBoundingClientRect();
  const left = Math.max(sr.left, fr.left);
  const top = Math.max(sr.top, fr.top);
  return {
    x: left - fr.left,
    y: top - fr.top,
    width: Math.max(0, Math.min(sr.right, fr.right) - left),
    height: Math.max(0, Math.min(sr.bottom, fr.bottom) - top),
  };

}

/** Renders the tiles in and near the viewport and drops the rest. */
/** Renders, positions, registers, and announces one visible tile canvas. */
async function renderOneTile(host: WarDocumentViewerRenderer, frame: PageFrame, page: WarDocumentViewerPageHandle, holder: HTMLElement, spec: ReturnType<typeof selectTiles>[number], order: number, pass: number, scale: number, ratio: number, signal: AbortSignal): Promise<boolean> {
  const internals = getRendererInternals(host);
    const key = `${spec.col}:${spec.row}`;
    if (frame.tiles.has(key)) return true;
    if (signal.aborted) throw ABORT();
    if (pass !== frame.pass) return false;
    const canvas = frame.element.ownerDocument.createElement('canvas');
    canvas.className = 'tile';
    canvas.width = spec.bw;
    canvas.height = spec.bh;
    canvas.dataset['order'] = String(order);
    const ctx = getCanvasContext(host, canvas);
    ctx.setTransform?.(scale, 0, 0, scale, -spec.bx, -spec.by);
    const region = {
      x: spec.bx / scale,
      y: spec.by / scale,
      width: spec.bw / scale,
      height: spec.bh / scale,
    };
    await page.paint!(
      createPaintContext(host, 
        frame,
        page,
        canvas,
        ctx,
        signal,
        scale,
        ratio,
        region,
      ),
    );
    if (signal.aborted) throw ABORT();
    if (pass !== frame.pass) return false;
  canvas.style.setProperty('left', `${spec.bx / ratio}px`); canvas.style.setProperty('top', `${spec.by / ratio}px`); canvas.style.setProperty('width', `${spec.bw / ratio}px`); canvas.style.setProperty('height', `${spec.bh / ratio}px`);
    holder.append(canvas);
    frame.tiles.set(key, { canvas, spec, order });
    internals.host.emit('tilerendered', {
      page: frame.index + 1,
      col: spec.col,
      row: spec.row,
      tile: region,
      scale,
      order,
    });
   return true;
}

/** Executes updateTiles. */
export async function updateTiles(host: WarDocumentViewerRenderer, frame: PageFrame, signal: AbortSignal, ratio = host.pixelRatio(), page = frame.page,): Promise<void> {
  const internals = getRendererInternals(host);
  if (!page?.paint || !page.width || !page.height) return;
  const { tiling, zoom } = internals.host.settings();
  const scale = zoom * ratio;
  const plan = planTiles(
    page.width,
    page.height,
    scale,
    (tiling?.tileSize ?? 512) * ratio,
  );
  const pass = (frame.pass += 1);
  const view = measurePageViewport(host, frame);
  const wanted = selectTiles(
    plan,
    {
      x: view.x * ratio,
      y: view.y * ratio,
      width: view.width * ratio,
      height: view.height * ratio,
    },
    tiling?.margin ?? 1,
  );
  const keep = new Set(wanted.map((t) => `${t.col}:${t.row}`));
  for (const [key, tile] of frame.tiles)
    if (!keep.has(key)) {
      tile.canvas.remove();
      frame.tiles.delete(key);
    }
  frame.element.dataset['tiles'] = tiling?.showGrid ? 'grid' : 'on';
  const holder = frame.layers
    .get('canvas')!
    .querySelector<HTMLElement>(':scope > .tiles')!;
  let order = 0;
  for (const spec of wanted) {
    order += 1;
    if (!(await renderOneTile(host, frame, page, holder, spec, order, pass, scale, ratio, signal))) return;
  }
}

/** The tiles currently on a page (1-based), in render order. */
export function getVisibleTiles(host: WarDocumentViewerRenderer, page: number): {
  col: number;
  row: number;
  x: number;
  y: number;
  width: number;
  height: number;
  order: number;
}[] {
  const frame = host.frames[page - 1];
  if (!frame) return [];
  const scale = frame.renderScale || 1;
  return [...frame.tiles.values()]
    .map(({ spec, order }) => ({
      col: spec.col,
      row: spec.row,
      x: spec.bx / scale,
      y: spec.by / scale,
      width: spec.bw / scale,
      height: spec.bh / scale,
      order,
    }))
    .sort((a, b) => a.order - b.order);

}
