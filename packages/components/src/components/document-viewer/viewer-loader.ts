import {
  WarDocumentViewerError,
  type WarDocumentViewerAuthChallenge,
  type WarDocumentViewerFetch,
  type WarDocumentViewerLoadMode,
  type WarDocumentViewerRetry,
  type WarDocumentViewerSource,
  type WarDocumentViewerSourceEncoding,
} from './viewer-types.js';

export interface LoaderOptions {
  source: WarDocumentViewerSource;
  sourceEncoding: WarDocumentViewerSourceEncoding;
  transferBuffer: boolean;
  fetchFn: WarDocumentViewerFetch | null;
  signal: AbortSignal;
  headers: Record<string, string>;
  credentials: RequestCredentials;
  mode: RequestMode | '';
  referrerPolicy: ReferrerPolicy | '';
  retry: ResolvedRetry;
  timeout: number;
  stallTimeout: number;
  rangeRequests: 'auto' | 'on' | 'off';
  rangeFallback: 'full' | 'error';
  rangeChunkSize: number;
  maxConcurrentRequests: number;
  streamLength: number | null;
  maxFileSize: number;
  onAuthChallenge: WarDocumentViewerAuthChallenge | null;
  onProgress(loaded: number, total: number | null): void;
  onRetry(attempt: number, delay: number, error: WarDocumentViewerError): void;
  onChunk(index: number, count: number, size: number, state: ChunkState): void;
  onPrefix(prefix: Uint8Array): void;
}

export interface ResolvedRetry {
  attempts: number;
  baseDelay: number;
  maxDelay: number;
  retryOn?: WarDocumentViewerRetry['retryOn'];
}

export type ChunkState = 'pending' | 'inflight' | 'loaded';

export interface LoadedBytes {
  bytes: Uint8Array;
  mode: WarDocumentViewerLoadMode;
  fileName: string;
  mimeType: string;
  total: number | null;
}

const DEFAULT_RETRY_STATUS = [408, 425, 429, 500, 502, 503, 504];

const abortError = (): DOMException =>
  new DOMException('The load was cancelled.', 'AbortError');

/** True when the failure is a cancellation, not a load error. */
export function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

/** Decodes raw base64, base64url or a data URI into bytes. */
export function decodeBase64(
  input: string,
  encoding: WarDocumentViewerSourceEncoding,
): { bytes: Uint8Array; mimeType: string } {
  let text = input.trim();
  let mimeType = '';
  const isData =
    encoding === 'data-uri' || (encoding === 'auto' && /^data:/i.test(text));
  if (isData) {
    const match = /^data:([^;,]*)((?:;[^;,]*)*),/i.exec(text);
    if (!match)
      throw new WarDocumentViewerError('format', 'The data URI is malformed.');
    mimeType = match[1] ?? '';
    text = text.slice(match[0].length);
    if (!/;base64/i.test(match[2] ?? '')) {
      const raw = decodeURIComponent(text);
      return { bytes: new TextEncoder().encode(raw), mimeType };
    }
  }
  text = text.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(text))
    throw new WarDocumentViewerError(
      'format',
      'The base64 text contains characters that are not valid.',
    );
  while (text.length % 4) text += '=';
  let binary: string;
  try {
    binary = atob(text);
  } catch (cause) {
    throw new WarDocumentViewerError('corrupt', 'The base64 text is corrupt.', {
      cause,
    });
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return { bytes, mimeType };
}

const sleep = (ms: number, signal: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    if (signal.aborted) return reject(abortError());
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = (): void => {
      clearTimeout(timer);
      reject(abortError());
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });

/** Reads a stream of byte chunks into one array. */
export async function readStream(
  stream: ReadableStream<Uint8Array>,
  total: number | null,
  signal: AbortSignal,
  onProgress: (loaded: number, total: number | null) => void,
  onStall?: () => void,
  onPrefix?: (prefix: Uint8Array) => void,
): Promise<Uint8Array> {
  const reader = stream.getReader();
  const parts: Uint8Array[] = [];
  let loaded = 0;
  const onAbort = (): void => void reader.cancel().catch(() => undefined);
  signal.addEventListener('abort', onAbort, { once: true });
  try {
    for (;;) {
      if (signal.aborted) throw abortError();
      const { done, value } = await reader.read();
      if (done) break;
      if (signal.aborted) throw abortError();
      parts.push(value);
      loaded += value.byteLength;
      onStall?.();
      onProgress(loaded, total);
      if (parts.length === 1) onPrefix?.(value);
    }
  } catch (error) {
    if (signal.aborted) throw abortError();
    if (error instanceof WarDocumentViewerError) throw error;
    throw new WarDocumentViewerError('network', 'The stream failed.', {
      cause: error,
    });
  } finally {
    signal.removeEventListener('abort', onAbort);
  }
  return concat(parts, loaded);
}

function concat(parts: Uint8Array[], length: number): Uint8Array {
  const out = new Uint8Array(length);
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.byteLength;
  }
  return out;
}

const fileNameOf = (url: string, response?: Response): string => {
  const disposition = response?.headers.get('content-disposition') ?? '';
  const named = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition);
  if (named?.[1]) return decodeURIComponent(named[1]);
  try {
    const path = new URL(url, 'http://local.invalid').pathname;
    const last = path.split('/').filter(Boolean).pop();
    return last ? decodeURIComponent(last) : '';
  } catch {
    return '';
  }
};

