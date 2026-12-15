import {
  createPackerWorker,
  pack,
  type WarMasonryPackItem,
  type WarMasonryPackOptions,
  type WarMasonryPackReply,
  type WarMasonryWorkerLike,
} from '../masonry-model.js';
import type { WarMasonry } from '../war-masonry.js';

interface Self {
  useWorker: boolean;
  packerWorker: WarMasonryWorkerLike | null;
  ownWorker: WarMasonryWorkerLike | null;
  workerKey: string;
  workerResult: { key: string; result: ReturnType<typeof pack> } | null;
  job: number;
  layout(): void;
  send(name: string, detail: unknown): boolean;
}

/**
 * Packs on the main thread, or in the worker. With a worker the result of an
 * earlier identical request is used; otherwise the request is sent and
 * `null` is returned until the worker has answered. Without workers, or
 * after one fails, packing falls back to the main thread.
 */
export function packNow(
  host: WarMasonry,
  items: WarMasonryPackItem[],
  options: WarMasonryPackOptions,
): ReturnType<typeof pack> | null {
  const self = host as unknown as Self;
  const worker = self.useWorker ? acquireWorker(self) : null;
  if (!worker) return pack(items, options);
  const key = JSON.stringify([items, options]);
  if (self.workerResult?.key === key) return self.workerResult.result;
  if (self.workerKey === key) return null;
  self.workerKey = key;
  const id = ++self.job;
  const onMessage = (event: { data: WarMasonryPackReply }) => {
    if (event.data.id !== id) return;
    cleanup();
    if (event.data.result && self.workerKey === key) {
      self.workerResult = { key, result: event.data.result };
      self.layout();
    } else if (event.data.error) workerFailed(self, event.data.error);
  };
  const onError = (event: { message?: string }) => {
    cleanup();
    workerFailed(self, event.message ?? 'worker error');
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
    workerFailed(self, String(error), false);
  }
  return self.useWorker && self.workerKey === key
    ? null
    : pack(items, options);
}

function acquireWorker(self: Self): WarMasonryWorkerLike | null {
  if (self.packerWorker) return self.packerWorker;
  self.ownWorker ??= createPackerWorker();
  return self.ownWorker;
}

/** A crashed worker is dropped for good; packing goes back to the main thread. */
function workerFailed(self: Self, message: string, relayout = true): void {
  self.ownWorker?.terminate();
  self.ownWorker = null;
  self.packerWorker = null;
  self.useWorker = false;
  self.workerKey = '';
  self.send('error', { message: `packing worker failed: ${message}` });
  if (relayout) self.layout();
}
