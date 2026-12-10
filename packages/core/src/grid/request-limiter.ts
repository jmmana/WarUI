export interface RequestLimiterOptions {
  /** Requests running at once. Defaults to 4. */
  readonly maxConcurrent?: number;
  /** Queued requests above this number are rejected. Defaults to 100. */
  readonly maxQueue?: number;
}

const abortError = (signal: AbortSignal): Error =>
  signal.reason instanceof Error
    ? signal.reason
    : new DOMException('Aborted', 'AbortError');

export class RequestLimiterFull extends Error {
  constructor() {
    super('The request queue is full');
    this.name = 'RequestLimiterFull';
  }
}

export interface RequestLimiter {
  /** Runs `task` when a slot is free. A task whose signal aborts while queued is dropped. */
  run<T>(
    task: (signal: AbortSignal) => Promise<T>,
    signal?: AbortSignal,
  ): Promise<T>;
  readonly running: number;
  readonly queued: number;
}

/** Limits parallel block or page requests, queues the rest in order, and applies backpressure. */
export function createRequestLimiter(
  options: RequestLimiterOptions = {},
): RequestLimiter {
  const maxConcurrent = Math.max(1, options.maxConcurrent ?? 4);
  const maxQueue = Math.max(0, options.maxQueue ?? 100);
  let running = 0;
  const queue: (() => void)[] = [];
  const next = () => {
    while (running < maxConcurrent && queue.length) queue.shift()!();
  };
  return {
    get running() {
      return running;
    },
    get queued() {
      return queue.length;
    },
    run<T>(
      task: (signal: AbortSignal) => Promise<T>,
      signal?: AbortSignal,
    ): Promise<T> {
      return new Promise<T>((resolve, reject) => {
        const controller = new AbortController();
        const start = () => {
          if (signal?.aborted) {
            reject(abortError(signal));
            next();
            return;
          }
          running++;
          signal?.addEventListener(
            'abort',
            () => controller.abort(signal.reason),
            { once: true },
          );
          task(controller.signal)
            .then(resolve, reject)
            .finally(() => {
              running--;
              next();
            });
        };
        if (running < maxConcurrent) return start();
        if (queue.length >= maxQueue) return reject(new RequestLimiterFull());
        queue.push(start);
        signal?.addEventListener(
          'abort',
          () => {
            const i = queue.indexOf(start);
            if (i >= 0) {
              queue.splice(i, 1);
              reject(abortError(signal));
            }
          },
          { once: true },
        );
      });
    },
  };
}
