import './viewer-types.js';
import type { WarDocumentViewerPageHandle } from './viewer-types.js';

/** The built-in layers from the bottom of the stack to the top. */
import type { WarDocumentViewerRenderer } from './viewer-render.js';
import { ABORT, getRendererInternals, type PageFrame } from './viewer-render-internals.js';

/** Whether pages render as tiles at the current zoom. */
export function tilingActive(host: WarDocumentViewerRenderer): boolean {
  const internals = getRendererInternals(host);
  const { tiling, zoom } = internals.host.settings();
  return tiling?.enabled === true && zoom > (tiling.threshold ?? 2);

}

/** Loads the tile painting code; called as soon as a painted page has tiling on. */
export function loadTilePaint(): Promise<typeof import('./viewer-render-tile-paint.js')> {
  return import('./viewer-render-tile-paint.js');
}

/** Renders a page as tiles; the painting code loads when tiling is on. */
export async function createPageTiles(host: WarDocumentViewerRenderer, frame: PageFrame, page: WarDocumentViewerPageHandle, signal: AbortSignal, scale: number, ratio: number): Promise<void> {
  const paint = await loadTilePaint();
  if (signal.aborted) throw ABORT();
  return paint.createPageTiles(host, frame, page, signal, scale, ratio);
}

/** Renders the tiles in view; does nothing for a page that is not painted. */
export async function updateTiles(host: WarDocumentViewerRenderer, frame: PageFrame, signal: AbortSignal, ratio = host.pixelRatio(), page = frame.page): Promise<void> {
  if (!page?.paint || !page.width || !page.height) return;
  const paint = await loadTilePaint();
  if (signal.aborted) throw ABORT();
  return paint.updateTiles(host, frame, signal, ratio, page);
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
