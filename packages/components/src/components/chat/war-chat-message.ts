import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { messageText, type ChatMessage, type ChatPart } from './chat-core.js';
import { chatMessages, type WarChatMessages } from './chat-messages.js';
import { messageStyles } from './chat-styles.js';
import {
  resolveChatMotion,
  type WarChatMotion,
} from './war-chat-typing-indicator.js';
import './war-chat-markdown.js';
import './war-chat-typing-indicator.js';
import type { WarChatMarkdown } from './war-chat-markdown.js';

export type WarChatLayout = 'bubble' | 'flat' | 'mixed';
export type WarChatEnter = 'fade' | 'slide' | 'scale' | 'none';
export type WarChatReveal = 'none' | 'fade' | 'blur' | 'typewriter';
export type WarChatWaiting = 'dots' | 'thinking';
export type WarChatMarkdownMode = 'assistant' | 'all' | 'none';
export type WarChatMarkdownOptions = Partial<
  Pick<
    WarChatMarkdown,
    | 'linkBase'
    | 'linkTarget'
    | 'allowedProtocols'
    | 'allowedImageOrigins'
    | 'allowDataImages'
    | 'urlTransform'
    | 'renderMarkdown'
    | 'incompleteLinkMode'
    | 'headingOffset'
  >
>;

interface Chunk {
  key: number;
  text: string;
  animate: boolean;
}

/**
 * One message of a conversation (CHAT-A01-F02/F03/F04, CHAT-A02-F01/F03/F05/F06, CHAT-A03-F06).
 * @tag war-chat-message
 * @attr layout - `bubble | flat | mixed` (mixed: user bubble, flat answer).
 * @attr motion - `auto | full | reduced | none`.
 * @attr reveal - Token reveal for streamed text: `none | fade | blur | typewriter`.
 * @attr enter - Arrival preset: `fade | slide | scale | none`.
 * @attr waiting - Indicator while pending: `dots | thinking`.
 * @attr entering - Set by the list for messages added after the first render.
 * @fires war-chat-retry - The retry button of an error message was activated, detail `{ id }`.
 * @csspart message
 * @csspart content
 * @csspart reasoning
 * @csspart error
 * @csspart retry
 */
export class WarChatMessage extends WarElement {
  static override styles = [WarElement.styles, messageStyles];
  static override properties = {
    message: { attribute: false },
    layout: { reflect: true },
    motion: { reflect: true },
    reveal: { reflect: true },
    enter: { reflect: true },
    waiting: { reflect: true },
    markdown: { reflect: true },
    markdownOptions: { attribute: false },
    entering: { type: Boolean, reflect: true },
    labels: { attribute: false },
    locale: { type: String },
    roleKind: { attribute: 'role-kind', reflect: true },
    elapsed: { state: true },
  };
  declare message: ChatMessage | undefined;
  declare layout: WarChatLayout;
  declare motion: WarChatMotion;
  declare reveal: WarChatReveal;
  declare enter: WarChatEnter;
  declare waiting: WarChatWaiting;
  declare markdown: WarChatMarkdownMode;
  declare markdownOptions: WarChatMarkdownOptions;
  declare entering: boolean;
  declare labels: Partial<WarChatMessages>;
  declare locale: string;
  declare roleKind: string;
  declare elapsed: number;

  #chunks = new Map<number, Chunk[]>();
  #nextKey = 0;
  #timer: ReturnType<typeof setInterval> | undefined;
  #mountedAt = Date.now();
  #budget = 0;
  #frame = 0;

  constructor() {
    super();
    this.layout = 'mixed';
    this.motion = 'auto';
    this.reveal = 'fade';
    this.enter = 'fade';
    this.waiting = 'dots';
    this.markdown = 'assistant';
    this.markdownOptions = {};
    this.entering = false;
    this.labels = {};
    this.locale = '';
    this.roleKind = '';
    this.elapsed = 0;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#stopTimer();
    if (this.#frame) cancelAnimationFrame(this.#frame);
    this.#frame = 0;
  }

  #stopTimer() {
    if (this.#timer) clearInterval(this.#timer);
    this.#timer = undefined;
  }

  #strings(): WarChatMessages {
    return chatMessages(
      this.locale || this.ownerDocument.documentElement.lang || 'en',
      this.labels,
    );
  }

  protected override willUpdate(): void {
    const m = this.message;
    this.roleKind = m?.role ?? '';
    this.setAttribute('data-motion', resolveChatMotion(this.motion));
    const thinking = m?.status === 'pending' && this.waiting === 'thinking';
    if (thinking && !this.#timer) {
      const tick = () => {
        const started = this.message?.createdAt ?? this.#mountedAt;
        this.elapsed = Math.max(0, Math.floor((Date.now() - started) / 1000));
      };
      tick();
      this.#timer = setInterval(tick, 1000);
    } else if (!thinking) this.#stopTimer();
  }

