import {
  WarDocumentViewerError,
  type WarDocumentViewerAuthChallenge,
  type WarDocumentViewerFetch,
  type WarDocumentViewerLoadMode,
  type WarDocumentViewerRetry,
  type WarDocumentViewerSource,
  type WarDocumentViewerSourceEncoding,
} from './viewer-types.js';

import { type LoaderOptions, type LoadedBytes, type ResolvedRetry, isAbort, readStream, fileNameOf, withStall, retryable, abortError, sleep } from './viewer-loader-stream.js';

/** Handles a single 401/403 authentication challenge and updates request headers. */
async function applyAuthChallenge(o: LoaderOptions, url: string, headers: Record<string, string>, error: WarDocumentViewerError): Promise<void> {
  let result;
  try {
    result = await o.onAuthChallenge!({ status: error.status!, url });
  } catch {
    throw error;
  }
  if (typeof result === 'string') headers['Authorization'] = `Bearer ${result}`;
  else Object.assign(headers, result);
}

/** Executes fetchWithRetry. */
export async function fetchWithRetry(
  o: LoaderOptions,
  url: string,
): Promise<LoadedBytes> {
  let attempt = 0;
  const headers = { ...o.headers };
  let challenged = false;
  for (;;) {
    try {
      return await fetchOnce(o, url, headers);
    } catch (raw) {
      if (isAbort(raw) || o.signal.aborted) throw abortError();
      const error =
        raw instanceof WarDocumentViewerError
          ? raw
          : new WarDocumentViewerError('network', 'The request failed.', {
              cause: raw,
            });
      if (error.code === 'http' && (error.status === 401 || error.status === 403) && o.onAuthChallenge && !challenged) {
        challenged = true;
        await applyAuthChallenge(o, url, headers, error);
        continue;
      }
      if (attempt >= o.retry.attempts || !retryable(o.retry, error))
        throw error;
      attempt += 1;
      const afterHeader = Number(
        error.subtype?.startsWith('retry-after:')
          ? error.subtype.slice(12)
          : NaN,
      );
      const delay = Number.isFinite(afterHeader)
        ? afterHeader * 1000
        : Math.min(o.retry.maxDelay, o.retry.baseDelay * 2 ** (attempt - 1));
      o.onRetry(attempt, delay, error);
      await sleep(delay, o.signal);
    }
  }
}

function describeFailure(error: unknown): WarDocumentViewerError {
  const message = error instanceof Error ? error.message : String(error);
  if (
    error instanceof TypeError &&
    /cors|cross-origin|access control/i.test(message)
  )
    return new WarDocumentViewerError(
      'cors',
      'The request was blocked by CORS.',
      { cause: error },
    );
  return new WarDocumentViewerError('network', 'The network request failed.', {
    cause: error,
  });
}

/** Validates an HTTP response status, attaching Retry-After metadata on failure. */
function checkHttpResponse(response: Response): void {
    if (response.ok) return;
    const after = response.headers.get('retry-after');
    const seconds =
      after !== null && /^\d+$/.test(after) ? Number(after) : null;
    throw new WarDocumentViewerError(
      'http',
      `The server answered ${response.status}.`,
      {
        status: response.status,
        ...(seconds !== null ? { subtype: `retry-after:${seconds}` } : {}),
      },
    );
}

/** Creates the linked abort controller, timeout timer, request init builder, and guarded race wrapper. */
function createFetchContext(o: LoaderOptions, headers: Record<string, string>) {
  const run = o.fetchFn ?? ((u: string, init: RequestInit) => fetch(u, init));
  const control = new AbortController();
  const link = (): void => control.abort();
  o.signal.addEventListener('abort', link, { once: true });
  let totalTimer: ReturnType<typeof setTimeout> | undefined;
  let timedOut = false;
  if (o.timeout > 0)
    totalTimer = setTimeout(() => {
      timedOut = true;
      control.abort();
    }, o.timeout);
  const init = (extra: Record<string, string> = {}): RequestInit => {
    const base: RequestInit = {
      headers: { ...headers, ...extra },
      credentials: o.credentials,
      signal: control.signal,
    };
    if (o.mode) base.mode = o.mode;
    if (o.referrerPolicy) base.referrerPolicy = o.referrerPolicy;
    return base;
  };
  const aborted = new Promise<never>((_, reject) =>
    control.signal.addEventListener('abort', () => reject(abortError()), {
      once: true,
    }),
  );
  aborted.catch(() => undefined);
  const guard = async <T>(work: () => Promise<T>): Promise<T> => {
    try {
      return await Promise.race([work(), aborted]);
    } catch (error) {
      if (timedOut)
        throw new WarDocumentViewerError('timeout', 'The request timed out.', {
          subtype: 'total',
        });
      if (o.signal.aborted) throw abortError();
      if (error instanceof WarDocumentViewerError || isAbort(error))
        throw error;
      throw describeFailure(error);
    }
  };
  return { run, control, link, totalTimer, init, guard };
}

