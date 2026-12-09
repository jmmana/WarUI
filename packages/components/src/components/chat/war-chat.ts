import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  applyChunk,
  createFrameBatcher,
  isFinalStatus,
  normalizeMessage,
  readSource,
  toChunk,
  type ChatChunk,
  type ChatMessage,
  type ChatStatus,
} from './chat-core.js';
import { chatMessages, type WarChatMessages } from './chat-messages.js';
import { chatStyles } from './chat-styles.js';
import './war-chat-message.js';
import type {
  WarChatEnter,
  WarChatLayout,
  WarChatMarkdownMode,
  WarChatMarkdownOptions,
  WarChatReveal,
  WarChatWaiting,
} from './war-chat-message.js';
import type { WarChatMotion } from './war-chat-typing-indicator.js';

export interface WarChatStreamOptions {
  /** Aborting stops consumption and marks the message `stopped`, keeping the partial text. */
  signal?: AbortSignal;
  /** Stream into an existing message instead of creating one. */
  messageId?: string;
}

export interface WarChatStatusDetail {
  id: string;
  status: ChatStatus;
  previous: ChatStatus;
}

let counter = 0;

/**
 * Conversation shell: a named log of `<war-chat-message>` rows (CHAT-A01-F01..F04, CHAT-A02-*, CHAT-A03-*).
 * `messages` is the single source of truth; the imperative streaming API writes through it.
 * WarChat never calls a model and makes no network request.
 * @tag war-chat
 * @attr layout - `bubble | flat | mixed`.
 * @attr motion - `auto | full | reduced | none`, one switch for every effect.
 * @attr enter - Arrival preset for messages added after the first render.
 * @attr reveal - Token reveal for streamed text.
 * @attr waiting - Pending indicator: `dots | thinking`.
 * @attr markdown - `assistant | all | none`: which roles render markdown (default assistant). Token reveal applies to plain text only.
 * @fires war-chat-stream-start - First delta of a message, detail `{ id }`.
 * @fires war-chat-stream-end - Message reached a final status, detail `{ id, status }`.
 * @fires war-chat-message-status-change - Detail `{ id, status, previous }`.
 * @fires war-chat-stop - Cancelable; `stop()` was called while generating.
 * @fires war-chat-retry - A failed message asked for a retry, detail `{ id }`.
 * @csspart log
 * @cssprop --war-chat-gap
 * @cssprop --war-chat-padding
 */
export class WarChat extends WarElement {
  static override styles = [WarElement.styles, chatStyles];
  static override properties = {
    messages: { attribute: false },
    layout: { reflect: true },
    motion: { reflect: true },
    enter: { reflect: true },
    reveal: { reflect: true },
    waiting: { reflect: true },
    markdown: { reflect: true },
    markdownOptions: { attribute: false },
    labels: { attribute: false },
    locale: { type: String },
    heading: { type: String },
  };
  declare messages: ChatMessage[];
  declare layout: WarChatLayout;
  declare motion: WarChatMotion;
  declare enter: WarChatEnter;
  declare reveal: WarChatReveal;
  declare waiting: WarChatWaiting;
  declare markdown: WarChatMarkdownMode;
  declare markdownOptions: WarChatMarkdownOptions;
  declare labels: Partial<WarChatMessages>;
  declare locale: string;
  declare heading: string;

