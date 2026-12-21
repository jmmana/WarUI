/** Transport and reliability helpers of WarFileUploader. */

export interface UploadRequest {
  url: string;
  method: string;
  headers: Record<string, string>;
  fields: Record<string, string>;
  name: string;
  body: Blob;
  chunk?: { index: number; count: number; offset: number; total: number };
  signal: AbortSignal;
  withCredentials?: boolean;
  /** Reports bytes of this request that were sent. */
  onProgress(loaded: number): void;
}

export interface UploadResponse {
  status: number;
  body?: unknown;
}

export type Transport = (request: UploadRequest) => Promise<UploadResponse>;

export class UploadError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'UploadError';
  }
}

export const RETRY_STATUSES = [0, 408, 429, 500, 502, 503, 504];

/** Default transport: XMLHttpRequest, for real upload progress. */
export const xhrTransport: Transport = (request) =>
  new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(request.method, request.url);
    xhr.withCredentials = request.withCredentials === true;
    for (const [k, v] of Object.entries(request.headers))
      xhr.setRequestHeader(k, v);
    const form = new FormData();
    for (const [k, v] of Object.entries(request.fields)) form.append(k, v);
    form.append('file', request.body, request.name);
    xhr.upload.onprogress = (e) => {
      request.onProgress(e.loaded);
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        let body: unknown = xhr.responseText;
        try {
          body = JSON.parse(xhr.responseText);
        } catch {
          /* plain text */
        }
        resolve({ status: xhr.status, body });
      } else reject(new UploadError(`HTTP ${String(xhr.status)}`, xhr.status));
    };
    xhr.onerror = () => {
      reject(new UploadError('Network error', 0));
    };
    request.signal.addEventListener('abort', () => {
      xhr.abort();
      reject(new UploadError('Aborted', -1));
    });
    xhr.send(form);
  });

export interface Chunk {
  index: number;
  offset: number;
  end: number;
}

/** Splits `size` bytes in parts of `chunkSize`; at least one part. */
export function planChunks(size: number, chunkSize: number): Chunk[] {
  if (chunkSize <= 0 || size <= chunkSize)
    return [{ index: 0, offset: 0, end: size }];
  const out: Chunk[] = [];
  for (let offset = 0; offset < size; offset += chunkSize)
    out.push({
      index: out.length,
      offset,
      end: Math.min(size, offset + chunkSize),
    });
  return out;
}

/** Exponential delay: base, 2*base, 4*base ... for attempt 0, 1, 2. */
export function backoffDelay(attempt: number, base: number): number {
  return base * 2 ** attempt;
}

export const sleep = (ms: number, signal?: AbortSignal): Promise<void> =>
  new Promise((resolve) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(t);
      resolve();
    });
  });

export async function checksum(
  blob: Blob,
  algorithm: 'sha-256' | 'sha-1' | 'sha-512',
): Promise<string> {
  const name = { 'sha-256': 'SHA-256', 'sha-1': 'SHA-1', 'sha-512': 'SHA-512' }[
    algorithm
  ];
  const digest = await crypto.subtle.digest(name, await blob.arrayBuffer());
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
}

export interface AttemptOptions {
  retries: number;
  backoff: number;
  retryOn: readonly number[];
  timeout: number;
  stallTimeout: number;
  signal: AbortSignal;
  onRetry?(attempt: number, error: UploadError): void;
}

/** Converts a transport error into an UploadError, reporting timeouts as status 0. */
function getUploadError(error: unknown, timedOut: boolean): UploadError {
  if (error instanceof UploadError)
    return timedOut ? new UploadError('Timed out', 0) : error;
  return new UploadError(error instanceof Error ? error.message : 'Failed', 0);
}

/** Sends one request with timeout, stall detection and retries. */
export async function applySendWithRetry(
  transport: Transport,
  make: (
    signal: AbortSignal,
    progress: (loaded: number) => void,
  ) => UploadRequest,
  options: AttemptOptions,
): Promise<UploadResponse> {
  for (let attempt = 0; ; attempt += 1) {
    const ctrl = new AbortController();
    const outer = () => ctrl.abort();
    options.signal.addEventListener('abort', outer);
    let timedOut = false;
    let stall: ReturnType<typeof setTimeout> | undefined;
    const onTimeout = (): void => {
      timedOut = true;
      ctrl.abort();
    };
    const arm = (): void => {
      if (options.stallTimeout <= 0) return;
      clearTimeout(stall);
      stall = setTimeout(onTimeout, options.stallTimeout);
    };
    const total = options.timeout > 0 ? setTimeout(onTimeout, options.timeout) : undefined;
    arm();
    try {
      return await transport(
        make(ctrl.signal, () => {
          arm();
        }),
      );
    } catch (error) {
      if (options.signal.aborted) throw new UploadError('Cancelled', -1);
      const failure = getUploadError(error, timedOut);
      if (
        attempt >= options.retries ||
        !options.retryOn.includes(failure.status)
      )
        throw failure;
      options.onRetry?.(attempt + 1, failure);
      await sleep(backoffDelay(attempt, options.backoff), options.signal);
    } finally {
      clearTimeout(stall);
      clearTimeout(total);
      options.signal.removeEventListener('abort', outer);
    }
  }
}
export { applySendWithRetry as sendWithRetry };
