'use client';

import { useCallback, useRef, useState, type RefObject } from 'react';

/** The streaming surface of `<war-chat>` that the hook needs. */
export interface WarChatStreamHost extends HTMLElement {
  streamFrom(
    source: AsyncIterable<unknown> | ReadableStream<unknown>,
    options?: { signal?: AbortSignal; messageId?: string },
  ): Promise<unknown>;
  stop(): void;
}

export interface UseWarChatStreamResult<THost extends WarChatStreamHost> {
  /** Pass to `<WarChat ref={chat.ref} />`. */
  readonly ref: RefObject<THost | null>;
  /** Streams a source into a new assistant message; resolves with the final message. */
  stream(
    source: AsyncIterable<unknown> | ReadableStream<unknown>,
    options?: { signal?: AbortSignal; messageId?: string },
  ): Promise<unknown>;
  /** Stops generation and keeps the partial text. */
  stop(): void;
  /** True while a `stream()` call started through this hook is running. */
  readonly generating: boolean;
}

/**
 * React binding for the WarChat streaming contract (CHAT-A13-F02). It never performs the
 * request: the host passes any async iterable or ReadableStream.
 */
export function useWarChatStream<
  THost extends WarChatStreamHost = WarChatStreamHost,
>(): UseWarChatStreamResult<THost> {
  const ref = useRef<THost | null>(null);
  const [running, setRunning] = useState(0);
  const stream = useCallback<UseWarChatStreamResult<THost>['stream']>(
    async (source, options) => {
      const host = ref.current;
      if (!host) throw new Error('useWarChatStream: attach `ref` to <WarChat>');
      setRunning((n) => n + 1);
      try {
        return await host.streamFrom(source, options);
      } finally {
        setRunning((n) => Math.max(0, n - 1));
      }
    },
    [],
  );
  const stop = useCallback(() => ref.current?.stop(), []);
  return { ref, stream, stop, generating: running > 0 };
}
