import {
  WarDocumentViewerError,
  type WarDocumentViewerAuthChallenge,
  type WarDocumentViewerFetch,
  type WarDocumentViewerLoadMode,
  type WarDocumentViewerRetry,
  type WarDocumentViewerSource,
  type WarDocumentViewerSourceEncoding,
} from './viewer-types.js';

import { type LoaderOptions, type LoadedBytes, decodeBase64, readStream, takeBuffer, withStall, abortError } from './viewer-loader-stream.js';
import { fetchWithRetry } from './viewer-loader-fetch.js';

/** Loads bytes from an ArrayBuffer, TypedArray, or Blob source. */
async function loadMemorySource(o: LoaderOptions, source: unknown, limit: (size: number) => void): Promise<LoadedBytes | null> {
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
  return null;
}

/** Loads bytes from a ReadableStream source with stall detection and size limits. */
async function loadStreamSource(o: LoaderOptions, source: ReadableStream<Uint8Array>, signal: AbortSignal, limit: (size: number) => void): Promise<LoadedBytes> {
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

/** Executes loadBytes. */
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
  const memory = await loadMemorySource(o, source, limit);
  if (memory) return memory;
  if (typeof source === 'object' && 'getReader' in source)
    return loadStreamSource(o, source as ReadableStream<Uint8Array>, signal, limit);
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

