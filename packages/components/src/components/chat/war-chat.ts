import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  applyChunk,
  createFrameBatcher,
  isFinalStatus,
  lastSentenceEnd,
  messageText,
  normalizeMessage,
  normalizeMessageCached,
  readSource,
  simplifyForSpeech,
  toChunk,
  type WarChatChunkItem,
  type WarChatItem,
  type ChatStatus,
  dayKey,
} from './chat-core.js';
import { chatIcons } from './chat-icons.js';
import {
  chatMessages,
  formatChat,
  type WarChatMessages,
} from './chat-messages.js';
import { chatStyles } from './chat-styles.js';
import './war-chat-message.js';
import type {
  WarChatBlockRenderer,
  WarChatPartRenderer,
  WarChatRenderers,
  WarChatToolRenderer,
} from './chat-renderers.js';
import type {
  WarChatAction,
  WarChatCopyFormat,
  WarChatCopyOptions,
  WarChatEnter,
  WarChatLayout,
  WarChatMarkdownMode,
  WarChatMarkdownOptions,
  WarChatReasoningDefault,
  WarChatReveal,
  WarChatSourcesLayout,
  WarChatToolLabel,
  WarChatWaiting,
  WarChatIndicator,
  WarChatCustomAction,
} from './war-chat-message.js';
import {
  resolveChatMotion,
  type WarChatMotion,
} from './war-chat-typing-indicator.js';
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

