/**
 * GRID-A20-F44: export generation in a worker.
 * The main thread only gathers data. The job is a pure function, so the worker and the main
 * thread produce identical files. Without workers, or when a worker fails to start, the same
 * job runs in the calling thread.
 */
export interface ExportWorkerLike {
  postMessage(message: unknown): void;
  addEventListener(
    type: 'message' | 'error',
    listener: (event: { data?: unknown }) => void,
  ): void;
  terminate(): void;
}

export type ExportWorkerMessage =
  | { readonly type: 'progress'; readonly done: number; readonly total: number }
  | { readonly type: 'done'; readonly bytes: Uint8Array }
  | { readonly type: 'error'; readonly message: string };

export interface ExportJob<TInput> {
  /** Values are pre-computed on the main thread: renderers that need the DOM never run in the worker. */
  readonly input: TInput;
}

export type ExportBuilder<TInput> = (
  input: TInput,
  progress: (done: number, total: number) => void,
  isCancelled: () => boolean,
) => Uint8Array;

export interface ExportWorkerOptions<TInput> {
  /** false = main thread. true or a URL = worker. */
  readonly exportWorker?: boolean | string;
  readonly createWorker?: (url: string | undefined) => ExportWorkerLike;
  readonly build: ExportBuilder<TInput>;
  readonly onProgress?: (done: number, total: number) => void;
}

export interface ExportRun {
  readonly result: Promise<Uint8Array>;
  /** Stops the worker, frees it and rejects the result with `WorkerExportCancelledError`. */
  cancel(): void;
  readonly mode: 'worker' | 'main';
}

export class WorkerExportCancelledError extends Error {
  constructor() {
    super('Export cancelled');
    this.name = 'WorkerExportCancelledError';
  }
}

/** Message handler the worker script installs: `self.onmessage = (e) => handleExportMessage(e.data, build, self.postMessage)`. */
export function handleExportMessage<TInput>(
  message: ExportJob<TInput>,
  build: ExportBuilder<TInput>,
  post: (message: ExportWorkerMessage) => void,
): void {
  try {
    const bytes = build(
      message.input,
      (done, total) => post({ type: 'progress', done, total }),
      () => false,
    );
    post({ type: 'done', bytes });
  } catch (error) {
    post({
      type: 'error',
      message: error instanceof Error ? error.message : 'Export failed',
    });
  }
}

export function runWorkerExport<TInput>(
  input: TInput,
  options: ExportWorkerOptions<TInput>,
): ExportRun {
  const wantsWorker =
    options.exportWorker !== undefined && options.exportWorker !== false;
  const url =
    typeof options.exportWorker === 'string' ? options.exportWorker : undefined;
  let cancelled = false;
  let worker: ExportWorkerLike | undefined;
  let rejectResult: (reason: unknown) => void = () => undefined;
  const result = new Promise<Uint8Array>((resolve, reject) => {
    rejectResult = reject;
    const main = () => {
      // Chunked by the builder through isCancelled, so cancellation also works without workers.
      queueMicrotask(() => {
        try {
          const bytes = options.build(
            input,
            (d, t) => options.onProgress?.(d, t),
            () => cancelled,
          );
          if (cancelled) reject(new WorkerExportCancelledError());
          else resolve(bytes);
        } catch (error) {
          reject(error instanceof Error ? error : new Error('Export failed'));
        }
      });
    };
    if (!wantsWorker || !options.createWorker) return main();
    try {
      worker = options.createWorker(url);
    } catch {
      worker = undefined;
      return main();
    }
    const w = worker;
    w.addEventListener('message', (event) => {
      const data = event.data as ExportWorkerMessage;
      if (data.type === 'progress') options.onProgress?.(data.done, data.total);
      else {
        w.terminate();
        worker = undefined;
        if (data.type === 'done') resolve(data.bytes);
        else reject(new Error(data.message));
      }
    });
    w.addEventListener('error', () => {
      w.terminate();
      worker = undefined;
      main();
    });
    w.postMessage({ input } satisfies ExportJob<TInput>);
  });
  return {
    result,
    mode: wantsWorker && options.createWorker ? 'worker' : 'main',
    cancel() {
      cancelled = true;
      if (worker) {
        worker.terminate();
        worker = undefined;
        rejectResult(new WorkerExportCancelledError());
      }
    },
  };
}
