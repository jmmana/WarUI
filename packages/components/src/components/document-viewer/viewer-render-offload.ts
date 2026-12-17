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
import { inWindow, renderPageFrame, sizePageFrame } from './viewer-render-frames.js';
import { tilingActive, updateTiles } from './viewer-render-tiles.js';

/** Executes getWorkerClient for WarDocumentViewerRenderer. */
export function getWorkerClient(host: WarDocumentViewerRenderer): WarDocumentViewerRenderWorkerClient | null {
  const internals = getRendererInternals(host);
  const options = internals.host.settings().worker;
  if (!options?.enabled || !options.src) return null;
  if (internals.client) return internals.client;
  const create = (src: string): WarDocumentViewerWorkerPort => {
    const Ctor = (globalThis as { Worker?: new (url: string) => unknown })
      .Worker;
    if (!Ctor)
      throw new Error('Web Workers are not available in this browser.');
    return new Ctor(src) as WarDocumentViewerWorkerPort;
  };
  if (options.shared) {
    const held = acquireSharedWorker(options.src, create);
    internals.client = held.client;
    internals.releaseClient = held.release;
  } else
    internals.client = new WarDocumentViewerRenderWorkerClient(
      options.src,
      create,
      options.readyTimeout,
    );
  internals.client.onCrash = (failure) => reportWorkerFailure(host, failure);
  return internals.client;

}

/** Executes reportWorkerFailure for WarDocumentViewerRenderer. */
export function reportWorkerFailure(host: WarDocumentViewerRenderer, failure: WarDocumentViewerWorkerFailure): void {
  const internals = getRendererInternals(host);
  if (internals.workerErrored) return;
  internals.workerErrored = true;
  internals.host.emit('workererror', {
    reason: failure.reason,
    message: failure.message,
  });

}

/**
* Tries to rasterise or parse a page in the worker. Returns what the worker
* did, or `{ drawn: false }` when the main thread must paint.
*/
/** Dispatches a render (OffscreenCanvas) or parse job to the worker client. */
function dispatchOffloadJob(client: WarDocumentViewerRenderWorkerClient, frame: PageFrame, page: WarDocumentViewerPageHandle, canvas: HTMLCanvasElement, options: WarDocumentViewerWorkerOptions, scale: number, region: WarDocumentViewerRegion) {
  let transferred = false;
    const payload = page.workerPayload!();
    const offscreen =
      options.useOffscreenCanvas !== false &&
      typeof canvas.transferControlToOffscreen === 'function';
    const job = offscreen
      ? (() => {
          const target = canvas.transferControlToOffscreen();
          transferred = true;
          return client.request(
            {
              type: 'render',
              page: frame.index + 1,
              payload,
              canvas: target,
              scale,
              region,
            },
            [target],
          );
        })()
      : client.request({ type: 'parse', page: frame.index + 1, payload });
  return { offscreen, job, transferred };
}

/** Executes offloadPageWork. */
export async function offloadPageWork(host: WarDocumentViewerRenderer, frame: PageFrame, page: WarDocumentViewerPageHandle, canvas: HTMLCanvasElement, signal: AbortSignal, scale: number, region: WarDocumentViewerRegion,): Promise<{ drawn: boolean; parsed?: unknown; transferred?: boolean }> {
  const internals = getRendererInternals(host);
  const options = internals.host.settings().worker;
  const client = getWorkerClient(host);
  if (!client || !page.workerPayload) return { drawn: false };
  if (internals.fellBack) return handleWorkerFailure(host, null);
  let transferred = false;
  try {
    await client.ready();
    if (!internals.workerReady) {
      internals.workerReady = true;
      internals.host.emit('workerready', { src: client.src });
    }
    if (signal.aborted) throw ABORT();
    const { offscreen, job, transferred: wasTransferred } = dispatchOffloadJob(client, frame, page, canvas, options, scale, region);
    transferred = wasTransferred;
    const stop = (): void => client.cancel(job.id);
    signal.addEventListener('abort', stop, { once: true });
    try {
      const answer = await job.promise;
      return offscreen
        ? { drawn: true }
        : { drawn: false, parsed: answer['data'] };
    } finally {
      signal.removeEventListener('abort', stop);
    }
  } catch (error) {
    if ((error as { name?: string } | null)?.name === 'AbortError')
      throw error;
    return { ...handleWorkerFailure(host, error), transferred };
  }

}

