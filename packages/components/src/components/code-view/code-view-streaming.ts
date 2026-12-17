import type { CodeViewHost } from './code-view-host.js';

/** Appends streamed text; rendering is batched per frame (CODEV-A18-F01, A18-F05). */
export function applyStreamChunk(host: CodeViewHost, text: string): void {
  if (!text) return;
  host._streamStatus = '';
  host.isAutoFormatOff = false;
  host.streaming = true;
  host.buffer += String(text);
  if (host.frame === undefined)
    host.frame = setTimeout(() => applyStreamBuffer(host), 16);
}

/** Renders buffered text now. */
export function applyStreamFlush(host: CodeViewHost): void {
  applyStreamBuffer(host);
}

/** Ends the stream; formatting and validation run now (CODEV-A18-F08). */
export function closeStream(
  host: CodeViewHost,
  options: { status?: 'complete' | 'error' | 'aborted' } = {},
): void {
  applyStreamBuffer(host);
  const status = options.status ?? 'complete';
  host.isAutoFormatOff = status !== 'complete';
  host._streamStatus = status === 'complete' ? '' : status;
  host.streaming = false;
  host.pendingStreamEnd = status;
}

/** Pulls every chunk from the source into `push` until it ends or the abort fires. */
async function loadStreamChunks(
  source:
    AsyncIterable<string | Uint8Array> | ReadableStream<string | Uint8Array>,
  abort: AbortController,
  push: (chunk: string | Uint8Array) => void,
): Promise<'complete' | 'aborted'> {
  if ('getReader' in source) {
    const reader = source.getReader();
    for (;;) {
      if (abort.signal.aborted) {
        await reader.cancel();
        return 'aborted';
      }
      const { done, value } = await reader.read();
      if (done) break;
      push(value);
    }
  } else {
    for await (const chunk of source) {
      if (abort.signal.aborted) return 'aborted';
      push(chunk);
    }
  }
  return 'complete';
}

/**
 * Reads a stream of text (async iterable or ReadableStream of strings or bytes) into the viewer
 * (CODEV-A18-F10). Resolves with how the stream ended; failures never throw.
 */
export async function loadStream(
  host: CodeViewHost,
  source:
    AsyncIterable<string | Uint8Array> | ReadableStream<string | Uint8Array>,
  options: { signal?: AbortSignal; reset?: boolean } = {},
): Promise<'complete' | 'error' | 'aborted'> {
  if (options.reset !== false) host.code = '';
  host.streamAbort?.abort();
  const abort = new AbortController();
  host.streamAbort = abort;
  options.signal?.addEventListener('abort', () => abort.abort());
  const decoder = new TextDecoder();
  const push = (chunk: string | Uint8Array): void =>
    applyStreamChunk(
      host,
      typeof chunk === 'string'
        ? chunk
        : decoder.decode(chunk, { stream: true }),
    );
  host._streamStatus = '';
  host.streaming = true;
  let status: 'complete' | 'error' | 'aborted' = 'complete';
  try {
    status = await loadStreamChunks(source, abort, push);
  } catch (error) {
    status = 'error';
    host.emit('code-view-render-error', { source: 'stream', error });
  }
  if (host.streamAbort === abort) host.streamAbort = undefined;
  closeStream(host, { status });
  return status;
}

/** Stops a stream started with `streamFrom`; the text so far stays and is marked as incomplete. */
export function applyStreamStop(host: CodeViewHost): void {
  host.streamAbort?.abort();
}

/** Flush stream for the code view. */
export function applyStreamBuffer(host: CodeViewHost): void {
  if (host.frame !== undefined) clearTimeout(host.frame);
  host.frame = undefined;
  if (host.buffer) {
    host.code += host.buffer;
    host.buffer = '';
  }
}