let counter = 0;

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
    strings: { attribute: false },
    locale: { type: String },
    label: { type: String },
    heading: { type: String },
    theme: { reflect: true },
    fullscreen: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    autoScroll: { type: Boolean, attribute: 'auto-scroll' },
    bottomThreshold: { type: Number, attribute: 'bottom-threshold' },
    scrollButton: { type: Boolean, attribute: 'scroll-button' },
    actions: { attribute: false },
    actionsVisibility: { attribute: 'actions-visibility' },
    copyFormat: { attribute: 'copy-format' },
    copyOptions: { attribute: false },
    regenerateMode: { attribute: 'regenerate-mode' },
    allowMidThreadRegenerate: {
      type: Boolean,
      attribute: 'allow-mid-thread-regenerate',
    },
    reasoningDefault: { attribute: 'reasoning-default' },
    toolLabels: { attribute: false },
    partRenderers: { attribute: false },
    blockRenderers: { attribute: false },
    toolRenderers: { attribute: false },
    sourcesLayout: { attribute: 'sources-layout' },
    sourceFavicon: { attribute: false },
    citationStyle: { attribute: 'citation-style' },
    messageLabel: { attribute: false },
    messageDir: { attribute: 'message-dir' },
    welcomeTitle: { attribute: 'welcome-title' },
    welcomeDescription: { attribute: 'welcome-description' },
    emptyLayout: { attribute: 'empty-layout', reflect: true },
    starters: { attribute: false },
    starterBehavior: { attribute: 'starter-behavior' },
    announce: { reflect: true },
    announceMaxLength: { type: Number, attribute: 'announce-max-length' },
    announcements: { attribute: false },
    stillWorkingMs: { type: Number, attribute: 'still-working-ms' },
    autofocus: { type: Boolean },
    showAvatar: { attribute: 'show-avatar' },
    showName: { type: Boolean, attribute: 'show-name' },
    showTime: { attribute: 'show-time' },
    formatTime: { attribute: false },
    dateSeparators: { type: Boolean, attribute: 'date-separators' },
    caret: { type: Boolean },
    indicator: { reflect: true },
    indicatorDelay: { type: Number, attribute: 'indicator-delay' },
    customActions: { attribute: false },
    readonly: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    hideComposer: { type: Boolean, attribute: 'hide-composer' },
    showFollowUps: { type: Boolean, attribute: 'show-follow-ups' },
    tableTools: { type: Boolean, attribute: 'table-tools' },
    controlled: { type: Boolean },
    suggestions: { attribute: false },
    suggestionBehavior: { attribute: 'suggestion-behavior' },
    disclaimer: { type: String },
    density: { reflect: true },
  };
  declare messages: WarChatItem[];
  declare layout: WarChatLayout;
  declare motion: WarChatMotion;
  declare enter: WarChatEnter;
  declare reveal: WarChatReveal;
  declare waiting: WarChatWaiting;
  declare markdown: WarChatMarkdownMode;
  declare markdownOptions: WarChatMarkdownOptions;
  declare strings: Partial<WarChatMessages>;
  declare locale: string;
  declare label: string;
  /** @deprecated Use `label`. */
  declare heading: string;
  declare theme: WarChatTheme;
  declare fullscreen: boolean;
  declare loading: boolean;
  declare autoScroll: boolean;
  declare bottomThreshold: number;
  declare scrollButton: boolean;
  declare actions: WarChatAction[] | undefined;
  declare actionsVisibility: 'hover' | 'always';
  declare copyFormat: WarChatCopyFormat;
  declare copyOptions: WarChatCopyOptions;
  declare regenerateMode: 'branch' | 'replace';
  declare allowMidThreadRegenerate: boolean;
  declare reasoningDefault: WarChatReasoningDefault;
  declare toolLabels: Record<string, WarChatToolLabel>;
  declare partRenderers: WarChatRenderers<WarChatPartRenderer> | undefined;
  declare blockRenderers: WarChatRenderers<WarChatBlockRenderer> | undefined;
  declare toolRenderers: WarChatRenderers<WarChatToolRenderer> | undefined;
  declare sourcesLayout: WarChatSourcesLayout;
  declare sourceFavicon: ((url: string) => string | undefined) | undefined;
  declare citationStyle: 'number' | 'domain';
  declare messageLabel:
    ((m: WarChatItem, t: WarChatMessages) => string) | undefined;
  declare messageDir: 'auto' | 'inherit';
  declare welcomeTitle: string;
  declare welcomeDescription: string;
  declare emptyLayout: 'center' | 'top';
  declare starters: WarChatStarter[];
  declare starterBehavior: 'send' | 'fill';
  declare announce: WarChatAnnounce;
  declare announceMaxLength: number;
  declare announcements: Partial<Record<WarChatAnnouncementKey, boolean>>;
  declare stillWorkingMs: number;
  declare autofocus: boolean;
  declare showAvatar: 'none' | 'assistant' | 'all';
  declare showName: boolean;
  declare showTime: 'never' | 'hover' | 'always';
  declare formatTime: ((time: number) => string) | undefined;
  declare dateSeparators: boolean;
  declare caret: boolean;
  declare indicator: WarChatIndicator;
  declare indicatorDelay: number;
  declare customActions: WarChatCustomAction[];
  declare readonly: boolean;
  declare disabled: boolean;
  declare hideComposer: boolean;
  declare showFollowUps: boolean;
  declare tableTools: boolean;
  declare controlled: boolean;
  declare suggestions: WarChatStarter[];
  declare suggestionBehavior: 'send' | 'fill';
  declare disclaimer: string;
  declare density: 'compact' | 'comfortable' | 'spacious';

  #seen = new Set<string>();
  #initial = true;
  #entering = new Set<string>();
  #controllers = new Map<string, AbortController>();
  #started = new Set<string>();
  #replaceId = '';
  #stuck = true;
  #lastCount = 0;
  #observer: ResizeObserver | undefined;
  #snapshot = new Map<
    string,
    { status: ChatStatus; spoken: number; tools: string[]; at: number }
  >();
  #said = new Map<string, number>();
  #stillTimer: ReturnType<typeof setInterval> | undefined;
  #hadMessageFocus = false;
  #batcher = createFrameBatcher((id, text) =>
    this.#apply(id, { type: 'text-delta', text }),
  );

  #state = {
    distance: 0,
    newCount: 0,
    growing: false,
    polite: '',
    assertive: '',
  };
  protected get distance(): number {
    return this.#state.distance;
  }
  protected set distance(value: number) {
    if (this.#state.distance === value) return;
    this.#state.distance = value;
    this.requestUpdate();
  }
  protected get newCount(): number {
    return this.#state.newCount;
  }
  protected set newCount(value: number) {
    if (this.#state.newCount === value) return;
    this.#state.newCount = value;
    this.requestUpdate();
  }
  protected get growing(): boolean {
    return this.#state.growing;
  }
  protected set growing(value: boolean) {
    if (this.#state.growing === value) return;
    this.#state.growing = value;
    this.requestUpdate();
  }
  protected get polite(): string {
    return this.#state.polite;
  }
  protected set polite(value: string) {
    if (this.#state.polite === value) return;
    this.#state.polite = value;
    this.requestUpdate();
  }
  protected get assertive(): string {
    return this.#state.assertive;
  }
  protected set assertive(value: string) {
    if (this.#state.assertive === value) return;
    this.#state.assertive = value;
    this.requestUpdate();
  }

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
    this.strings = {};
    this.locale = '';
    this.label = '';
    this.heading = '';
    this.theme = 'auto';
    this.fullscreen = false;
    this.loading = false;
    this.autoScroll = true;
    this.bottomThreshold = 48;
    this.scrollButton = true;
    this.actions = undefined;
    this.actionsVisibility = 'hover';
    this.copyFormat = 'markdown';
    this.copyOptions = {};
    this.regenerateMode = 'branch';
    this.allowMidThreadRegenerate = false;
    this.reasoningDefault = 'auto';
    this.toolLabels = {};
    this.partRenderers = undefined;
    this.blockRenderers = undefined;
    this.toolRenderers = undefined;
    this.sourcesLayout = 'collapsed';
    this.sourceFavicon = undefined;
    this.citationStyle = 'number';
    this.messageLabel = undefined;
    this.messageDir = 'auto';
    this.welcomeTitle = '';
    this.welcomeDescription = '';
    this.emptyLayout = 'center';
    this.starters = [];
    this.starterBehavior = 'send';
    this.announce = 'complete';
    this.announceMaxLength = 300;
    this.announcements = {};
    this.stillWorkingMs = 15_000;
    this.autofocus = false;
    this.showAvatar = 'none';
    this.showName = false;
    this.showTime = 'never';
    this.formatTime = undefined;
    this.dateSeparators = false;
    this.caret = false;
    this.indicator = 'dots';
    this.indicatorDelay = 0;
    this.customActions = [];
    this.readonly = false;
    this.disabled = false;
    this.hideComposer = false;
    this.showFollowUps = true;
    this.tableTools = false;
    this.controlled = false;
    this.suggestions = [];
    this.suggestionBehavior = 'fill';
    this.disclaimer = '';
    this.density = 'comfortable';
    this.addEventListener('war-chat-tool-approve', (e) =>
      this.#decideTool(e, true),
    );
    this.addEventListener('war-chat-tool-deny', (e) =>
      this.#decideTool(e, false),
    );
    this.addEventListener('war-chat-regenerate', (event) => {
      if (event.target !== this && this.regenerateMode === 'replace')
        this.#replaceId = (event as CustomEvent<{ id: string }>).detail.id;
    });
    this.addEventListener('war-chat-stop', (event) => {
      if (event.target !== this)
        queueMicrotask(() => {
          if (!event.defaultPrevented) this.#abort();
        });
    });
  }

  /** True while at least one message is pending or streaming. */
  get generating(): boolean {
    return this.messages.some((m) => !isFinalStatus(m.status));
  }

  #find(id: string): WarChatItem | undefined {
    return this.messages.find((m) => m.id === id);
  }

  #replace(id: string, next: WarChatItem) {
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

  #apply(id: string, chunk: WarChatChunkItem) {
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
    const replaced = this.#replaceId;
    this.#replaceId = '';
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
  appendChunk(id: string, chunk: WarChatChunkItem): void {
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
  ): Promise<WarChatItem> {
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

  #abort() {
    for (const controller of this.#controllers.values()) controller.abort();
    this.#batcher.flush();
    for (const m of this.messages)
      if (!isFinalStatus(m.status))
        this.endMessage(m.id, { status: 'stopped' });
  }

  /** Stops generation: aborts stream sources and keeps the partial text (CHAT-A03-F05). */
  stop(): void {
    if (!this.generating) return;
    if (!this.emit('chat-stop', {}, { cancelable: true })) return;
    this.#abort();
    for (const m of this.messages)
      if (!isFinalStatus(m.status))
        this.endMessage(m.id, { status: 'stopped' });
  }

  // ---- imperative message API (CHAT-A01-F10) ----

  #commit(next: WarChatItem[], change: { type: string; id?: string }) {
    const frozen = deepFreeze(next.map((m) => structuredClone(m)));
    const proceed = this.emit(
      'chat-messages-change',
      { messages: frozen, ...change },
      { cancelable: true },
    );
    if (!this.controlled && proceed) this.messages = next;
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
    this.#commit([...this.messages, item], { type: 'add', id });
    return id;
  }

  updateMessage(id: string, patch: Partial<WarChatItem>): void {
    const current = this.#find(id);
    if (!current) return;
    const next = normalizeMessage({ ...current, ...patch, id });
    if (!next) return;
    this.#commit(
      this.messages.map((m) => (m.id === id ? next : m)),
      { type: 'update', id },
    );
  }

  removeMessage(id: string): void {
    if (!this.#find(id)) return;
    this.#commit(
      this.messages.filter((m) => m.id !== id),
      { type: 'remove', id },
    );
  }

  clearMessages(): void {
    this.#commit([], { type: 'clear' });
  }

  /** Reopens a finished message so `appendDelta` continues it (CHAT-A03-F07). */
  continueMessage(id: string): boolean {
    const m = this.#find(id);
    if (
      !m ||
      m.role !== 'assistant' ||
      m.status === 'streaming' ||
      m.status === 'pending'
    )
      return false;
    this.#replace(id, {
      ...m,
      status: 'streaming',
      finishReason: undefined,
      error: undefined,
    });
    return true;
  }

  #decideTool(event: Event, approved: boolean) {
    const { messageId, toolCallId } = (
      event as CustomEvent<{ messageId: string; toolCallId: string }>
    ).detail;
    queueMicrotask(() => {
      if (event.defaultPrevented) return;
      const m = this.#find(messageId);
      if (!m) return;
      this.#replace(messageId, {
        ...m,
        parts: m.parts.map((p) =>
          p.type === 'tool' && p.id === toolCallId
            ? { ...p, state: approved ? 'running' : 'denied', approved }
            : p,
        ),
      });
    });
  }

  /** Inserts text at the composer caret (CHAT-A05-F04). */
  insertText(text: string): boolean {
    const composer = this.#composer as {
      insertText?: (t: string) => void;
    } | null;
    if (!composer?.insertText) return false;
    composer.insertText(text);
    return true;
  }

  // ---- keyboard navigation between messages (CHAT-A11-F04) ----

  #messageEls(): HTMLElement[] {
    return [
      ...(this.shadowRoot?.querySelectorAll<HTMLElement>('war-chat-message') ??
        []),
    ];
  }

  /** Focuses the message at `index` (negative counts from the end). */
  focusMessage(index: number): boolean {
    const els = this.#messageEls();
    const el = els.at(index) as { focusArticle?: () => void } | undefined;
    if (!el?.focusArticle) return false;
    el.focusArticle();
    return true;
  }

  #onKey = (event: KeyboardEvent) => {
    const els = this.#messageEls();
    const active = this.shadowRoot?.activeElement;
    const at = els.findIndex((el) => el === active);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (at < 0 && active !== this.#log) return;
      if (event.target !== this.#log && at < 0) return;
      const next =
        at < 0
          ? event.key === 'ArrowUp'
            ? els.length - 1
            : 0
          : at + (event.key === 'ArrowDown' ? 1 : -1);
      if (next >= 0 && next < els.length) {
        event.preventDefault();
        this.focusMessage(next);
      } else if (next >= els.length) {
        event.preventDefault();
        this.focusComposer();
      }
    } else if (at >= 0 && event.key === 'Home') {
      event.preventDefault();
      this.focusMessage(0);
    } else if (at >= 0 && event.key === 'End') {
      event.preventDefault();
      this.focusMessage(-1);
    } else if (at >= 0 && event.key === 'Escape') {
      this.focusComposer();
    }
  };

  // ---- scrolling (CHAT-A09-F01, F02) ----

  get #log(): HTMLElement | null {
    return this.shadowRoot?.querySelector<HTMLElement>('[part="log"]') ?? null;
  }

  #measure(): number {
    const log = this.#log;
    return log
      ? Math.max(0, log.scrollHeight - log.scrollTop - log.clientHeight)
      : 0;
  }

  #onScroll = () => {
    const distance = this.#measure();
    const atBottom = distance <= this.bottomThreshold;
    this.#stuck = atBottom;
    if (atBottom) {
      this.newCount = 0;
      this.growing = false;
    }
    if (distance !== this.distance) {
      this.distance = distance;
      this.emit('chat-scroll-state', {
        atBottom,
        distance,
        newCount: this.newCount,
      });
    }
  };

  #follow() {
    const log = this.#log;
    if (!log) return;
    const added = this.messages.length - this.#lastCount;
    this.#lastCount = this.messages.length;
    if (this.#stuck && this.autoScroll) {
      // Instant positioning: a smooth-scroll queue would lag behind the stream.
      log.scrollTop = log.scrollHeight;
      return;
    }
    if (!this.#stuck) {
      if (added > 0) this.newCount += added;
      else if (this.generating) this.growing = true;
    }
  }

  /** Scrolls to the latest message and starts following again. */
  scrollToBottom(): void {
    const log = this.#log;
    if (!log) return;
    const smooth = resolveChatMotion(this.motion) === 'full';
    log.scrollTo({
      top: log.scrollHeight,
      behavior: smooth ? 'smooth' : 'auto',
    });
    this.#stuck = true;
    this.newCount = 0;
    this.growing = false;
    this.distance = 0;
  }

  // ---- focus (CHAT-A11-F06) ----

  get #composer(): (HTMLElement & { busy?: boolean; value?: string }) | null {
    return this.querySelector('war-chat-composer');
  }

  /** Moves focus into the composer, if one is slotted. Returns whether it exists. */
  focusComposer(): boolean {
    const composer = this.#composer;
    composer?.focus();
    return !!composer;
  }

  // ---- announcements (CHAT-A11-F02, F03) ----

  get #t(): WarChatMessages {
    return chatMessages(
      this.locale || this.ownerDocument.documentElement.lang || 'en',
      this.strings,
    );
  }

  #say(key: AnnouncementKeyOrText, text: string, assertive = false) {
    if (typeof key === 'string' && this.announcements[key] === false) return;
    const now = Date.now();
    const last = this.#said.get(text);
    if (last !== undefined && now - last < 2000) return;
    this.#said.set(text, now);
    if (assertive) this.assertive = text;
    else this.polite = text;
    // Clear on the next frame so an identical later message is announced again.
    setTimeout(() => {
      if (assertive) this.assertive = '';
      else this.polite = '';
    }, 1000);
  }

  #announceChanges() {
    const t = this.#t;
    const mode = this.announce;
    const seenIds = new Set<string>();
    for (const m of this.messages) {
      seenIds.add(m.id);
      const prev = this.#snapshot.get(m.id);
      const text = messageText(m);
      const tools = m.parts
        .filter((p) => p.type === 'tool')
        .map((p) => (p.type === 'tool' ? `${p.name}:${p.state}` : ''));
      const now = Date.now();
      const entry = {
        status: m.status,
        spoken: prev?.spoken ?? 0,
        tools,
        at: prev?.at ?? 0,
      };
      if (!prev && !this.#initial) {
        if (m.role === 'user') this.#say('sent', t.announceSent);
      }
      if (m.role === 'assistant') {
        if (
          m.status === 'pending' &&
          prev?.status !== 'pending' &&
          (prev || !this.#initialRender)
        )
          this.#say('thinking', t.announceThinking);
        for (const tool of m.parts) {
          if (tool.type !== 'tool') continue;
          const was = prev?.tools.includes(`${tool.name}:${tool.state}`);
          if (was) continue;
          if (tool.state === 'running')
            this.#say(
              'toolStart',
              formatChat(t.announceToolStart, {
                tool: this.toolLabels[tool.name]?.label ?? tool.name,
              }),
            );
          if (tool.state === 'done' || tool.state === 'error')
            this.#say(
              'toolEnd',
              formatChat(t.announceToolEnd, {
                tool: this.toolLabels[tool.name]?.label ?? tool.name,
              }),
            );
        }
        if (mode === 'sentences' && m.status === 'streaming') {
          const end = lastSentenceEnd(text);
          if (end > entry.spoken && now - entry.at >= 1000) {
            this.#say(
              'complete',
              simplifyForSpeech(
                text.slice(entry.spoken, end),
                this.announceMaxLength,
                t.announceContinues,
              ),
            );
            entry.spoken = end;
            entry.at = now;
          }
        }
        if (prev && prev.status !== m.status) {
          if (m.status === 'complete' && mode !== 'off') {
            const rest = mode === 'sentences' ? text.slice(entry.spoken) : text;
            const spoken = simplifyForSpeech(
              rest,
              this.announceMaxLength,
              t.announceContinues,
            );
            if (spoken) this.#say('complete', spoken);
          }
          if (m.status === 'stopped') this.#say('stopped', t.announceStopped);
          if (m.status === 'error')
            this.#say(
              'error',
              formatChat(t.announceError, {
                error: m.error ?? t.errorFallback,
              }),
              true,
            );
        }
      }
      this.#snapshot.set(m.id, entry);
    }
    for (const id of [...this.#snapshot.keys()])
      if (!seenIds.has(id)) this.#snapshot.delete(id);
  }

  #initialRender = true;

  #syncStillWorking() {
    const want = this.generating && this.stillWorkingMs > 0;
    if (want && !this.#stillTimer) {
      this.#stillTimer = setInterval(() => {
        if (this.generating)
          this.#say('stillWorking', this.#t.announceStillWorking);
      }, this.stillWorkingMs);
    } else if (!want && this.#stillTimer) {
      clearInterval(this.#stillTimer);
      this.#stillTimer = undefined;
    }
  }

  // ---- empty state and starters (CHAT-A10-F01, F02) ----

  #pick(starter: WarChatStarter) {
    if (
      !this.emit(
        'chat-suggestion-select',
        { text: starter.prompt, source: 'starter' },
        { cancelable: true },
      )
    )
      return;
    if (this.starterBehavior === 'fill') {
      const composer = this.#composer;
      if (composer) {
        composer.value = starter.prompt;
        composer.focus();
      }
      return;
    }
    this.emit(
      'chat-send',
      { text: starter.prompt, attachments: [] },
      { cancelable: true },
    );
  }

  #pickSuggestion(s: WarChatStarter) {
    if (this.disabled || this.readonly) return;
    if (
      !this.emit(
        'chat-suggestion-select',
        { text: s.prompt, source: 'chip' },
        { cancelable: true },
      )
    )
      return;
    if (this.suggestionBehavior === 'send')
      this.emit(
        'chat-send',
        { text: s.prompt, attachments: [] },
        { cancelable: true },
      );
    else {
      const composer = this.#composer;
      if (composer) {
        composer.value = s.prompt;
        composer.focus();
      }
    }
  }

  #chips() {
    if (!this.suggestions.length || this.readonly || this.generating)
      return nothing;
    return html`<div
      part="suggestions"
      role="group"
      aria-label=${this.#t.suggestions}
    >
      ${this.suggestions.map(
        (s) =>
          html`<button
            type="button"
            part="suggestion"
            ?disabled=${this.disabled}
            @click=${() => this.#pickSuggestion(s)}
          >
            ${s.label}
          </button>`,
      )}
    </div>`;
  }

  #dayLabel(time: number): string {
    const t = this.#t;
    const now = Date.now();
    if (dayKey(time) === dayKey(now)) return t.today;
    return new Intl.DateTimeFormat(this.locale || undefined, {
      dateStyle: 'medium',
    }).format(time);
  }

  #welcome() {
    if (this.loading) return nothing;
    const t = this.#t;
    return html`<slot name="empty"
      ><div part="welcome" data-layout=${this.emptyLayout}>
        <h2 part="welcome-title">${this.welcomeTitle || t.welcomeTitle}</h2>
        <p part="welcome-description">
          ${this.welcomeDescription || t.welcomeDescription}
        </p>
        ${
          this.starters.length
            ? html`<div part="starters">
                ${this.starters.map(
                  (s) =>
                    html`<button
                      type="button"
                      part="starter"
                      @click=${() => this.#pick(s)}
                    >
                      <strong>${s.label}</strong>
                      ${s.description ? html`<span>${s.description}</span>` : nothing}
                    </button>`,
                )}
              </div>`
            : nothing
        }
      </div></slot
    >`;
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
      clearInterval(this.#stillTimer);
      this.#stillTimer = undefined;
      this.#observer?.disconnect();
    });
  }

  protected override willUpdate(): void {
    this.#entering.clear();
    for (const m of this.messages) {
      if (!this.#seen.has(m.id)) {
        this.#seen.add(m.id);
        if (!this.#initial) this.#entering.add(m.id);
      }
    }
    const active = this.shadowRoot?.activeElement;
    this.#hadMessageFocus = active?.localName === 'war-chat-message';
    this.#focusedMessage = this.#hadMessageFocus
      ? (active as HTMLElement)
      : null;
    if (this.theme && this.theme !== 'auto')
      this.setAttribute('data-war-theme', this.theme);
    else this.removeAttribute('data-war-theme');
  }

  #focusedMessage: HTMLElement | null = null;

  protected override firstUpdated(): void {
    const log = this.#log;
    if (log && typeof ResizeObserver !== 'undefined') {
      this.#observer = new ResizeObserver(() => {
        if (this.#stuck && this.autoScroll && log)
          log.scrollTop = log.scrollHeight;
      });
      const content = log.querySelector('[part="content-wrap"]');
      if (content) this.#observer.observe(content);
    }
    this.#lastCount = this.messages.length;
    if (this.autofocus) this.focusComposer();
  }

  protected override updated(): void {
    this.#announceChanges();
    this.#initial = false;
    this.#initialRender = false;
    this.#syncStillWorking();
    const composer = this.#composer;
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
    this.#follow();
    const gone = this.#focusedMessage;
    if (
      gone &&
      !gone.isConnected &&
      (!this.shadowRoot?.activeElement ||
        this.shadowRoot.activeElement === this.#log)
    ) {
      // The focused message was removed: focus goes to the composer, else the log. Never <body>.
      if (!this.focusComposer()) this.#log?.focus();
    }
    this.#focusedMessage = null;
  }

  protected override render() {
    const t = this.#t;
    const messages = this.messages
      .map(normalizeMessageCached)
      .filter((m): m is WarChatItem => !!m);
    const lastAssistant = [...messages]
      .reverse()
      .find((m) => m.role === 'assistant');
    const idle = !this.generating;
    const showButton =
      this.scrollButton && this.distance > this.bottomThreshold;
    return html`<slot name="header"
        >${this.heading ? html`<h2 part="heading">${this.heading}</h2>` : nothing}</slot
      >
      <div
        part="log"
        role="log"
        aria-label=${this.label || this.heading || t.log}
        aria-busy=${this.loading ? 'true' : 'false'}
        tabindex="0"
        @scroll=${this.#onScroll}
        @keydown=${this.#onKey}
        data-empty=${messages.length === 0 ? '' : nothing}
        data-layout=${messages.length === 0 ? this.emptyLayout : nothing}
      >
        <div part="content-wrap">
          ${messages.length === 0 && !this.loading ? this.#welcome() : nothing}
          ${repeat(
            messages,
            (m) => m.id,
            (m, index) => {
              const previousUser = messages
                .slice(0, index)
                .reverse()
                .find((x) => x.role === 'user');
              const prev = messages[index - 1];
              const separator =
                this.dateSeparators &&
                m.createdAt &&
                (!prev?.createdAt ||
                  dayKey(prev.createdAt) !== dayKey(m.createdAt))
                  ? html`<div
                      part="date-separator"
                      role="separator"
                      aria-label=${this.#dayLabel(m.createdAt)}
                    >
                      <span>${this.#dayLabel(m.createdAt)}</span>
                    </div>`
                  : nothing;
              return html`${separator}<war-chat-message
                  .message=${m}
                  .layout=${this.layout}
                  .motion=${this.motion}
                  .enter=${this.enter}
                  .reveal=${this.reveal}
                  .waiting=${this.waiting}
                  .markdown=${this.markdown}
                  .markdownOptions=${this.markdownOptions}
                  .strings=${this.strings}
                  .locale=${this.locale}
                  .actions=${this.actions}
                  .actionsVisibility=${this.actionsVisibility}
                  .copyFormat=${this.copyFormat}
                  .copyOptions=${this.copyOptions}
                  .canRegenerate=${
                    idle &&
                    m.role === 'assistant' &&
                    (this.allowMidThreadRegenerate || m === lastAssistant)
                  }
                  .previousUserId=${previousUser?.id}
                  .reasoningDefault=${this.reasoningDefault}
                  .toolLabels=${this.toolLabels}
                  .partRenderers=${this.partRenderers}
                  .blockRenderers=${this.blockRenderers}
                  .toolRenderers=${this.toolRenderers}
                  .sourcesLayout=${this.sourcesLayout}
                  .sourceFavicon=${this.sourceFavicon}
                  .citationStyle=${this.citationStyle}
                  .messageLabel=${this.messageLabel}
                  .messageDir=${this.messageDir}
                  .showAvatar=${this.showAvatar}
                  .showName=${this.showName}
                  .showTime=${this.showTime}
                  .formatTime=${this.formatTime}
                  .caret=${this.caret}
                  .indicator=${this.indicator}
                  .indicatorDelay=${this.indicatorDelay}
                  .customActions=${this.customActions}
                  .readonly=${this.readonly}
                  .showFollowUps=${this.showFollowUps}
                  .tableTools=${this.tableTools}
                  ?entering=${this.#entering.has(m.id)}
                ></war-chat-message>`;
            },
          )}
        </div>
      </div>
      ${
        showButton
          ? html`<slot
              name="scroll-button"
              @click=${() => this.scrollToBottom()}
              ><button
                type="button"
                part="scroll-button"
                aria-label=${this.newCount > 0 ? `${t.scrollToBottom}, ${formatChat(t.newMessages, { count: this.newCount }, this.locale || 'en')}` : t.scrollToBottom}
              >
                <span part="scroll-icon" aria-hidden="true"
                  >${unsafeHTML(chatIcons.down)}</span
                >
                ${
                  this.newCount > 0
                    ? html`<span part="badge"
                        >${formatChat(t.newMessages, { count: this.newCount }, this.locale || 'en')}</span
                      >`
                    : this.growing
                      ? html`<span
                          part="badge-dot"
                          role="img"
                          aria-label=${t.newContent}
                        ></span>`
                      : nothing
                }
              </button></slot
            >`
          : nothing
      }
      ${this.#chips()}
      <slot name="footer"></slot>
      <slot name="composer"></slot>
      ${this.disclaimer ? html`<p part="disclaimer">${this.disclaimer}</p>` : nothing}
      <div
        part="live-polite"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        ${this.polite}
      </div>
      <div
        part="live-assertive"
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
      >
        ${this.assertive}
      </div>`;
  }
}

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value)) deepFreeze(v);
  }
  return value;
}

type AnnouncementKeyOrText = WarChatAnnouncementKey;

defineWarElement('chat', WarChat);

declare global {
  interface HTMLElementTagNameMap {
    'war-chat': WarChat;
  }
}
