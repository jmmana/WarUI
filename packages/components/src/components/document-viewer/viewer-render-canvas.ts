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
import { clear, ensurePageLayer, resolvePageBackground } from './viewer-render-frames.js';
import { offloadPageWork, pixelRatio, yieldToMainThread } from './viewer-render-offload.js';
import { buildPageTiles, tilingActive } from './viewer-render-tiles.js';

/** The paint context shared by whole-page and tile painting. */
export function createPaintContext(host: WarDocumentViewerRenderer, frame: PageFrame, page: WarDocumentViewerPageHandle, canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, signal: AbortSignal, scale: number, ratio: number, region: WarDocumentViewerRegion, parsed?: unknown,): WarDocumentViewerPaintContext {
  const internals = getRendererInternals(host);
  const settings = internals.host.settings();
  const apply = (interpolate?: boolean): void => {
    const on =
      settings.respectInterpolateFlag && interpolate === true
        ? true
        : settings.imageSmoothing;
    ctx.imageSmoothingEnabled = on;
    if ('imageSmoothingQuality' in ctx)
      ctx.imageSmoothingQuality = settings.imageSmoothingQuality;
  };
  apply(page.interpolate);
  return {
    ctx,
    canvas,
    scale: settings.zoom,
    renderScale: scale,
    pixelRatio: ratio,
    signal,
    region,
    smoothing: ctx.imageSmoothingEnabled,
    background: resolvePageBackground(host, frame),
    applySmoothing: apply,
    parsed,
    yieldToEventLoop: () => yieldToMainThread(host),
    fonts: [],
    fontFor: (name) => name,
    missingGlyph: () => undefined,
    colorWarning: () => undefined,
  };

}

/** Executes getCanvasContext for WarDocumentViewerRenderer. */
export function getCanvasContext(host: WarDocumentViewerRenderer, canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d');
  if (!ctx)
    throw new WarDocumentViewerError('decoder', 'Canvas is not available.');
  return ctx;

}

/** Executes buildPageCanvas for WarDocumentViewerRenderer. */
/** Sizes a canvas element to the clamped render scale and emits quality-clamped diagnostics. */
function preparePaintedCanvas(host: WarDocumentViewerRenderer, doc: Document, frame: PageFrame, page: WarDocumentViewerPageHandle, settings: RenderSettings, ratio: number) {
  const internals = getRendererInternals(host);
  const { zoom } = settings;
    frame.tiles.clear();
    let canvas = doc.createElement('canvas');
    const requested = zoom * ratio;
    const fit = clampRenderScale(page.width!, page.height!, requested, {
      maxPixels: settings.maxCanvasPixels || DEFAULT_MAX_CANVAS_PIXELS,
      maxDimension:
        settings.maxCanvasDimension || DEFAULT_MAX_CANVAS_DIMENSION,
    });
    const applied = fit.clamped ? fit.scale : requested;
    canvas.width = fit.clamped
      ? fit.width
      : Math.max(1, Math.round(page.width! * applied));
    canvas.height = fit.clamped
      ? fit.height
      : Math.max(1, Math.round(page.height! * applied));
    frame.renderScale = applied;
    if (fit.clamped)
      internals.host.emit('renderqualityclamped', {
        page: frame.index + 1,
        requestedScale: requested,
        appliedScale: applied,
      });
  return { canvas, applied };
}

/** Runs main-thread 2D canvas painting alongside progressive preview and displays the result. */
async function executeCanvasPaint(host: WarDocumentViewerRenderer, frame: PageFrame, page: WarDocumentViewerPageHandle, canvas: HTMLCanvasElement, signal: AbortSignal, applied: number, ratio: number, whole: WarDocumentViewerRegion, parsed: unknown): Promise<void> {
    const ctx = getCanvasContext(host, canvas);
    ctx.setTransform?.(applied, 0, 0, applied, 0, 0);
    let finished = false;
    const preview = renderPagePreview(host, 
      frame,
      page,
      signal,
      applied,
      ratio,
      () => finished,
    );
    try {
      await page.paint!(
        createPaintContext(host, 
          frame,
          page,
          canvas,
          ctx,
          signal,
          applied,
          ratio,
          whole,
          parsed,
        ),
      );
    } catch (error) {
      // A cancelled render keeps the preview; any other failure drops it.
      finished = (error as { name?: string } | null)?.name !== 'AbortError';
      await preview;
      throw error;
    }
    finished = true;
    await preview;
    if (signal.aborted) throw ABORT();
    showPageCanvas(host, frame, canvas);
    return;
}

