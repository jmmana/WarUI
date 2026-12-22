/** The decoder worker pool, loaded when a decoder prepares in a worker. */
import { WarDocumentViewerError } from './viewer-types.js';

/** The minimal surface of a Worker the pool needs. */
export interface WorkerLike {
  postMessage(message: unknown, transfer?: Transferable[]): void;
  terminate(): void;
  onmessage: ((event: { data: unknown }) => void) | null;
  onerror: ((event: { message?: string }) => void) | null;
}

/** A small pool that runs one message per worker at a time and queues the rest. */
export class WarDocumentViewerWorkerPool {
  #idle: WorkerLike[] = [];
  #all = new Set<WorkerLike>();
  #queue: (() => void)[] = [];
  constructor(
    private readonly create: (url: string) => WorkerLike,
    readonly size: number,
  ) {}
  get active(): number {
    return this.#all.size - this.#idle.length;
  }
  run<T>(
    url: string,
    message: unknown,
    transfer: Transferable[] = [],
  ): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const start = (): void => {
        const worker = this.#idle.pop() ?? this.#createWorker(url);
        const finish = (): void => {
          worker.onmessage = null;
          worker.onerror = null;
          this.#idle.push(worker);
          this.#queue.shift()?.();
        };
        worker.onmessage = (event) => {
          finish();
          resolve(event.data as T);
        };
        worker.onerror = (event) => {
          finish();
          reject(
            new WarDocumentViewerError(
              'decoder',
              event.message ?? 'The worker failed.',
              { subtype: 'worker' },
            ),
          );
        };
        worker.postMessage(message, transfer);
      };
      if (this.#idle.length || this.#all.size < this.size) start();
      else this.#queue.push(start);
    });
  }
  #createWorker(url: string): WorkerLike {
    const worker = this.create(url);
    this.#all.add(worker);
    return worker;
  }
  dispose(): void {
    for (const worker of this.#all) worker.terminate();
    this.#all.clear();
    this.#idle = [];
    this.#queue = [];
  }
}