/** Reads an HTTP 206 partial-content response and fetches remaining chunks when needed. */
async function readRangeResponse(o: LoaderOptions, url: string, run: WarDocumentViewerFetch, init: (extra?: Record<string, string>) => RequestInit, guard: <T>(work: () => Promise<T>) => Promise<T>, first: Response, fileName: string, mimeType: string): Promise<LoadedBytes> {
      const range = /\/(\d+)\s*$/.exec(
        first.headers.get('content-range') ?? '',
      );
      const total = range ? Number(range[1]) : null;
      if (total !== null && o.maxFileSize > 0 && total > o.maxFileSize)
        failTooLarge(o);
      const firstBytes = new Uint8Array(await guard(() => first.arrayBuffer()));
      if (total === null || firstBytes.byteLength >= total) {
        o.onProgress(firstBytes.byteLength, total ?? firstBytes.byteLength);
        return {
          bytes: firstBytes,
          mode: 'range',
          fileName,
          mimeType,
          total: firstBytes.byteLength,
        };
      }
      return await guard(() =>
        loadChunks(o, url, run, init, firstBytes, total, fileName, mimeType),
      );
}

/** Reads a full HTTP response body via stream or arrayBuffer with stall and size guards. */
async function readFullResponse(o: LoaderOptions, control: AbortController, guard: <T>(work: () => Promise<T>) => Promise<T>, first: Response, wantRange: boolean, declared: string | null, fileName: string, mimeType: string): Promise<LoadedBytes> {
    if (wantRange && o.rangeRequests === 'on' && o.rangeFallback === 'error')
      throw new WarDocumentViewerError(
        'http',
        'The server does not support range requests.',
        { status: 416 },
      );
    const total =
      declared !== null && /^\d+$/.test(declared) ? Number(declared) : null;
    if (total !== null && o.maxFileSize > 0 && total > o.maxFileSize)
      failTooLarge(o);
    if (!first.body) {
      const bytes = new Uint8Array(await guard(() => first.arrayBuffer()));
      o.onProgress(bytes.byteLength, bytes.byteLength);
      return {
        bytes,
        mode: 'full',
        fileName,
        mimeType,
        total: bytes.byteLength,
      };
    }
    const bytes = await guard(() =>
      withStall(o, (stall) =>
        readStream(
          first.body as ReadableStream<Uint8Array>,
          total,
          control.signal,
          (l, t) => {
            if (o.maxFileSize > 0 && l > o.maxFileSize) failTooLarge(o);
            o.onProgress(l, t);
          },
          stall,
          (prefix) => o.onPrefix(prefix),
        ),
      ),
    );
    return { bytes, mode: 'full', fileName, mimeType, total: bytes.byteLength };
}

async function fetchOnce(o: LoaderOptions, url: string, headers: Record<string, string>): Promise<LoadedBytes> {
  const { run, control, link, totalTimer, init, guard } = createFetchContext(o, headers);
  try {
    const wantRange = o.rangeRequests !== 'off';
    const first = await guard(() =>
      run(
        url,
        init(wantRange ? { Range: `bytes=0-${o.rangeChunkSize - 1}` } : {}),
      ),
    );
    checkHttpResponse(first);
    const fileName = fileNameOf(url, first);
    const mimeType = first.headers.get('content-type')?.split(';')[0] ?? '';
    const declared = first.headers.get('content-length');
    if (first.status === 206) return await readRangeResponse(o, url, run, init, guard, first, fileName, mimeType);
    return await readFullResponse(o, control, guard, first, wantRange, declared, fileName, mimeType);
  } finally {
    clearTimeout(totalTimer);
    o.signal.removeEventListener('abort', link);
    control.abort();
  }
}

function failTooLarge(o: LoaderOptions): never {
  throw new WarDocumentViewerError(
    'too-large',
    `The file is larger than the ${o.maxFileSize} byte limit.`,
  );
}

async function loadChunks(
  o: LoaderOptions,
  url: string,
  run: WarDocumentViewerFetch,
  init: (extra?: Record<string, string>) => RequestInit,
  firstBytes: Uint8Array,
  total: number,
  fileName: string,
  mimeType: string,
): Promise<LoadedBytes> {
  const size = o.rangeChunkSize;
  const count = Math.ceil(total / size);
  const out = new Uint8Array(total);
  out.set(firstBytes, 0);
  let loaded = firstBytes.byteLength;
  o.onChunk(0, count, firstBytes.byteLength, 'loaded');
  o.onPrefix(firstBytes);
  o.onProgress(loaded, total);
  let next = 1;
  const worker = async (): Promise<void> => {
    while (next < count) {
      const index = next;
      next += 1;
      const start = index * size;
      const end = Math.min(total, start + size) - 1;
      o.onChunk(index, count, end - start + 1, 'inflight');
      const response = await run(url, init({ Range: `bytes=${start}-${end}` }));
      if (!response.ok)
        throw new WarDocumentViewerError(
          'http',
          `The server answered ${response.status}.`,
          {
            status: response.status,
          },
        );
      const part = new Uint8Array(await response.arrayBuffer());
      out.set(part, start);
      loaded += part.byteLength;
      o.onChunk(index, count, part.byteLength, 'loaded');
      o.onProgress(loaded, total);
    }
  };
  const lanes = Math.max(1, Math.min(o.maxConcurrentRequests, count - 1));
  await Promise.all(Array.from({ length: lanes }, worker));
  return { bytes: out, mode: 'range', fileName, mimeType, total };
}
