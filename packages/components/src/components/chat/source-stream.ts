/** Reads an AsyncIterable or ReadableStream (strings, chunks or UTF-8 bytes) one item at a time. */
export async function* readSource(
  source: AsyncIterable<unknown> | ReadableStream<unknown>,
  signal?: AbortSignal,
): AsyncGenerator<unknown> {
  const decoder = new TextDecoder();
  const decode = (value: unknown) =>
    value instanceof Uint8Array
      ? decoder.decode(value, { stream: true })
      : value;
  if (typeof (source as ReadableStream).getReader === 'function') {
    const reader = (source as ReadableStream<unknown>).getReader();
    const onAbort = () => void reader.cancel().catch(() => undefined);
    signal?.addEventListener('abort', onAbort);
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) return;
        yield decode(value);
      }
    } finally {
      signal?.removeEventListener('abort', onAbort);
      reader.releaseLock();
    }
  }
  for await (const value of source as AsyncIterable<unknown>)
    yield decode(value);
}


/**
 * Coalesces text deltas so a burst of appends renders once per animation frame.
 * `schedule` defaults to requestAnimationFrame (a timer when there is no DOM).
 */
export function createFrameBatcher(
  flush: (id: string, text: string) => void,
  schedule: (run: () => void) => void = (run) =>
    typeof requestAnimationFrame === 'function'
      ? void requestAnimationFrame(run)
      : void setTimeout(run, 16),
) {
  const pending = new Map<string, string>();
  let queued = false;
  const drain = () => {
    queued = false;
    for (const [id, text] of [...pending]) {
      pending.delete(id);
      flush(id, text);
    }
  };
  return {
    push(id: string, text: string) {
      pending.set(id, (pending.get(id) ?? '') + text);
      if (!queued) {
        queued = true;
        schedule(drain);
      }
    },
    /** Applies buffered text now (used before a message ends). */
    flush: drain,
    has: (id: string) => pending.has(id),
    discard: (id: string) => void pending.delete(id),
  };
}
