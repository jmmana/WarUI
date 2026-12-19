import { type ChatStatus, normalizeMessageCached, type WarChatItem } from './chat-core.js';
import { WarElement } from '../../base/war-element.js';
import { chatStyles } from './chat-styles.js';
import { handleToolDecision } from './chat-tool-decision.js';
import { getWarChatHost, getWarChatInternals } from './war-chat-internals.js';
import { abortStreams } from './chat-message-updates.js';
import { getLogElement, followStream, handleScroll } from './chat-scroll.js';
import { updateAnnouncements, syncStillWorking } from './chat-announcements.js';
import { getComposer } from './chat-composer-access.js';
import { getChatStrings } from './chat-strings.js';
import { html, nothing } from 'lit';
import { handleKeydown } from './chat-keyboard.js';
import { renderWelcome } from './chat-welcome.js';
import { repeat } from 'lit/directives/repeat.js';
import { renderMessageRow } from './chat-log-render.js';
import { renderScrollButton, renderLiveRegions } from './chat-chrome-render.js';
import { renderChips } from './chat-suggestions.js';
import { defineWarElement } from '../../base/registration.js';
import { WarChatBaseView } from './war-chat-base-view.js';
import './war-chat-message.js';
import '../icon-button/war-icon-button.js';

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



export interface WarChatStarter {
  label: string;
  description?: string;
  icon?: string;
  /** The text actually sent or filled. */
  prompt: string;
}



export type WarChatAnnounce = 'complete' | 'sentences' | 'off';


export type WarChatTheme = 'auto' | 'light' | 'dark' | 'high-contrast';


export type WarChatAnnouncementKey =
  | 'thinking'
  | 'toolStart'
  | 'toolEnd'
  | 'sent'
  | 'stopped'
  | 'error'
  | 'stillWorking'
  | 'complete';

/**
 * Conversation shell: a named log of `<war-chat-message>` rows with streaming, scrolling, announcements and an empty state.
 * `messages` is the single source of truth; the imperative streaming API writes through it.
 * WarChat never calls a model and makes no network request.
 * @tag war-chat
 * @attr layout - `bubble | flat | mixed`.
 * @attr motion - `auto | full | reduced | none`, one switch for every effect.
 * @attr enter - Arrival preset for messages added after the first render.
 * @attr reveal - Token reveal for streamed text.
 * @attr waiting - Pending indicator: `dots | thinking`.
 * @attr markdown - `assistant | all | none`: which roles render markdown. Token reveal applies to plain text only.
 * @attr label - Accessible name of the log (default: localized "Conversation").
 * @attr locale - Locale of the built-in strings.
 * @attr theme - `auto | light | dark | high-contrast`.
 * @attr fullscreen - Applies safe-area insets and follows the visual viewport (mobile keyboard).
 * @attr loading - Hides the welcome while the history loads.
 * @attr auto-scroll - Follow new content while the reader is at the bottom (default on).
 * @attr bottom-threshold - Pixels from the bottom that still count as "at the bottom" (default 48).
 * @attr announce - `complete | sentences | off`: how streamed answers are announced.
 * @attr announce-max-length - Characters announced before "Response continues" (default 300).
 * @attr still-working-ms - Interval of the "Still working" announcement; 0 turns it off (default 15000).
 * @attr welcome-title - Title of the default welcome.
 * @attr welcome-description - Text of the default welcome.
 * @attr empty-layout - `center | top`.
 * @attr starter-behavior - `send | fill`.
 * @attr regenerate-mode - `branch | replace`.
 * @attr allow-mid-thread-regenerate - Regenerate older answers too.
 * @attr autofocus - Focus the composer on mount.
 * @slot empty - Replaces the default welcome.
 * @slot composer - A `war-chat-composer`; its `busy` follows generation and its stop button stops the stream.
 * @slot scroll-button - Replaces the scroll-to-bottom button.
 * @fires war-chat-stream-start - First delta of a message, detail `{ id }`.
 * @fires war-chat-stream-end - Message reached a final status, detail `{ id, status }`.
 * @fires war-chat-message-status-change - Detail `{ id, status, previous }`.
 * @fires war-chat-stop - Cancelable; `stop()` was called while generating.
 * @fires war-chat-scroll-state - Detail `{ atBottom, distance, newCount }`.
 * @fires war-chat-suggestion-select - Cancelable, detail `{ text, source: 'starter' }`.
 * @fires war-chat-send - A starter was chosen in `send` behavior; cancelable, detail `{ text, attachments }`.
 * @fires war-chat-retry - A failed message asked for a retry, detail `{ id }`.
 * @fires war-chat-copy - Cancelable; detail `{ id, format, text, html }`, the host may change `text`.
 * @fires war-chat-regenerate - Detail `{ id, userMessageId }`.
 * @fires war-chat-reasoning-toggle - Detail `{ id, index, open }`.
 * @fires war-chat-link-click - Cancelable, detail `{ href, text }`.
 * @fires war-chat-content-blocked - Detail `{ kind, url, reason }`.
 * @fires war-chat-code-copy - Detail `{ text, language }`.
 * @csspart log
 * @csspart welcome
 * @csspart starter
 * @csspart scroll-button
 * @cssprop --war-chat-gap
 * @cssprop --war-chat-padding
 */
export class WarChat extends WarChatBaseView {
  static override styles = [WarElement.styles, chatStyles];