/** Applies the fallback policy after the worker failed. */
export function handleWorkerFailure(host: WarDocumentViewerRenderer, error: unknown): { drawn: false } {
  const internals = getRendererInternals(host);
  const failure = error as WarDocumentViewerWorkerFailure | null;
  if (failure) reportWorkerFailure(host, failure);
  if (internals.host.settings().worker.fallback === 'error')
    throw new WarDocumentViewerError(
      'decoder',
      'The render worker is not available.',
      { subtype: 'worker-unavailable' },
    );
  if (!internals.fellBack) {
    internals.fellBack = true;
    internals.host.emit('renderfallback', {
      reason: failure?.reason ?? 'error',
      message: failure?.message ?? '',
    });
  }
  return { drawn: false };

}

/** What the render pass found: missing glyphs, substitutions and warnings. */
export function diagnostics(host: WarDocumentViewerRenderer): WarDocumentViewerRenderDiagnostics {
  return {
    missingGlyphs: {},
    missing: [],
    substitutions: [],
    warnings: [],
    yields: host.yields,
  };

}

/** Lets the event loop run when `yieldInterval` ms passed since the last turn. */
export async function yieldToMainThread(host: WarDocumentViewerRenderer): Promise<void> {
  const internals = getRendererInternals(host);
  const interval = internals.host.settings().yieldInterval;
  const now = performance.now();
  if (interval > 0 && now - internals.lastYield < interval) return;
  host.yields += 1;
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
  internals.lastYield = performance.now();

}

/** The pixel ratio used for canvas backing stores. */
export function pixelRatio(host: WarDocumentViewerRenderer): number {
  const internals = getRendererInternals(host);
  const value = internals.host.settings().pixelRatio;
  if (typeof value === 'number' && value > 0) return value;
  const ratio = (globalThis as { devicePixelRatio?: number })
    .devicePixelRatio;
  return typeof ratio === 'number' && ratio > 0 ? ratio : 1;

}

/** Executes watchScrollContainer for WarDocumentViewerRenderer. */
export function watchScrollContainer(host: WarDocumentViewerRenderer, root: HTMLElement): void {
  const internals = getRendererInternals(host);
  let queued = false;
  const onScroll = (): void => {
    if (queued || !host.tilingActive() || !internals.signal) return;
    queued = true;
    const run = (): void => {
      queued = false;
      const signal = internals.signal;
      if (!signal) return;
      for (const frame of host.frames)
        if (frame.tiles.size || frame.state === 'done')
          void host.updateTiles(frame, signal).catch(() => undefined);
    };
    if (typeof requestAnimationFrame === 'function')
      requestAnimationFrame(run);
    else setTimeout(run, 0);
  };
  root.addEventListener('scroll', onScroll, { passive: true });
  internals.scrollOff = (): void => root.removeEventListener('scroll', onScroll);

}

/** Executes watchDevicePixelRatio for WarDocumentViewerRenderer. */
export function watchDevicePixelRatio(host: WarDocumentViewerRenderer): void {
  const internals = getRendererInternals(host);
  internals.unwatch?.();
  internals.unwatch = null;
  if (internals.host.settings().pixelRatio !== 'auto') return;
  if (typeof globalThis.matchMedia !== 'function') return;
  const known = host.pixelRatio();
  const query = globalThis.matchMedia(`(resolution: ${known}dppx)`);
  const changed = (): void => {
    const current = host.pixelRatio();
    if (current === known) return;
    internals.host.emit('pixelratiochange', { previous: known, current });
    watchDevicePixelRatio(host);
    void host.refresh({ canvas: true });
  };
  query.addEventListener?.('change', changed);
  internals.unwatch = (): void => query.removeEventListener?.('change', changed);

}

/** Renders the built pages again after a setting changed. */
export async function refresh(host: WarDocumentViewerRenderer, what: { canvas?: boolean; layout?: boolean }): Promise<void> {
  const internals = getRendererInternals(host);
  const signal = internals.signal;
  if (!signal) return;
  for (const frame of host.frames) {
    if (!frame.page || frame.state !== 'done' || !host.inWindow(frame.index))
      continue;
    sizePageFrame(host, frame);
    try {
      await renderPageFrame(host, frame, signal, what.canvas === false);
    } catch {
      /* a cancelled refresh leaves the previous paint in place */
    }
  }

}
