import {
  isFinalStatus,
  type WarChatItem,
  normalizeMessage,
  type WarChatChunkItem,
  readSource,
  toChunk,
} from './chat-core.js';
import { getWarChatInternals, getWarChatHost } from './war-chat-internals.js';
import {
  getMessageById,
  setMessage,
  getFrameBatcher,
  applyChunkToMessage,
  abortStreams,
  commitMessages,
} from './chat-message-updates.js';
import { devWarn } from '../../base/dev-warn.js';
import { deepFreeze } from './chat-freeze.js';
import type { WarChatStreamOptions } from './war-chat.js';
import { WarChatBaseMessageOptions } from './war-chat-base-message-options.js';

let counter = 0;

/** Imperative message and streaming API of the chat element. */
export abstract class WarChatBaseMessages extends WarChatBaseMessageOptions {
  /** True while at least one message is pending or streaming. */
  get generating(): boolean {
    return this.messages.some((m) => !isFinalStatus(m.status));
  }

  /** Creates a pending assistant message and returns its id (CHAT-A03-F01). */
  beginMessage(init: Partial<WarChatItem> = {}): string {
    const id = init.id ?? `chat-${Date.now().toString(36)}-${++counter}`;
    const message = normalizeMessage({
      role: 'assistant',
      createdAt: Date.now(),
      ...init,
      id,
      parts: init.parts ?? [],
      status: 'pending',
    })!;
    const replaced = getWarChatInternals(this).replaceId;
    getWarChatInternals(this).replaceId = '';
    this.messages = [
      ...(replaced
        ? this.messages.filter((m) => m.id !== replaced)
        : this.messages),
      message,
    ];
    return id;
  }

  /** Adds text to a message; consecutive calls inside one frame render once (CHAT-A03-F04). */
  appendDelta(id: string, text: string): void {
    const message = getMessageById(getWarChatHost(this), id);
    if (!message || isFinalStatus(message.status)) {
      devWarn(
        'war-chat',
        `appendDelta ignored: message "${id}" is ${message ? 'finished' : 'unknown'}.`,
      );
      return;
    }
    if (!text) return;
    if (message.status === 'pending')
      setMessage(getWarChatHost(this), id, { ...message, status: 'streaming' });
    getFrameBatcher(getWarChatHost(this)).push(id, text);
  }

  /** Applies any typed chunk (CHAT-A03-F03). Text deltas are batched like `appendDelta`. */
  appendChunk(id: string, chunk: WarChatChunkItem): void {
    if (chunk.type === 'text-delta') return this.appendDelta(id, chunk.text);
    getFrameBatcher(getWarChatHost(this)).flush();
    applyChunkToMessage(getWarChatHost(this), id, chunk);
  }

  /** Renders buffered text immediately. */
  flush(): void {
    getFrameBatcher(getWarChatHost(this)).flush();
  }

  /** Ends a message as `complete` (default), `stopped` or `error`. */
  endMessage(
    id: string,
    options: { status?: 'complete' | 'stopped' | 'error'; error?: string } = {},
  ): void {
    getFrameBatcher(getWarChatHost(this)).flush();
    const message = getMessageById(getWarChatHost(this), id);
    if (!message || isFinalStatus(message.status)) {
      devWarn('war-chat', `endMessage ignored for "${id}".`);
      return;
    }
    const status = options.status ?? 'complete';
    setMessage(getWarChatHost(this), id, {
      ...message,
      status,
      parts: message.parts.map((p) =>
        p.type === 'reasoning' ? { ...p, done: true } : p,
      ),
      ...(status === 'error' ? { error: options.error ?? message.error } : {}),
    });
    getWarChatInternals(this).controllers.delete(id);
  }

  /**
   * Consumes an AsyncIterable or ReadableStream of strings, chunks or UTF-8 bytes (CHAT-A03-F02).
   * Resolves with the final message; rejects with the source error after marking the message `error`.
   */
  async streamFrom(
    source: AsyncIterable<unknown> | ReadableStream<unknown>,
    options: WarChatStreamOptions = {},
  ): Promise<WarChatItem> {
    const id = options.messageId ?? this.beginMessage();
    const controller = new AbortController();
    getWarChatInternals(this).controllers.set(id, controller);
    const outer = options.signal;
    const forward = () => controller.abort();
    if (outer?.aborted) controller.abort();
    outer?.addEventListener('abort', forward);
    const signal = controller.signal;
    try {
      for await (const value of readSource(source, signal)) {
        if (signal.aborted) break;
        const chunk = toChunk(value);
        if (chunk) this.appendChunk(id, chunk);
      }
      const last = getMessageById(getWarChatHost(this), id);
      // An `error` or `finish` chunk already ended it (a rejected query is a normal turn).
      if (last && !isFinalStatus(last.status))
        this.endMessage(id, signal.aborted ? { status: 'stopped' } : {});
    } catch (error) {
      if (signal.aborted) this.endMessage(id, { status: 'stopped' });
      else {
        this.endMessage(id, {
          status: 'error',
          error: error instanceof Error ? error.message : String(error),
        });
        throw error;
      }
    } finally {
      outer?.removeEventListener('abort', forward);
      getWarChatInternals(this).controllers.delete(id);
    }
    return getMessageById(getWarChatHost(this), id)!;
  }

  /** Stops generation: aborts stream sources and keeps the partial text (CHAT-A03-F05). */
  stop(): void {
    if (!this.generating) return;
    if (!this.emit('chat-stop', {}, { cancelable: true })) return;
    abortStreams(getWarChatHost(this));
    for (const m of this.messages)
      if (!isFinalStatus(m.status))
        this.endMessage(m.id, { status: 'stopped' });
  }

  /** Deep-frozen snapshot of the current messages. */
  getMessages(): readonly WarChatItem[] {
    return deepFreeze(this.messages.map((m) => structuredClone(m)));
  }

  /** Appends a message. In `controlled` mode it only fires `war-chat-messages-change`. */
  addMessage(
    message: Partial<WarChatItem> & { role: WarChatItem['role'] },
  ): string {
    const id = message.id ?? `chat-${Date.now().toString(36)}-${++counter}`;
    const item = normalizeMessage({
      createdAt: Date.now(),
      status: 'complete',
      parts: [],
      ...message,
      id,
    });
    if (!item) return id;
    commitMessages(getWarChatHost(this), [...this.messages, item], {
      type: 'add',
      id,
    });
    return id;
  }

  updateMessage(id: string, patch: Partial<WarChatItem>): void {
    const current = getMessageById(getWarChatHost(this), id);
    if (!current) return;
    const next = normalizeMessage({ ...current, ...patch, id });
    if (!next) return;
    commitMessages(
      getWarChatHost(this),
      this.messages.map((m) => (m.id === id ? next : m)),
      { type: 'update', id },
    );
  }

  removeMessage(id: string): void {
    if (!getMessageById(getWarChatHost(this), id)) return;
    commitMessages(
      getWarChatHost(this),
      this.messages.filter((m) => m.id !== id),
      { type: 'remove', id },
    );
  }

  clearMessages(): void {
    commitMessages(getWarChatHost(this), [], { type: 'clear' });
  }

  /** Reopens a finished message so `appendDelta` continues it (CHAT-A03-F07). */
  continueMessage(id: string): boolean {
    const m = getMessageById(getWarChatHost(this), id);
    if (
      !m ||
      m.role !== 'assistant' ||
      m.status === 'streaming' ||
      m.status === 'pending'
    )
      return false;
    setMessage(getWarChatHost(this), id, {
      ...m,
      status: 'streaming',
      finishReason: undefined,
      error: undefined,
    });
    return true;
  }
}
