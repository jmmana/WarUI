/**
 * GRID-A20-F25: worker messaging protocol for streaming export and import.
 *
 * The app hosts a module worker that calls `startStreamWorker(self)` (see
 * `apps/docs/src/lib/stream-export.worker.ts`) and passes a `createWorker`
 * factory; a CSP that blocks `blob:` workers is not a problem because the
 * worker is a normal same-origin module. Without a factory, the same handler
 * runs in the calling thread.
 *
 * Protocol (every request is answered once, in order, with the same job and seq):
 * - `encode-begin {job, spec}` -> `bytes {seq: 0}`
 * - `encode-rows {job, seq, rows}` -> `bytes {seq}` (the buffer is transferred)
 * - `encode-end {job, seq, final}` -> `bytes {seq}`; the job is released
 * - `decode-begin {job, spec}` -> `records {seq: 0}`
 * - `decode-bytes {job, seq, bytes}` (transferred) -> `records {seq}`
 * - `decode-end {job, seq}` -> `records {seq}`; the job is released
 * - `release {job}` -> no answer; drops the job state (cancellation)
 * - any failure -> `error {job, seq, message}`; the job is released
 */
import {
  createStreamDecoder,
  createStreamEncoder,
  type DecodedRecord,
  type StreamDecoder,
  type StreamDecoderSpec,
  type StreamEncoder,
  type StreamEncoderEnd,
  type StreamEncoderSpec,
} from './stream-codec.js';

/** The part of `Worker` the streaming pipeline uses (structurally the same as the columnar engine's `WorkerLike`). */
export interface StreamWorkerLike {
  postMessage(message: unknown, transfer?: Transferable[]): void;
  addEventListener(type: string, listener: (event: Event) => void): void;
  terminate(): void;
}

export type StreamWorkerRequest =
  | { readonly type: 'encode-begin'; readonly job: number; readonly spec: StreamEncoderSpec }
  | {
      readonly type: 'encode-rows';
      readonly job: number;
      readonly seq: number;
      readonly rows: readonly unknown[];
    }
  | {
      readonly type: 'encode-end';
      readonly job: number;
      readonly seq: number;
      readonly final?: StreamEncoderEnd;
    }
  | { readonly type: 'decode-begin'; readonly job: number; readonly spec: StreamDecoderSpec }
  | {
      readonly type: 'decode-bytes';
      readonly job: number;
      readonly seq: number;
      readonly bytes: Uint8Array;
    }
  | { readonly type: 'decode-end'; readonly job: number; readonly seq: number }
  | { readonly type: 'release'; readonly job: number };

export type StreamWorkerResponse =
  | {
      readonly type: 'bytes';
      readonly job: number;
      readonly seq: number;
      readonly bytes: Uint8Array;
    }
  | {
      readonly type: 'records';
      readonly job: number;
      readonly seq: number;
      readonly records: readonly DecodedRecord[];
      readonly delimiter?: string;
    }
  | {
      readonly type: 'error';
      readonly job: number;
      readonly seq: number;
      readonly message: string;
    };

export interface StreamWorkerScope {
  postMessage(message: StreamWorkerResponse, transfer?: Transferable[]): void;
  addEventListener(
    type: 'message',
    listener: (event: { readonly data: StreamWorkerRequest }) => void,
  ): void;
}

type JobState = StreamEncoder | StreamDecoder;

/** Handles one request against the job table. Shared by the worker and the inline transport. */
export function handleStreamRequest(
  jobs: Map<number, JobState>,
  request: StreamWorkerRequest,
): StreamWorkerResponse | undefined {
  const seq = 'seq' in request ? request.seq : 0;
  try {
    switch (request.type) {
      case 'encode-begin': {
        const encoder = createStreamEncoder(request.spec);
        jobs.set(request.job, encoder);
        return { type: 'bytes', job: request.job, seq: 0, bytes: encoder.begin() };
      }
      case 'encode-rows':
      case 'encode-end': {
        const encoder = jobs.get(request.job) as StreamEncoder | undefined;
        if (!encoder || !('rows' in encoder))
          throw new Error(`Unknown encode job ${request.job}.`);
        if (request.type === 'encode-rows')
          return {
            type: 'bytes',
            job: request.job,
            seq,
            bytes: encoder.rows(request.rows),
          };
        jobs.delete(request.job);
        return {
          type: 'bytes',
          job: request.job,
          seq,
          bytes: encoder.end(request.final),
        };
      }
      case 'decode-begin':
        jobs.set(request.job, createStreamDecoder(request.spec));
        return { type: 'records', job: request.job, seq: 0, records: [] };
      case 'decode-bytes':
      case 'decode-end': {
        const decoder = jobs.get(request.job) as StreamDecoder | undefined;
        if (!decoder || !('push' in decoder))
          throw new Error(`Unknown decode job ${request.job}.`);
        const records =
          request.type === 'decode-bytes'
            ? decoder.push(request.bytes)
            : decoder.end();
        if (request.type === 'decode-end') jobs.delete(request.job);
        return {
          type: 'records',
          job: request.job,
          seq,
          records,
          ...(decoder.delimiter !== undefined && { delimiter: decoder.delimiter }),
        };
      }
      case 'release':
        jobs.delete(request.job);
        return undefined;
    }
  } catch (error) {
    jobs.delete(request.job);
    return {
      type: 'error',
      job: request.job,
      seq,
      message: error instanceof Error ? error.message : String(error),
    };
  }
}

