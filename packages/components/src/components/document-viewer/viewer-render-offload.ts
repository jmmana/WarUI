import type { WarDocumentViewerPageHandle } from './viewer-types.js';
import './viewer-render-math.js';
import type { WarDocumentViewerRegion, WarDocumentViewerRenderDiagnostics } from './viewer-render-types.js';

/** The built-in layers from the bottom of the stack to the top. */
import type { WarDocumentViewerRenderer } from './viewer-render.js';
import { ABORT, getRendererInternals, type PageFrame } from './viewer-render-internals.js';
import { renderPageFrame, sizePageFrame } from './viewer-render-frames.js';
import './viewer-render-tiles.js';

/** Offloads a page to the render worker; its code loads only when a worker is configured. */
export async function handleOffload(host: WarDocumentViewerRenderer, frame: PageFrame, page: WarDocumentViewerPageHandle, canvas: HTMLCanvasElement, signal: AbortSignal, scale: number, region: WarDocumentViewerRegion): Promise<{ drawn: boolean; parsed?: unknown; transferred?: boolean }> {
  const options = getRendererInternals(host).host.settings().worker;
  if (!options?.enabled || !options.src || !page.workerPayload) return { drawn: false };
  let offload: typeof import('./viewer-render-offload-worker.js');
  try {
    offload = await import('./viewer-render-offload-worker.js');
  } catch (error) {
    if (options.fallback === 'error') throw error;
    return { drawn: false };
  }
  if (signal.aborted) throw ABORT();
  return offload.handlePageOffload(host, frame, page, canvas, signal, scale, region);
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
