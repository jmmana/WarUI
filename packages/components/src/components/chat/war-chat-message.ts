import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  buildSources,
  detectDirection,
  formatJson,
  messageText,
  type WarChatItem,
  type ChatPart,
} from './chat-core.js';
import { chatIcons } from './chat-icons.js';
import {
  chatMessages,
  formatChat,
  type WarChatMessages,
} from './chat-messages.js';
import {
  blocksToHtml,
  blocksToText,
  parseMarkdown,
  safeLink,
} from './markdown-core.js';
import '../icon-button/war-icon-button.js';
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
export type WarChatAction = 'copy' | 'regenerate';
export type WarChatCopyFormat = 'markdown' | 'text' | 'both';
export type WarChatReasoningDefault = 'auto' | 'open' | 'closed';
export type WarChatSourcesLayout = 'collapsed' | 'list' | 'cards';
export interface WarChatToolLabel {
  label: string;
  icon?: string;
}
export interface WarChatCopyDetail {
  id: string;
  format: WarChatCopyFormat;
  /** Hosts may replace `text` (and `html`) before the clipboard is written. */
  text: string;
  html?: string;
}
export interface WarChatCopyOptions {
  reasoning?: boolean;
  tools?: boolean;
  sources?: boolean;
}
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
    strings: { attribute: false },
    locale: { type: String },
    actions: { attribute: false },
    actionsVisibility: { attribute: 'actions-visibility', reflect: true },
    copyFormat: { attribute: 'copy-format' },
    copyOptions: { attribute: false },
    canRegenerate: { type: Boolean, attribute: 'can-regenerate' },
    previousUserId: { attribute: false },
    reasoningDefault: { attribute: 'reasoning-default' },
    toolLabels: { attribute: false },
    sourcesLayout: { attribute: 'sources-layout' },
    sourceFavicon: { attribute: false },
    citationStyle: { attribute: 'citation-style' },
    messageLabel: { attribute: false },
    messageDir: { attribute: 'message-dir' },
    roleKind: { attribute: 'role-kind', reflect: true },
  };
  declare message: WarChatItem | undefined;
  declare layout: WarChatLayout;
  declare motion: WarChatMotion;
  declare reveal: WarChatReveal;
  declare enter: WarChatEnter;
  declare waiting: WarChatWaiting;
  declare markdown: WarChatMarkdownMode;
  declare markdownOptions: WarChatMarkdownOptions;
  declare entering: boolean;
  declare strings: Partial<WarChatMessages>;
  /** Built-in actions per role; `undefined` uses copy and regenerate (assistant) or copy (user). */
  declare actions: WarChatAction[] | undefined;
  declare actionsVisibility: 'hover' | 'always';
  declare copyFormat: WarChatCopyFormat;
  declare copyOptions: WarChatCopyOptions;
  declare canRegenerate: boolean;
  declare previousUserId: string | undefined;
  declare reasoningDefault: WarChatReasoningDefault;
  declare toolLabels: Record<string, WarChatToolLabel>;
  declare sourcesLayout: WarChatSourcesLayout;
  declare sourceFavicon: ((url: string) => string | undefined) | undefined;
  declare citationStyle: 'number' | 'domain';
  declare messageLabel:
    ((m: WarChatItem, t: WarChatMessages) => string) | undefined;
  declare messageDir: 'auto' | 'inherit';
  declare locale: string;
  declare roleKind: string;

  #chunks = new Map<number, Chunk[]>();
  #nextKey = 0;
  #timer: ReturnType<typeof setInterval> | undefined;
  #mountedAt = Date.now();
  #budget = 0;
  #frame = 0;

  #state = {
    elapsed: 0,
    copied: false,
    manual: {},
    expanded: new Set<string>(),
  };
  protected get elapsed(): number {
    return this.#state.elapsed;
  }
  protected set elapsed(value: number) {
    if (this.#state.elapsed === value) return;
    this.#state.elapsed = value;
    this.requestUpdate();
  }
  protected get copied(): boolean {
    return this.#state.copied;
  }
  protected set copied(value: boolean) {
    if (this.#state.copied === value) return;
    this.#state.copied = value;
    this.requestUpdate();
  }
  protected get manual(): Record<number, boolean> {
    return this.#state.manual;
  }
  protected set manual(value: Record<number, boolean>) {
    if (this.#state.manual === value) return;
    this.#state.manual = value;
    this.requestUpdate();
  }
  protected get expanded(): Set<string> {
    return this.#state.expanded;
  }
  protected set expanded(value: Set<string>) {
    if (this.#state.expanded === value) return;
    this.#state.expanded = value;
    this.requestUpdate();
  }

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
    this.strings = {};
    this.actions = undefined;
    this.actionsVisibility = 'hover';
    this.copyFormat = 'markdown';
    this.copyOptions = {};
    this.canRegenerate = false;
    this.previousUserId = undefined;
    this.reasoningDefault = 'auto';
    this.toolLabels = {};
    this.sourcesLayout = 'collapsed';
    this.sourceFavicon = undefined;
    this.citationStyle = 'number';
    this.messageLabel = undefined;
    this.messageDir = 'auto';
    this.locale = '';
    this.roleKind = '';
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.#copyTimer);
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
      this.strings,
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

  #renderParts(m: WarChatItem): TemplateResult[] {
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
              .strings=${this.strings}
              .locale=${this.locale}
              .sources=${this.#sources.sources}
              .citationMap=${this.#sources.map}
              .citationStyle=${this.citationStyle}
            ></war-chat-markdown>`;
          const shown = Math.min(part.text.length, remaining);
          remaining -= shown;
          return html`<div part="content">
            ${this.#renderText(part, index, typewriter ? shown : undefined)}
          </div>`;
        }
        case 'reasoning':
          return this.#reasoning(m, part, index);
        case 'tool':
          return this.#tool(part, index);
        case 'source':
          return nothing as unknown as TemplateResult;
        case 'file':
          return html`<span part="part-chip">${part.name}</span>`;
        case 'custom':
          return html`<slot name=${`part-${part.kind}`}></slot>`;
      }
    });
  }

  #sources: ReturnType<typeof buildSources> = { sources: [], map: {} };
  #dir: 'ltr' | 'rtl' | null = null;
  #copyTimer: ReturnType<typeof setTimeout> | undefined;

  #reasoning(
    m: WarChatItem,
    part: Extract<ChatPart, { type: 'reasoning' }>,
    index: number,
  ) {
    const t = this.#strings();
    const auto =
      this.reasoningDefault === 'auto'
        ? !part.done
        : this.reasoningDefault === 'open';
    const open = this.manual[index] ?? auto;
    const toggle = (event: Event) => {
      event.preventDefault();
      const next = !open;
      this.manual = { ...this.manual, [index]: next };
      this.emit('chat-reasoning-toggle', { id: m.id, index, open: next });
    };
    return html`<details part="reasoning" ?open=${open}>
      <summary @click=${toggle}>${t.reasoning}</summary>
      ${
        open
          ? html`<war-chat-markdown
              part="reasoning-body"
              .source=${part.text}
              .streaming=${!part.done}
              .strings=${this.strings}
              .locale=${this.locale}
            ></war-chat-markdown>`
          : nothing
      }
    </details>`;
  }

  #tool(part: Extract<ChatPart, { type: 'tool' }>, index: number) {
    const t = this.#strings();
    const label = this.toolLabels[part.name]?.label ?? part.name;
    const state = {
      pending: [t.toolPending, '○'],
      running: [t.toolRunning, '▶'],
      done: [t.toolDone, '✓'],
      error: [t.toolError, '✕'],
    }[part.state];
    const block = (kind: 'input' | 'output', value: unknown) => {
      if (value === undefined) return nothing;
      const key = `${index}:${kind}`;
      const full = this.expanded.has(key);
      const { text, truncated } = formatJson(value, full ? Infinity : 20_000);
      return html`<details part="tool-${kind}">
        <summary>${kind === 'input' ? t.toolInput : t.toolOutput}</summary>
        <pre>${text}</pre>
        ${
          truncated
            ? html`<button
                type="button"
                part="show-all"
                @click=${() => (this.expanded = new Set([...this.expanded, key]))}
              >
                ${t.showAll}
              </button>`
            : nothing
        }
      </details>`;
    };
    return html`<div part="tool" data-state=${part.state}>
      <div part="tool-header">
        <span aria-hidden="true">${state[1]}</span>
        <strong>${label}</strong>
        <span part="tool-state">${state[0]}</span>
      </div>
      ${block('input', part.input)} ${block('output', part.output)}
    </div>`;
  }

  #sourcesBlock() {
    const { sources } = this.#sources;
    if (sources.length === 0) return nothing;
    const t = this.#strings();
    const loc = this.locale || 'en';
    const items = sources.map((s) => {
      const href = safeLink(s.url, {
        allowedProtocols: this.markdownOptions.allowedProtocols,
        linkBase: this.markdownOptions.linkBase || undefined,
      });
      const host = (() => {
        try {
          return new URL(s.url).hostname.replace(/^www\./, '');
        } catch {
          return s.url;
        }
      })();
      const icon = this.sourceFavicon?.(s.url);
      const mark = icon
        ? html`<img
            part="favicon"
            src=${icon}
            alt=""
            width="16"
            height="16"
            referrerpolicy="no-referrer"
          />`
        : html`<span part="favicon" aria-hidden="true"
            >${host.charAt(0).toUpperCase()}</span
          >`;
      const body = html`${mark}<span>${s.number}. ${s.title}</span>`;
      return html`<li part="source">
        ${
          href
            ? html`<a
                href=${href}
                target=${this.markdownOptions.linkTarget ?? '_blank'}
                rel="noopener noreferrer nofollow"
                >${body}</a
              >`
            : html`<span>${body}</span>`
        }
      </li>`;
    });
    const title = formatChat(t.sourcesCount, { count: sources.length }, loc);
    if (this.sourcesLayout === 'collapsed')
      return html`<details part="sources">
        <summary>${title}</summary>
        <ol>
          ${items}
        </ol>
      </details>`;
    return html`<section
      part="sources"
      data-layout=${this.sourcesLayout}
      aria-label=${t.sources}
    >
      <h4 part="sources-title">${title}</h4>
      <ol>
        ${items}
      </ol>
    </section>`;
  }

  #copyText(m: WarChatItem): { text: string; html: string } {
    const o = this.copyOptions;
    const sections: string[] = [];
    for (const part of m.parts) {
      if (part.type === 'text') sections.push(part.text);
      else if (part.type === 'reasoning' && o.reasoning)
        sections.push(part.text);
      else if (part.type === 'tool' && o.tools)
        sections.push(
          `${part.name}: ${formatJson(part.output ?? part.input ?? '').text}`,
        );
      else if (part.type === 'source' && o.sources)
        sections.push(`${part.title ?? ''} ${part.url}`.trim());
    }
    const source = sections.join('\n\n');
    const blocks = parseMarkdown(source);
    return this.copyFormat === 'text'
      ? { text: blocksToText(blocks), html: '' }
      : {
          text: source,
          html: this.copyFormat === 'both' ? blocksToHtml(blocks) : '',
        };
  }

  async #copy(m: WarChatItem) {
    const { text, html: markup } = this.#copyText(m);
    const detail: WarChatCopyDetail = {
      id: m.id,
      format: this.copyFormat,
      text,
      html: markup || undefined,
    };
    if (!this.emit('chat-copy', detail, { cancelable: true })) return;
    try {
      const nav = this.ownerDocument.defaultView?.navigator;
      if (
        this.copyFormat === 'both' &&
        detail.html &&
        typeof ClipboardItem !== 'undefined' &&
        nav?.clipboard?.write
      )
        await nav.clipboard.write([
          new ClipboardItem({
            'text/plain': new Blob([detail.text], { type: 'text/plain' }),
            'text/html': new Blob([detail.html], { type: 'text/html' }),
          }),
        ]);
      else await nav?.clipboard?.writeText(detail.text);
      this.copied = true;
      clearTimeout(this.#copyTimer);
      this.#copyTimer = setTimeout(() => (this.copied = false), 1500);
    } catch {
      this.copied = false;
    }
  }

  #actionBar(m: WarChatItem) {
    if (m.status === 'pending' || m.status === 'streaming') return nothing;
    const t = this.#strings();
    const allowed =
      this.actions ??
      (m.role === 'assistant' ? ['copy', 'regenerate'] : ['copy']);
    const list = allowed.filter(
      (a) =>
        a === 'copy' ||
        (a === 'regenerate' && m.role === 'assistant' && this.canRegenerate),
    );
    if (list.length === 0) return nothing;
    return html`<div part="actions" role="toolbar" aria-label=${t.actions}>
      ${list.map((a) =>
        a === 'copy'
          ? html`<war-icon-button
              part="action-copy"
              .icon=${this.copied ? chatIcons.check : chatIcons.copy}
              .label=${this.copied ? t.copied : t.copy}
              @click=${() => void this.#copy(m)}
            ></war-icon-button>`
          : html`<war-icon-button
              part="action-regenerate"
              .icon=${chatIcons.regenerate}
              .label=${t.regenerate}
              @click=${() => this.emit('chat-regenerate', { id: m.id, userMessageId: this.previousUserId })}
            ></war-icon-button>`,
      )}
    </div>`;
  }

  #useMarkdown(m: WarChatItem): boolean {
    return (
      this.markdown === 'all' ||
      (this.markdown === 'assistant' && m.role === 'assistant')
    );
  }

  #tap = (event: PointerEvent) => {
    if (event.pointerType === 'touch') this.toggleAttribute('data-tapped');
  };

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
    const name = this.messageLabel
      ? this.messageLabel(m, t)
      : when
        ? formatChat(t.messageLabel, { author: who, time: when })
        : who;
    this.#sources = buildSources(m);
    if (this.messageDir === 'auto' && !this.#dir)
      this.#dir = detectDirection(messageText(m));
    const dir = this.messageDir === 'auto' ? this.#dir : null;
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
      dir=${dir ?? nothing}
      @pointerup=${this.#tap}
      aria-live=${m.status === 'streaming' ? 'off' : nothing}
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
      ${this.#sourcesBlock()} ${this.#actionBar(m)}
    </article>`;
  }
}

defineWarElement('chat-message', WarChatMessage);

declare global {
  interface HTMLElementTagNameMap {
    'war-chat-message': WarChatMessage;
  }
}