  #chunksFor(index: number, text: string, streaming: boolean): Chunk[] {
    const chunks = this.#chunks.get(index) ?? [];
    const previous = chunks.map((c) => c.text).join('');
    if (text === previous) return chunks;
    const animate =
      streaming &&
      (this.reveal === 'fade' || this.reveal === 'blur') &&
      resolveChatMotion(this.motion) !== 'none';
    let next: Chunk[];
    if (previous && text.startsWith(previous))
      next = [
        ...chunks,
        { key: this.#nextKey++, text: text.slice(previous.length), animate },
      ];
    else next = [{ key: this.#nextKey++, text, animate: false }];
    if (next.length > 120)
      next = [
        {
          key: this.#nextKey++,
          text: next
            .slice(0, 100)
            .map((c) => c.text)
            .join(''),
          animate: false,
        },
        ...next.slice(100),
      ];
    this.#chunks.set(index, next);
    return next;
  }

  /** Typewriter: how many characters of the message text are visible. */
  #typewriter(total: number): number {
    const step = () => {
      this.#frame = 0;
      const target = messageText(this.message!).length;
      if (this.#budget < target) {
        this.#budget += Math.max(1, Math.ceil((target - this.#budget) / 8));
        this.requestUpdate();
      }
    };
    if (this.#budget < total && !this.#frame)
      this.#frame = requestAnimationFrame(step);
    return this.#budget;
  }

  #renderText(
    part: Extract<ChatPart, { type: 'text' }>,
    index: number,
    shown?: number,
  ) {
    const streaming = this.message?.status === 'streaming';
    const text = shown === undefined ? part.text : part.text.slice(0, shown);
    const mode = this.reveal === 'blur' ? 'reveal-blur' : 'reveal-fade';
    return html`${repeat(
      this.#chunksFor(index, text, streaming),
      (c) => c.key,
      (c) =>
        c.animate
          ? html`<span class=${mode}>${c.text}</span>`
          : html`<span>${c.text}</span>`,
    )}`;
  }

  #renderParts(m: ChatMessage): TemplateResult[] {
    const typewriter =
      this.reveal === 'typewriter' &&
      m.status === 'streaming' &&
      resolveChatMotion(this.motion) !== 'none';
    let remaining = typewriter
      ? this.#typewriter(messageText(m).length)
      : Infinity;
    if (!typewriter) this.#budget = messageText(m).length;
    return m.parts.map((part, index) => {
      switch (part.type) {
        case 'text': {
          if (this.#useMarkdown(m))
            return html`<war-chat-markdown
              part="content"
              .source=${part.text}
              .streaming=${m.status === 'streaming'}
              .linkBase=${this.markdownOptions.linkBase ?? ''}
              .linkTarget=${this.markdownOptions.linkTarget ?? '_blank'}
              .allowedProtocols=${this.markdownOptions.allowedProtocols}
              .allowedImageOrigins=${this.markdownOptions.allowedImageOrigins ?? []}
              .allowDataImages=${this.markdownOptions.allowDataImages ?? false}
              .urlTransform=${this.markdownOptions.urlTransform}
              .renderMarkdown=${this.markdownOptions.renderMarkdown}
              .incompleteLinkMode=${this.markdownOptions.incompleteLinkMode ?? 'text'}
              .headingOffset=${this.markdownOptions.headingOffset ?? 2}
            ></war-chat-markdown>`;
          const shown = Math.min(part.text.length, remaining);
          remaining -= shown;
          return html`<div part="content">
            ${this.#renderText(part, index, typewriter ? shown : undefined)}
          </div>`;
        }
        case 'reasoning':
          return html`<div part="reasoning">${part.text}</div>`;
        case 'tool':
          return html`<span part="part-chip">${part.name}</span>`;
        case 'source':
          return html`<span part="part-chip">${part.title ?? part.url}</span>`;
        case 'file':
          return html`<span part="part-chip">${part.name}</span>`;
        case 'custom':
          return html`<slot name=${`part-${part.kind}`}></slot>`;
      }
    });
  }

  #useMarkdown(m: ChatMessage): boolean {
    return (
      this.markdown === 'all' ||
      (this.markdown === 'assistant' && m.role === 'assistant')
    );
  }

  #retry = () => {
    if (this.message) this.emit('chat-retry', { id: this.message.id });
  };

  protected override render() {
    const m = this.message;
    if (!m) return nothing;
    const t = this.#strings();
    const who =
      m.author?.name ??
      { user: t.you, assistant: t.assistant, system: t.system }[m.role];
    const when = m.createdAt
      ? new Date(m.createdAt).toLocaleTimeString(this.locale || undefined, {
          timeStyle: 'short',
        })
      : '';
    const name = when ? `${who}, ${when}` : who;
    const waiting =
      m.status === 'pending' && m.parts.length === 0
        ? this.waiting === 'thinking'
          ? html`<span part="thinking" role="status"
              ><span>${t.thinking}</span>${
                this.elapsed >= 1
                  ? html`<span aria-hidden="true"
                      >· ${t.seconds.replace('{n}', String(this.elapsed))}</span
                    >`
                  : nothing
              }</span
            >`
          : html`<war-chat-typing-indicator
              .motion=${this.motion}
              .locale=${this.locale}
              .label=${t.typing}
            ></war-chat-typing-indicator>`
        : nothing;
    return html`<article
      part="message"
      aria-label=${name}
      aria-busy=${m.status === 'pending' || m.status === 'streaming' ? 'true' : 'false'}
    >
      ${this.#renderParts(m)} ${waiting}
      ${
        m.status === 'error'
          ? html`<div part="error" role="alert">
              <span>${m.error ?? t.errorFallback}</span>
              <button part="retry" type="button" @click=${this.#retry}>
                ${t.retry}
              </button>
            </div>`
          : nothing
      }
      ${m.status === 'stopped' ? html`<div part="stopped">${t.stopped}</div>` : nothing}
    </article>`;
  }
}

defineWarElement('chat-message', WarChatMessage);

declare global {
  interface HTMLElementTagNameMap {
    'war-chat-message': WarChatMessage;
  }
}
