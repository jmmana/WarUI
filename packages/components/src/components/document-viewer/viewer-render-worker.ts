/**
 * Client of the render worker.
 *
 * The worker script is supplied by the host (`worker.src`, any same-origin URL
 * including a blob URL). The viewer speaks a small message protocol with it:
 *
 * to the worker
 *  - `{ type: 'parse', id, page, payload }` parse a page, answer `parsed`
 *  - `{ type: 'render', id, page, payload, canvas, scale, region }` draw onto the
 *    transferred OffscreenCanvas, answer `done`
 *  - `{ type: 'cancel', id }` stop work for one job
 *
 * from the worker
 *  - `{ type: 'ready' }` once, when the script is running
 *  - `{ type: 'parsed', id, data }`, `{ type: 'done', id }`
 *  - `{ type: 'error', id, code, message }`
 */

/** The part of Worker the client uses. */
export interface WarDocumentViewerWorkerPort {
  postMessage(message: unknown, transfer?: Transferable[]): void;
  terminate(): void;
  addEventListener(
    type: string,
    listener: (event: { data?: Record<string, unknown> }) => void,
  ): void;
  removeEventListener(
    type: string,
    listener: (event: { data?: Record<string, unknown> }) => void,
  ): void;
}

export type WarDocumentViewerWorkerFactory = (
  src: string,
) => WarDocumentViewerWorkerPort;

/** Why the worker could not be used. */
export class WarDocumentViewerWorkerFailure extends Error {
  readonly reason: 'unsupported' | 'blocked' | 'script' | 'timeout' | 'crashed';
  constructor(
    reason: WarDocumentViewerWorkerFailure['reason'],
    message: string,
  ) {
    super(message);
    this.name = 'WarDocumentViewerWorkerFailure';
    this.reason = reason;
  }
}

interface Pending {
  resolve(value: Record<string, unknown>): void;
  reject(error: unknown): void;
}

/** One worker and the jobs running on it. */
export class WarDocumentViewerRenderWorkerClient {
  readonly src: string;
  #port: WarDocumentViewerWorkerPort | null = null;
  #ready: Promise<void> | null = null;
  #pending = new Map<number, Pending>();
  #next = 1;
  #dead: WarDocumentViewerWorkerFailure | null = null;
  #create: WarDocumentViewerWorkerFactory;
  #timeout: number;
  onCrash: ((failure: WarDocumentViewerWorkerFailure) => void) | null = null;

  constructor(
    src: string,
    create: WarDocumentViewerWorkerFactory,
    readyTimeout = 5000,
  ) {
    this.src = src;
    this.#create = create;
    this.#timeout = readyTimeout;
  }

  get alive(): boolean {
    return this.#port !== null && this.#dead === null;
  }

  /** Starts the worker and resolves when its script reports ready. */
  ready(): Promise<void> {
    if (this.#dead) return Promise.reject(this.#dead);
    this.#ready ??= new Promise<void>((resolve, reject) => {
      let port: WarDocumentViewerWorkerPort;
      try {
        port = this.#create(this.src);
      } catch (error) {
        const blocked =
          (error as { name?: string } | null)?.name === 'SecurityError';
        this.#dead = new WarDocumentViewerWorkerFailure(
          blocked ? 'blocked' : 'unsupported',
          (error as Error | null)?.message ?? 'The worker could not start.',
        );
        reject(this.#dead);
        return;
      }
      this.#port = port;
      let isReady = false;
      const timer = setTimeout(
        () =>
          fail(
            new WarDocumentViewerWorkerFailure(
              'timeout',
              'The worker did not report ready.',
            ),
          ),
        this.#timeout,
      );
      const fail = (failure: WarDocumentViewerWorkerFailure): void => {
        clearTimeout(timer);
        this.#dead ??= failure;
        for (const job of this.#pending.values()) job.reject(failure);
        this.#pending.clear();
        reject(failure);
        this.onCrash?.(failure);
      };
      port.addEventListener('message', (event) => {
        const message = event.data ?? {};
        if (message['type'] === 'ready') {
          isReady = true;
          clearTimeout(timer);
          resolve();
          return;
        }
        const job = this.#pending.get(message['id'] as number);
        if (!job) return;
        this.#pending.delete(message['id'] as number);
        if (message['type'] === 'error')
          job.reject(
            Object.assign(
              new Error(
                typeof message['message'] === 'string'
                  ? message['message']
                  : 'Worker error',
              ),
              {
                code:
                  typeof message['code'] === 'string'
                    ? message['code']
                    : 'worker',
              },
            ),
          );
        else job.resolve(message);
      });
      port.addEventListener('error', () =>
        fail(
          new WarDocumentViewerWorkerFailure(
            isReady ? 'crashed' : 'script',
            'The worker script failed.',
          ),
        ),
      );
    });
    return this.#ready;
  }

  /** Sends a job and resolves with the worker's answer. */
  request(
    message: Record<string, unknown>,
    transfer: Transferable[] = [],
  ): { id: number; promise: Promise<Record<string, unknown>> } {
    const id = this.#next;
    this.#next += 1;
    const promise = new Promise<Record<string, unknown>>((resolve, reject) => {
      if (!this.#port || this.#dead) {
        reject(this.#dead ?? new Error('The worker is not running.'));
        return;
      }
      this.#pending.set(id, {
        resolve,
        reject,
      });
      this.#port.postMessage({ ...message, id }, transfer);
    });
    return { id, promise };
  }

  /** Stops one job; the worker is told, the caller's promise is rejected. */
  cancel(id: number): void {
    const job = this.#pending.get(id);
    if (!job) return;
    this.#pending.delete(id);
    this.#port?.postMessage({ type: 'cancel', id });
    job.reject(new DOMException('The render was cancelled.', 'AbortError'));
  }

  terminate(): void {
    this.#port?.terminate();
    this.#port = null;
    for (const job of this.#pending.values())
      job.reject(new DOMException('The worker was terminated.', 'AbortError'));
    this.#pending.clear();
    this.#dead ??= new WarDocumentViewerWorkerFailure('crashed', 'Terminated.');
  }
}

const shared = new Map<
  string,
  { client: WarDocumentViewerRenderWorkerClient; refs: number }
>();

/** One worker per script URL, shared by every viewer that asks for it. */
export function acquireSharedWorker(
  src: string,
  create: WarDocumentViewerWorkerFactory,
): { client: WarDocumentViewerRenderWorkerClient; release: () => void } {
  let entry = shared.get(src);
  if (!entry || !entry.client.alive) {
    entry = {
      client: new WarDocumentViewerRenderWorkerClient(src, create),
      refs: 0,
    };
    shared.set(src, entry);
  }
  entry.refs += 1;
  const held = entry;
  return {
    client: held.client,
    release: () => {
      held.refs -= 1;
      if (held.refs <= 0) {
        held.client.terminate();
        if (shared.get(src) === held) shared.delete(src);
      }
    },
  };
}
