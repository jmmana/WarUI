/** Running a page in the render worker, loaded when a worker is configured. */
import { WarDocumentViewerError } from './viewer-types.js';
import {
  acquireSharedWorker,
  WarDocumentViewerRenderWorkerClient,
  type WarDocumentViewerWorkerFailure,
  type WarDocumentViewerWorkerPort,
} from './viewer-render-worker.js';
import type { WarDocumentViewerWorkerOptions, WarDocumentViewerPageHandle } from './viewer-types.js';
import type { WarDocumentViewerRegion } from './viewer-render-types.js';
import type { WarDocumentViewerRenderer } from './viewer-render.js';
import { ABORT, getRendererInternals, type PageFrame } from './viewer-render-internals.js';

/** The worker client of a renderer, or null when no worker is configured. */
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
  internals.client.onCrash = (failure) => emitWorkerFailure(host, failure);
  return internals.client;

}

/** Executes emitWorkerFailure for WarDocumentViewerRenderer. */
export function emitWorkerFailure(host: WarDocumentViewerRenderer, failure: WarDocumentViewerWorkerFailure): void {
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
function createOffloadJob(client: WarDocumentViewerRenderWorkerClient, frame: PageFrame, page: WarDocumentViewerPageHandle, canvas: HTMLCanvasElement, options: WarDocumentViewerWorkerOptions, scale: number, region: WarDocumentViewerRegion) {
  let isTransferred = false;
    const payload = page.workerPayload!();
    const offscreen =
      options.useOffscreenCanvas !== false &&
      typeof canvas.transferControlToOffscreen === 'function';
    const job = offscreen
      ? (() => {
          const target = canvas.transferControlToOffscreen();
          isTransferred = true;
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
  return { offscreen, job, transferred: isTransferred };
}

/** Executes handlePageOffload. */
export async function handlePageOffload(host: WarDocumentViewerRenderer, frame: PageFrame, page: WarDocumentViewerPageHandle, canvas: HTMLCanvasElement, signal: AbortSignal, scale: number, region: WarDocumentViewerRegion,): Promise<{ drawn: boolean; parsed?: unknown; transferred?: boolean }> {
  const internals = getRendererInternals(host);
  const options = internals.host.settings().worker;
  const client = getWorkerClient(host);
  if (!client || !page.workerPayload) return { drawn: false };
  if (internals.fellBack) return handleWorkerFailure(host, null);
  let isTransferred = false;
  try {
    await client.ready();
    if (!internals.workerReady) {
      internals.workerReady = true;
      internals.host.emit('workerready', { src: client.src });
    }
    if (signal.aborted) throw ABORT();
    const { offscreen, job, transferred: wasTransferred } = createOffloadJob(client, frame, page, canvas, options, scale, region);
    isTransferred = wasTransferred;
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
    return { ...handleWorkerFailure(host, error), transferred: isTransferred };
  }

}

/** Applies the fallback policy after the worker failed. */
export function handleWorkerFailure(host: WarDocumentViewerRenderer, error: unknown): { drawn: false } {
  const internals = getRendererInternals(host);
  const failure = error as WarDocumentViewerWorkerFailure | null;
  if (failure) emitWorkerFailure(host, failure);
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