/** The buffer of `bytes` when the view covers all of it, so it can be transferred safely. */
export function ownBuffer(bytes: Uint8Array): Transferable[] {
  return bytes.byteOffset === 0 && bytes.byteLength === bytes.buffer.byteLength
    ? [bytes.buffer as ArrayBuffer]
    : [];
}

/** Entry point of the streaming worker: call `startStreamWorker(self)` in a module worker. */
export function startStreamWorker(scope: StreamWorkerScope): void {
  const jobs = new Map<number, JobState>();
  scope.addEventListener('message', (event) => {
    const response = handleStreamRequest(jobs, event.data);
    if (!response) return;
    scope.postMessage(response, response.type === 'bytes' ? ownBuffer(response.bytes) : []);
  });
}

/** Sends requests to the encoder/decoder, in a worker or in this thread. */
export interface StreamTransport {
  /** True when requests run in a worker. */
  readonly inWorker: boolean;
  request(
    message: Exclude<StreamWorkerRequest, { type: 'release' }>,
    transfer?: Transferable[],
  ): Promise<StreamWorkerResponse>;
  /** Drops the job; terminates the worker when this transport created it. */
  close(job?: number): void;
}

export class StreamWorkerError extends Error {
  override readonly name = 'StreamWorkerError';
}

function unwrap(response: StreamWorkerResponse): StreamWorkerResponse {
  if (response.type === 'error') throw new StreamWorkerError(response.message);
  return response;
}

/** Runs the protocol in the calling thread. */
export function createInlineStreamTransport(): StreamTransport {
  const jobs = new Map<number, JobState>();
  return {
    inWorker: false,
    request: (message) => {
      try {
        const response = handleStreamRequest(jobs, message);
        return Promise.resolve(unwrap(response!));
      } catch (error) {
        return Promise.reject(error instanceof Error ? error : new Error(String(error)));
      }
    },
    close(job) {
      if (job === undefined) jobs.clear();
      else jobs.delete(job);
    },
  };
}

/** Runs the protocol in a worker made by `createWorker`. The worker is terminated on close. */
export function createWorkerStreamTransport(worker: StreamWorkerLike): StreamTransport {
  const pending = new Map<
    string,
    { resolve(value: StreamWorkerResponse): void; reject(error: Error): void }
  >();
  let closed = false;
  const failAll = (error: Error) => {
    for (const entry of pending.values()) entry.reject(error);
    pending.clear();
  };
  worker.addEventListener('message', (event) => {
    const data = (event as MessageEvent<StreamWorkerResponse>).data;
    const key = `${data.job}:${data.seq}`;
    const entry = pending.get(key);
    if (!entry) return;
    pending.delete(key);
    if (data.type === 'error') entry.reject(new StreamWorkerError(data.message));
    else entry.resolve(data);
  });
  worker.addEventListener('error', () =>
    failAll(new StreamWorkerError('The streaming worker crashed.')),
  );
  return {
    inWorker: true,
    request(message, transfer = []) {
      if (closed)
        return Promise.reject(new StreamWorkerError('The streaming worker was closed.'));
      const seq = 'seq' in message ? message.seq : 0;
      return new Promise((resolve, reject) => {
        pending.set(`${message.job}:${seq}`, { resolve, reject });
        worker.postMessage(message, transfer);
      });
    },
    close(job) {
      if (closed) return;
      if (job !== undefined) worker.postMessage({ type: 'release', job });
      closed = true;
      failAll(new StreamWorkerError('The streaming worker was closed.'));
      worker.terminate();
    },
  };
}