/** Renders a non-canvas DOM page into the canvas layer buffer and updates build counts. */
async function renderDomPage(host: WarDocumentViewerRenderer, doc: Document, frame: PageFrame, page: WarDocumentViewerPageHandle, signal: AbortSignal): Promise<void> {
  const internals = getRendererInternals(host);
  const buffer = doc.createElement('div');
  await page.render?.(buffer, signal);
  if (signal.aborted) throw ABORT();
  if (!buffer.childNodes.length)
    throw new WarDocumentViewerError('decoder', 'The page is empty.');
  const first = buffer.firstElementChild as HTMLElement | null;
  if (first && (!first.dataset['page'] || frame.index > 0))
    first.dataset['page'] = String(frame.index + 1);
  frame.element.dataset['smoothing'] = internals.host.settings().imageSmoothing
    ? 'on'
    : 'off';
  ensurePageLayer(host, frame, 'canvas').replaceChildren(...buffer.childNodes);
  host.layerBuilds['canvas'] = (host.layerBuilds['canvas'] ?? 0) + 1;

}

/** Executes buildPageCanvas. */
export async function buildPageCanvas(host: WarDocumentViewerRenderer, frame: PageFrame, page: WarDocumentViewerPageHandle, signal: AbortSignal): Promise<void> {
  const internals = getRendererInternals(host);
  const doc = frame.element.ownerDocument;
  if (page.paint) {
    const settings = internals.host.settings();
    if (!page.width || !page.height) throw new WarDocumentViewerError('decoder', 'A painted page needs a size.');
    const ratio = host.pixelRatio();
    if (host.tilingActive()) { await buildPageTiles(host, frame, page, signal, settings.zoom * ratio, ratio); return; }
    let { canvas, applied } = preparePaintedCanvas(host, doc, frame, page, settings, ratio);
    const whole = { x: 0, y: 0, width: page.width, height: page.height };
    const off = await offloadPageWork(host, 
      frame,
      page,
      canvas,
      signal,
      applied,
      whole,
    );
    if (off.drawn) {
      if (signal.aborted) throw ABORT();
      showPageCanvas(host, frame, canvas);
      return;
    }
    if (off.transferred) {
      const width = canvas.width;
      const height = canvas.height;
      canvas = doc.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
    }
    await executeCanvasPaint(host, frame, page, canvas, signal, applied, ratio, whole, off.parsed);
    return;
  }
  await renderDomPage(host, doc, frame, page, signal);
}

/** Puts a finished canvas into the canvas layer, replacing any preview. */
export function showPageCanvas(host: WarDocumentViewerRenderer, frame: PageFrame, canvas: HTMLCanvasElement): void {
  const internals = getRendererInternals(host);
  const progressive = internals.host.settings().progressive;
  if (progressive?.enabled && progressive.fade !== false)
    canvas.classList.add('fade-in');
  ensurePageLayer(host, frame, 'canvas').replaceChildren(canvas);
  host.layerBuilds['canvas'] = (host.layerBuilds['canvas'] ?? 0) + 1;

}

/**
* Paints a low-resolution copy of the page first. The preview stays in
* place when the full render is cancelled and is dropped when the full
* render wins the race.
*/
export async function renderPagePreview(host: WarDocumentViewerRenderer, frame: PageFrame, page: WarDocumentViewerPageHandle, signal: AbortSignal, scale: number, ratio: number, full: () => boolean, inTiles = false,): Promise<void> {
  const internals = getRendererInternals(host);
  const progressive = internals.host.settings().progressive;
  if (!progressive?.enabled || !page.paint || !page.width || !page.height)
    return;
  const previewScale = scale * (progressive.previewScale ?? 0.25);
  const canvas = frame.element.ownerDocument.createElement('canvas');
  canvas.className = 'preview';
  canvas.width = Math.max(1, Math.round(page.width * previewScale));
  canvas.height = Math.max(1, Math.round(page.height * previewScale));
  const ctx = getCanvasContext(host, canvas);
  ctx.setTransform?.(previewScale, 0, 0, previewScale, 0, 0);
  try {
    await page.paint(
      createPaintContext(host, 
        frame,
        page,
        canvas,
        ctx,
        signal,
        previewScale,
        ratio,
        {
          x: 0,
          y: 0,
          width: page.width,
          height: page.height,
        },
      ),
    );
  } catch {
    return;
  }
  if (full() || signal.aborted) return;
  if (progressive.fade !== false) canvas.classList.add('fade-in');
  const layer = ensurePageLayer(host, frame, 'canvas');
  if (inTiles) layer.prepend(canvas);
  else layer.replaceChildren(canvas);
  internals.host.emit('previewrendered', {
    page: frame.index + 1,
    scale: previewScale,
  });

}
