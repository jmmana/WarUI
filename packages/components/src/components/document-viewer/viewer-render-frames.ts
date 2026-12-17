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
import { buildPageCanvas } from './viewer-render-canvas.js';
import { buildOverlayLayer } from './viewer-render-layers.js';
import { refresh, watchDevicePixelRatio, watchScrollContainer, yieldToMainThread } from './viewer-render-offload.js';

/** Stops the render worker, if one is running. */
export function dispose(host: WarDocumentViewerRenderer): void {
  const internals = getRendererInternals(host);
  if (internals.releaseClient) internals.releaseClient();
  else internals.client?.terminate();
  internals.client = null;
  internals.releaseClient = null;
  internals.workerReady = false;
  internals.workerErrored = false;
  internals.fellBack = false;

}

/** Removes all pages. */
export function clear(host: WarDocumentViewerRenderer): void {
  const internals = getRendererInternals(host);
  internals.unwatch?.();
  internals.unwatch = null;
  internals.scrollOff?.();
  internals.scrollOff = null;
  host.frames.length = 0;
  internals.host.root()?.replaceChildren();

}

/** Executes enabled for WarDocumentViewerRenderer. */
export function enabled(host: WarDocumentViewerRenderer, name: string): boolean {
  const internals = getRendererInternals(host);
  return (
    internals.host.settings().layers?.[name as WarDocumentViewerLayerName] !==
    false
  );

}

/** Builds the page frames and renders the pages in the window. */
/** Creates, appends, and initializes the DOM container and page handle for each page frame. */
async function createPageFrames(host: WarDocumentViewerRenderer, root: HTMLElement, handle: WarDocumentViewerDocumentHandle): Promise<void> {
  const doc = root.ownerDocument;
  for (let index = 0; index < handle.pageCount; index += 1) {
    const element = doc.createElement('div');
    element.className = 'page-frame';
    element.dataset['frame'] = String(index + 1);
    element.setAttribute('role', 'region');
    element.setAttribute(
      'aria-label',
      `Page ${index + 1} of ${handle.pageCount}`,
    );
    const frame: PageFrame = {
      index,
      element,
      layers: new Map(),
      page: null,
      state: 'idle',
      timings: null,
      renderScale: 0,
      pass: 0,
      tiles: new Map(),
    };
    host.frames.push(frame);
    root.append(element);
    try {
      frame.page = await handle.getPage(index);
      sizePageFrame(host, frame);
    } catch (error) {
      failPageFrame(host, frame, error);
    }
  }
}

/** Executes start. */
export async function start(host: WarDocumentViewerRenderer, handle: WarDocumentViewerDocumentHandle, loadId: number, signal: AbortSignal,): Promise<void> {
  const internals = getRendererInternals(host);
  const root = internals.host.root();
  if (!root) return;
  host.clear();
  internals.loadId = loadId;
  internals.signal = signal;
  watchDevicePixelRatio(host);
  watchScrollContainer(host, root);
  internals.applied = Object.fromEntries(
    LAYER_ORDER.map((name) => [name, host.enabled(name)]),
  );
  await createPageFrames(host, root, handle);
  for (const frame of host.frames)
    if (frame.page && host.inWindow(frame.index))
      try {
        await renderPageFrame(host, frame, signal);
        if (internals.fellBack) await yieldToMainThread(host);
      } catch (error) {
        // A render cancelled on its own leaves its page as it was; only a cancelled load stops here.
        if (signal.aborted) throw error;
      }

}

/** The element of a page, 1-based, or null. */
export function getPageElement(host: WarDocumentViewerRenderer, page: number): HTMLElement | null {
  return host.frames[page - 1]?.element ?? null;

}

/** Whether a page lies in the visible and prefetch window. */
export function inWindow(host: WarDocumentViewerRenderer, index: number): boolean {
  void index;
  return true;

}

/** Executes sizePageFrame for WarDocumentViewerRenderer. */
export function sizePageFrame(host: WarDocumentViewerRenderer, frame: PageFrame): void {
  const internals = getRendererInternals(host);
  const { zoom } = internals.host.settings();
  const { page, element } = frame;
  if (page?.width && page.height) {
    element.style.setProperty('--war-page-width', `${page.width * zoom}px`);
    element.style.setProperty('--war-page-height', `${page.height * zoom}px`);
    element.dataset['sized'] = 'true';
  }
  element.style.setProperty('--war-zoom', String(zoom));
  stylePageFrame(host, frame);

}