  #seen = new Set<string>();
  #initial = true;
  #entering = new Set<string>();
  #controllers = new Map<string, AbortController>();
  #started = new Set<string>();
  #batcher = createFrameBatcher((id, text) =>
    this.#apply(id, { type: 'text-delta', text }),
  );

  constructor() {
    super();
    this.messages = [];
    this.layout = 'mixed';
    this.motion = 'auto';
    this.enter = 'fade';
    this.reveal = 'fade';
    this.waiting = 'dots';
    this.markdown = 'assistant';
    this.markdownOptions = {};
    this.labels = {};
    this.locale = '';
    this.heading = '';
  }

  /** True while at least one message is pending or streaming. */
  get generating(): boolean {
    return this.messages.some((m) => !isFinalStatus(m.status));
  }

  #find(id: string): ChatMessage | undefined {
    return this.messages.find((m) => m.id === id);
  }

  #replace(id: string, next: ChatMessage) {
    const previous = this.#find(id);
    this.messages = this.messages.map((m) => (m.id === id ? next : m));
    if (previous && previous.status !== next.status) {
      this.emit<WarChatStatusDetail>('chat-message-status-change', {
        id,
        status: next.status,
        previous: previous.status,
      });
      if (next.status === 'streaming' && !this.#started.has(id)) {
        this.#started.add(id);
        this.emit('chat-stream-start', { id });
      }
      if (isFinalStatus(next.status)) {
        this.#started.delete(id);
        this.emit('chat-stream-end', { id, status: next.status });
      }
    }
  }

  #apply(id: string, chunk: ChatChunk) {
    const message = this.#find(id);
    if (!message || isFinalStatus(message.status)) {
      devWarn(
        'war-chat',
        `Ignored chunk for ${message ? 'finished' : 'unknown'} message "${id}".`,
      );
      return;
    }
    this.#replace(id, applyChunk(message, chunk));
  }

  /** Creates a pending assistant message and returns its id (CHAT-A03-F01). */
  beginMessage(init: Partial<ChatMessage> = {}): string {
    const id = init.id ?? `chat-${Date.now().toString(36)}-${++counter}`;
    const message = normalizeMessage({
      role: 'assistant',
      createdAt: Date.now(),
      ...init,
      id,
      parts: init.parts ?? [],
      status: 'pending',
    })!;
    this.messages = [...this.messages, message];
    return id;
  }

  /** Adds text to a message; consecutive calls inside one frame render once (CHAT-A03-F04). */
  appendDelta(id: string, text: string): void {
    const message = this.#find(id);
    if (!message || isFinalStatus(message.status)) {
      devWarn(
        'war-chat',
        `appendDelta ignored: message "${id}" is ${message ? 'finished' : 'unknown'}.`,
      );
      return;
    }
    if (!text) return;
    if (message.status === 'pending')
      this.#replace(id, { ...message, status: 'streaming' });
    this.#batcher.push(id, text);
  }

  /** Applies any typed chunk (CHAT-A03-F03). Text deltas are batched like `appendDelta`. */
  appendChunk(id: string, chunk: ChatChunk): void {
    if (chunk.type === 'text-delta') return this.appendDelta(id, chunk.text);
    this.#batcher.flush();
    this.#apply(id, chunk);
  }

  /** Renders buffered text immediately. */
  flush(): void {
    this.#batcher.flush();
  }

  /** Ends a message as `complete` (default), `stopped` or `error`. */
  endMessage(
    id: string,
    options: { status?: 'complete' | 'stopped' | 'error'; error?: string } = {},
  ): void {
    this.#batcher.flush();
    const message = this.#find(id);
    if (!message || isFinalStatus(message.status)) {
      devWarn('war-chat', `endMessage ignored for "${id}".`);
      return;
    }
    const status = options.status ?? 'complete';
    this.#replace(id, {
      ...message,
      status,
      parts: message.parts.map((p) =>
        p.type === 'reasoning' ? { ...p, done: true } : p,
      ),
      ...(status === 'error' ? { error: options.error ?? message.error } : {}),
    });
    this.#controllers.delete(id);
  }

  /**
   * Consumes an AsyncIterable or ReadableStream of strings, chunks or UTF-8 bytes (CHAT-A03-F02).
   * Resolves with the final message; rejects with the source error after marking the message `error`.
   */
  async streamFrom(
    source: AsyncIterable<unknown> | ReadableStream<unknown>,
    options: WarChatStreamOptions = {},
  ): Promise<ChatMessage> {
    const id = options.messageId ?? this.beginMessage();
    const controller = new AbortController();
    this.#controllers.set(id, controller);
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
      if (signal.aborted) this.endMessage(id, { status: 'stopped' });
      else this.endMessage(id);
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
      this.#controllers.delete(id);
    }
    return this.#find(id)!;
  }

  /** Stops generation: aborts stream sources and keeps the partial text (CHAT-A03-F05). */
  stop(): void {
    if (!this.generating) return;
    if (!this.emit('chat-stop', {}, { cancelable: true })) return;
    for (const controller of this.#controllers.values()) controller.abort();
    this.#batcher.flush();
    for (const m of this.messages)
      if (!isFinalStatus(m.status))
        this.endMessage(m.id, { status: 'stopped' });
  }

  protected override willUpdate(): void {
    this.#entering.clear();
    for (const m of this.messages) {
      if (!this.#seen.has(m.id)) {
        this.#seen.add(m.id);
        if (!this.#initial) this.#entering.add(m.id);
      }
    }
    this.#initial = false;
  }

  protected override render() {
    const t = chatMessages(
      this.locale || this.ownerDocument.documentElement.lang || 'en',
      this.labels,
    );
    const messages = this.messages
      .map(normalizeMessage)
      .filter((m): m is ChatMessage => !!m);
    return html`<div
      part="log"
      role="log"
      aria-label=${this.heading || t.log}
      tabindex="0"
    >
      ${
        messages.length === 0
          ? html`<slot name="empty"><div part="empty">${t.empty}</div></slot>`
          : nothing
      }
      ${repeat(
        messages,
        (m) => m.id,
        (m) =>
          html`<war-chat-message
            .message=${m}
            .layout=${this.layout}
            .motion=${this.motion}
            .enter=${this.enter}
            .reveal=${this.reveal}
            .waiting=${this.waiting}
            .markdown=${this.markdown}
            .markdownOptions=${this.markdownOptions}
            .labels=${this.labels}
            .locale=${this.locale}
            ?entering=${this.#entering.has(m.id)}
          ></war-chat-message>`,
      )}
    </div>`;
  }
}

defineWarElement('chat', WarChat);

declare global {
  interface HTMLElementTagNameMap {
    'war-chat': WarChat;
  }
}
