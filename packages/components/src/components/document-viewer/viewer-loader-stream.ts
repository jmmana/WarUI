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

export const abortError = (): DOMException =>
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

export const sleep = (ms: number, signal: AbortSignal): Promise<void> =>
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

/** Executes concat. */
export function concat(parts: Uint8Array[], length: number): Uint8Array {
  const out = new Uint8Array(length);
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.byteLength;
  }
  return out;
}

export const fileNameOf = (url: string, response?: Response): string => {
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
export function takeBuffer(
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

/** Executes withStall. */
export async function withStall<T>(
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

/** Executes retryable. */
export function retryable(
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