/** Executes stylePageFrame for WarDocumentViewerRenderer. */
export function stylePageFrame(host: WarDocumentViewerRenderer, frame: PageFrame): void {
  const internals = getRendererInternals(host);
  const { pageBackground, pageBorder } = internals.host.settings();
  const el = frame.element;
  const kind =
    pageBackground === 'transparent'
      ? 'transparent'
      : !pageBackground || pageBackground === 'paper'
        ? 'paper'
        : 'custom';
  el.dataset['background'] = kind;
  if (kind === 'custom')
    el.style.setProperty('--war-page-background', pageBackground);
  else el.style.removeProperty('--war-page-background');
  el.dataset['border'] = pageBorder === false ? 'off' : 'on';

}

/** Applies background and border to every page and renders the pages again. */
export async function restyle(host: WarDocumentViewerRenderer): Promise<void> {
  for (const frame of host.frames) stylePageFrame(host, frame);
  await host.refresh({ canvas: true });

}

/** Executes resolvePageBackground for WarDocumentViewerRenderer. */
export function resolvePageBackground(host: WarDocumentViewerRenderer, frame: PageFrame): string | null {
  const kind = frame.element.dataset['background'];
  if (kind === 'transparent') return null;
  if (kind === 'custom')
    return frame.element.style.getPropertyValue('--war-page-background');
  return 'paper';

}

/** Executes ensurePageLayer for WarDocumentViewerRenderer. */
export function ensurePageLayer(host: WarDocumentViewerRenderer, frame: PageFrame, name: string): HTMLElement {
  let layer = frame.layers.get(name);
  if (!layer) {
    layer = frame.element.ownerDocument.createElement('div');
    layer.className = `layer layer-${name}`;
    layer.dataset['layer'] = name;
    if (name === 'canvas') layer.setAttribute('aria-hidden', 'true');
    frame.layers.set(name, layer);
    const at = LAYER_ORDER.indexOf(name as WarDocumentViewerLayerName);
    const next = LAYER_ORDER.slice(at + 1)
      .map((n) => frame.layers.get(n))
      .find(Boolean);
    frame.element.insertBefore(layer, next ?? null);
  }
  return layer;

}

/** Executes renderPageFrame for WarDocumentViewerRenderer. */
export async function renderPageFrame(host: WarDocumentViewerRenderer, frame: PageFrame, signal: AbortSignal, skipCanvas = false,): Promise<void> {
  const internals = getRendererInternals(host);
  const page = frame.page;
  if (!page) return;
  frame.state = 'rendering';
  try {
    if (signal.aborted) throw ABORT();
    const worker = internals.host.settings().worker;
    const offloaded =
      worker?.enabled && worker.src && page.workerPayload && !internals.fellBack;
    if (page.parse && !offloaded && !skipCanvas) await page.parse(signal);
    if (host.enabled('canvas') && !skipCanvas)
      await buildPageCanvas(host, frame, page, signal);
    if (signal.aborted) throw ABORT();
    for (const name of ['text', 'annotations', 'forms'] as const)
      if (host.enabled(name)) buildOverlayLayer(host, frame, name);
    frame.state = 'done';
    internals.host.emit('pagerendered', {
      loadId: internals.loadId,
      page: frame.index + 1,
      layers: [...frame.layers.keys()],
    });
  } catch (error) {
    if ((error as { name?: string } | null)?.name === 'AbortError') {
      frame.state = 'cancelled';
      throw error;
    }
    failPageFrame(host, frame, error);
  }

}

/** The render scale applied to a page (1-based), or 0 when it has no canvas. */
export function getRenderScale(host: WarDocumentViewerRenderer, page: number): number {
  return host.frames[page - 1]?.renderScale ?? 0;

}

/** Executes failPageFrame for WarDocumentViewerRenderer. */
export function failPageFrame(host: WarDocumentViewerRenderer, frame: PageFrame, error: unknown): void {
  const internals = getRendererInternals(host);
  const code =
    (error as { subtype?: string; code?: string } | null)?.subtype ??
    (error as { code?: string } | null)?.code ??
    'decoder';
  frame.state = 'error';
  frame.layers.clear();
  const box = frame.element.ownerDocument.createElement('div');
  box.className = 'page page-error';
  box.dataset['page'] = String(frame.index + 1);
  box.dataset['code'] = code;
  box.setAttribute('role', 'alert');
  box.textContent = `Page ${frame.index + 1} could not be shown (${code}).`;
  frame.element.replaceChildren(box);
  internals.host.emit('pageerror', {
    loadId: internals.loadId,
    page: frame.index + 1,
    code,
  });
  internals.host.emit('rendererror', {
    loadId: internals.loadId,
    page: frame.index + 1,
    code,
    message: (error as { message?: string } | null)?.message ?? '',
  });

}