/** Loads bytes from any supported source. */
export async function loadBytes(o: LoaderOptions): Promise<LoadedBytes> {
  const { source, signal } = o;
  if (signal.aborted) throw abortError();
  const limit = (size: number): void => {
    if (o.maxFileSize > 0 && size > o.maxFileSize)
      throw new WarDocumentViewerError(
        'too-large',
        `The file is larger than the ${o.maxFileSize} byte limit.`,
      );
  };
  if (source === null || source === undefined || source === '')
    throw new WarDocumentViewerError('source', 'There is no document source.');
  if (source instanceof ArrayBuffer || ArrayBuffer.isView(source)) {
    const view =
      source instanceof ArrayBuffer
        ? new Uint8Array(source)
        : new Uint8Array(source.buffer, source.byteOffset, source.byteLength);
    limit(view.byteLength);
    const bytes = o.transferBuffer ? takeBuffer(source, view) : view;
    o.onProgress(bytes.byteLength, bytes.byteLength);
    return {
      bytes,
      mode: 'memory',
      fileName: '',
      mimeType: '',
      total: bytes.byteLength,
    };
  }
  if (typeof Blob !== 'undefined' && source instanceof Blob) {
    limit(source.size);
    const bytes = new Uint8Array(await source.arrayBuffer());
    o.onProgress(bytes.byteLength, bytes.byteLength);
    const name = (source as File).name;
    return {
      bytes,
      mode: 'memory',
      fileName: typeof name === 'string' ? name : '',
      mimeType: source.type,
      total: bytes.byteLength,
    };
  }
  if (typeof source === 'object' && 'getReader' in source) {
    if (o.streamLength !== null) limit(o.streamLength);
    const bytes = await withStall(o, (stall) =>
      readStream(
        source,
        o.streamLength,
        signal,
        (l, t) => {
          if (o.maxFileSize > 0 && l > o.maxFileSize)
            throw new WarDocumentViewerError(
              'too-large',
              'The file is too large.',
            );
          o.onProgress(l, t);
        },
        stall,
        (prefix) => o.onPrefix(prefix),
      ),
    );
    return {
      bytes,
      mode: 'stream',
      fileName: '',
      mimeType: '',
      total: bytes.byteLength,
    };
  }
  const text = source as string;
  const enc = o.sourceEncoding;
  const looksData = /^data:/i.test(text);
  if (
    enc === 'base64' ||
    enc === 'base64url' ||
    enc === 'data-uri' ||
    (enc === 'auto' && looksData)
  ) {
    const { bytes, mimeType } = decodeBase64(text, enc);
    limit(bytes.byteLength);
    o.onProgress(bytes.byteLength, bytes.byteLength);
    return {
      bytes,
      mode: 'memory',
      fileName: '',
      mimeType,
      total: bytes.byteLength,
    };
  }
  return fetchWithRetry(o, text);
}

function takeBuffer(
  source: ArrayBuffer | ArrayBufferView,
  view: Uint8Array,
): Uint8Array {
  const copy = view.slice();
  const buffer = source instanceof ArrayBuffer ? source : source.buffer;
  try {
    structuredClone(buffer, { transfer: [buffer] });
  } catch {
    // Detaching is best effort where transfer is not available.
  }
  return copy;
}

async function withStall<T>(
  o: LoaderOptions,
  run: (touch: () => void) => Promise<T>,
): Promise<T> {
  if (!(o.stallTimeout > 0)) return run(() => undefined);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let fail: (error: Error) => void = () => undefined;
  const stalled = new Promise<never>((_, reject) => {
    fail = reject;
  });
  const touch = (): void => {
    clearTimeout(timer);
    timer = setTimeout(
      () =>
        fail(
          new WarDocumentViewerError('timeout', 'The transfer stalled.', {
            subtype: 'stall',
          }),
        ),
      o.stallTimeout,
    );
  };
  touch();
  try {
    return await Promise.race([run(touch), stalled]);
  } finally {
    clearTimeout(timer);
  }
}

function retryable(
  retry: ResolvedRetry,
  error: WarDocumentViewerError,
): boolean {
  const rule = retry.retryOn;
  if (typeof rule === 'function') return rule(error);
  if (error.code === 'network') return true;
  if (error.code === 'timeout') return true;
  if (error.code === 'http' && error.status !== undefined)
    return (rule ?? DEFAULT_RETRY_STATUS).includes(error.status);
  return false;
}

async function fetchWithRetry(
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
      if (
        error.code === 'http' &&
        (error.status === 401 || error.status === 403) &&
        o.onAuthChallenge &&
        !challenged
      ) {
        challenged = true;
        let result;
        try {
          result = await o.onAuthChallenge({ status: error.status, url });
        } catch {
          throw error;
        }
        if (typeof result === 'string')
          headers['Authorization'] = `Bearer ${result}`;
        else Object.assign(headers, result);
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

async function fetchOnce(
  o: LoaderOptions,
  url: string,
  headers: Record<string, string>,
): Promise<LoadedBytes> {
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
  const check = (response: Response): void => {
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
  };
  try {
    const wantRange = o.rangeRequests !== 'off';
    const first = await guard(() =>
      run(
        url,
        init(wantRange ? { Range: `bytes=0-${o.rangeChunkSize - 1}` } : {}),
      ),
    );
    check(first);
    const fileName = fileNameOf(url, first);
    const mimeType = first.headers.get('content-type')?.split(';')[0] ?? '';
    const declared = first.headers.get('content-length');
    if (first.status === 206) {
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
