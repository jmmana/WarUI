import { type WarMasonryPackItem, type WarMasonryPackOptions, pack, type WarMasonryPackReply, type WarMasonryWorkerLike, createPackerWorker } from './masonry-model.js';
import { getMasonryHost } from './masonry-host.js';
import { MasonryBaseLookup } from './masonry-base-item-lookup.js';

/** Layout entry points and worker packing of the masonry. */
export abstract class MasonryBasePack extends MasonryBaseLookup {
  // -------------------------------------------------------------- layout

  /** Computes the layout now. */
  layout(): void {
    const host = getMasonryHost(this);
    if (host.depth > 0) {
      host.pendingLayout = true;
      return;
    }
    cancelAnimationFrame(host.frame);
    host.frame = 0;
    this.go();
  }


  /**
   * Packs on the main thread, or in the worker. With a worker the result of an
   * earlier identical request is used; otherwise the request is sent and
   * `null` is returned until the worker has answered. Without workers, or
   * after one fails, packing falls back to the main thread.
   * @exception default-path
   */
  private packNow(
    items: WarMasonryPackItem[],
    options: WarMasonryPackOptions,
  ): ReturnType<typeof pack> | null {
    const host = getMasonryHost(this);
    const worker = host.useWorker ? this.acquireWorker() : null;
    if (!worker) return pack(items, options);
    const key = JSON.stringify([items, options]);
    if (host.workerResult?.key === key) return host.workerResult.result;
    if (host.workerKey === key) return null;
    host.workerKey = key;
    const id = ++host.job;
    const onMessage = (event: { data: WarMasonryPackReply }) => {
      if (event.data.id !== id) return;
      cleanup();
      if (event.data.result && host.workerKey === key) {
        host.workerResult = { key, result: event.data.result };
        this.layout();
      } else if (event.data.error) this.workerFailed(event.data.error);
    };
    const onError = (event: { message?: string }) => {
      cleanup();
      this.workerFailed(event.message ?? 'worker error');
    };
    const cleanup = () => {
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);
    };
    worker.addEventListener('message', onMessage);
    worker.addEventListener('error', onError);
    try {
      worker.postMessage({ id, items, options });
    } catch (error) {
      cleanup();
      this.workerFailed(String(error), false);
    }
    return host.useWorker && host.workerKey === key
      ? null
      : pack(items, options);
  }


  private acquireWorker(): WarMasonryWorkerLike | null {
    const host = getMasonryHost(this);
    if (host.packerWorker) return host.packerWorker;
    host.ownWorker ??= createPackerWorker();
    return host.ownWorker;
  }


  /** A crashed worker is dropped for good; packing goes back to the main thread. */
  private workerFailed(message: string, relayout = true): void {
    const host = getMasonryHost(this);
    host.ownWorker?.terminate();
    host.ownWorker = null;
    host.packerWorker = null;
    host.useWorker = false;
    host.workerKey = '';
    this.send('error', { message: `packing worker failed: ${message}` });
    if (relayout) this.layout();
  }


  /** Runs the layout, inside a view transition when asked for. @exception default-path */
  private go(): void {
    const host = getMasonryHost(this);
    const doc = this.ownerDocument as Document & {
      startViewTransition?: (update: () => void) => unknown;
    };
    if (
      host.viewTransition &&
      !host.reduced &&
      typeof doc.startViewTransition === 'function'
    ) {
      doc.startViewTransition(() => host.run());
      return;
    }
    host.run();
  }


  /** Marks the measurements as stale and lays out again. */
  invalidate(): void {
    const host = getMasonryHost(this);
    host.heights.clear();
    for (const element of host.everyItem())
      element.style.removeProperty('block-size');
    this.layout();
  }


  /** Runs several changes and lays out once at the end. */
  batch(change: () => void): void {
    const host = getMasonryHost(this);
    host.depth++;
    try {
      change();
    } finally {
      host.depth--;
    }
    if (host.depth === 0) {
      host.pendingLayout = false;
      this.layout();
    }
  }
}