  constructor() {
    super();
    this.addEventListener('war-chat-tool-approve', (e) =>
      handleToolDecision(getWarChatHost(this), e, true),
    );
    this.addEventListener('war-chat-tool-deny', (e) =>
      handleToolDecision(getWarChatHost(this), e, false),
    );
    this.addEventListener('war-chat-regenerate', (event) => {
      if (event.target !== this && this.regenerateMode === 'replace')
        getWarChatInternals(this).replaceId = (event as CustomEvent<{ id: string }>).detail.id;
    });
    this.addEventListener('war-chat-stop', (event) => {
      if (event.target !== this)
        queueMicrotask(() => {
          if (!event.defaultPrevented) abortStreams(getWarChatHost(this));
        });
    });
  }


  // ---- lifecycle ----

  override connectedCallback(): void {
    super.connectedCallback();
    const vv = this.ownerDocument.defaultView?.visualViewport;
    if (vv) {
      const sync = () => {
        if (this.fullscreen)
          this.style.setProperty(
            '--war-chat-viewport-height',
            `${vv.height}px`,
          );
      };
      vv.addEventListener('resize', sync);
      this.disposables.add(() => vv.removeEventListener('resize', sync));
    }
    this.disposables.add(() => {
      clearInterval(getWarChatInternals(this).stillTimer);
      getWarChatInternals(this).stillTimer = undefined;
      getWarChatInternals(this).observer?.disconnect();
    });
  }


  protected override willUpdate(): void {
    getWarChatInternals(this).entering.clear();
    for (const m of this.messages) {
      if (!getWarChatInternals(this).seen.has(m.id)) {
        getWarChatInternals(this).seen.add(m.id);
        if (!getWarChatInternals(this).initial) getWarChatInternals(this).entering.add(m.id);
      }
    }
    const active = this.shadowRoot?.activeElement;
    getWarChatInternals(this).hadMessageFocus = active?.localName === 'war-chat-message';
    getWarChatInternals(this).focusedMessage = getWarChatInternals(this).hadMessageFocus
      ? (active as HTMLElement)
      : null;
    if (this.theme && this.theme !== 'auto')
      this.setAttribute('data-war-theme', this.theme);
    else this.removeAttribute('data-war-theme');
  }


  protected override firstUpdated(): void {
    const log = getLogElement(getWarChatHost(this));
    if (log && typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => {
        if (getWarChatInternals(this).stuck && this.autoScroll && log)
          log.scrollTop = log.scrollHeight;
      });
      const content = log.querySelector('[part="content-wrap"]');
      getWarChatInternals(this).observer = observer;
      if (content) observer.observe(content);
    }
    getWarChatInternals(this).lastCount = this.messages.length;
    if (this.autofocus) this.focusComposer();
  }


  protected override updated(): void {
    updateAnnouncements(getWarChatHost(this));
    getWarChatInternals(this).initial = false;
    getWarChatInternals(this).initialRender = false;
    syncStillWorking(getWarChatHost(this));
    const composer = getComposer(getWarChatHost(this));
    if (composer) {
      composer.busy = this.generating;
      const c = composer as HTMLElement & {
        disabled?: boolean;
        readonly?: boolean;
      };
      c.disabled = this.disabled;
      c.readonly = this.readonly;
      composer.toggleAttribute('hidden', this.hideComposer || this.readonly);
    }
    followStream(getWarChatHost(this));
    const gone = getWarChatInternals(this).focusedMessage;
    if (
      gone &&
      !gone.isConnected &&
      (!this.shadowRoot?.activeElement ||
        this.shadowRoot.activeElement === getLogElement(getWarChatHost(this)))
    ) {
      // The focused message was removed: focus goes to the composer, else the log. Never <body>.
      if (!this.focusComposer()) getLogElement(getWarChatHost(this))?.focus();
    }
    getWarChatInternals(this).focusedMessage = null;
  }


  protected override render() {
    const element = getWarChatHost(this);
    const t = getChatStrings(element);
    const messages = element.messages
      .map(normalizeMessageCached)
      .filter((m): m is WarChatItem => !!m);
    const lastAssistant = [...messages]
      .reverse()
      .find((m) => m.role === 'assistant');
    const idle = !element.generating;
    const showButton =
      element.scrollButton && element.distance > element.bottomThreshold;
    return html`<slot name="header"
        >${element.heading ? html`<h2 part="heading">${element.heading}</h2>` : nothing}</slot
      >
      <div
        part="log"
        role="log"
        aria-label=${element.label || element.heading || t.log}
        aria-busy=${element.loading ? 'true' : 'false'}
        tabindex="0"
        @scroll=${() => handleScroll(element)}
        @keydown=${(event: KeyboardEvent) => handleKeydown(element, event)}
        data-empty=${messages.length === 0 ? '' : nothing}
        data-layout=${messages.length === 0 ? element.emptyLayout : nothing}
      >
        <div part="content-wrap">
          ${messages.length === 0 && !element.loading ? renderWelcome(element) : nothing}
          ${repeat(
            messages,
            (m) => m.id,
            (m, index) =>
              renderMessageRow(element, { messages, m, index, idle, lastAssistant }),
          )}
        </div>
      </div>
      ${
        showButton
          ? renderScrollButton(element, t)
          : nothing
      }
      ${renderChips(element)}
      <slot name="footer"></slot>
      <slot name="composer"></slot>
      ${element.disclaimer ? html`<p part="disclaimer">${element.disclaimer}</p>` : nothing}
      ${renderLiveRegions(element)}`;
  }
}



defineWarElement('chat', WarChat);



declare global {
  interface HTMLElementTagNameMap {
    'war-chat': WarChat;
  }
}
