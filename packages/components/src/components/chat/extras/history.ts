import { html, css, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../../base/registration.js';
import { WarChatExtra, extraStyles } from './base.js';
import {
  createScrollStore,
  renderBudget,
  searchMessages,
  unreadIndex,
  virtualWindow,
  type SearchHit,
} from './core.js';
import { messageText, type ChatMessage } from '../chat-core.js';

/**
 * Virtualized message history with older-message loading, anchoring, scroll-to, unread divider
 * and scroll restore (CHAT-A09-F03..F09). Only the rows near the viewport are in the DOM.
 * @tag war-chat-history
 * @attr store-key - Remembers the scroll position under this key.
 * @attr estimate - Row height in px before a row is measured.
 * @attr overscan - Extra rows rendered on each side.
 * @attr last-read-id - Id of the last message the reader saw; the first later one gets a divider.
 * @attr has-older - Whether older messages can be loaded.
 * @attr loading-older - Shows the loading row and suppresses new requests.
 * @fires war-chat-load-older - Reader reached the top; the host prepends messages.
 * @fires war-chat-history-window - `detail: { total, mounted, withinBudget }`.
 * @csspart viewport - The scroll area.
 * @csspart row - One message row.
 * @csspart older - The load-older row.
 * @csspart divider - The unread divider.
 * @slot - Not used; rows come from the `renderRow` property.
 */
export class WarChatHistory extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    extraStyles,
    css`
      :host {
        display: block;
        block-size: 20rem;
        overflow: hidden;
      }
      [part='viewport'] {
        block-size: 100%;
        overflow-y: auto;
        overscroll-behavior: contain;
        scroll-behavior: auto;
      }
      [part='spacer-before'] {
        block-size: var(--war-chat-history-before, 0px);
      }
      [part='spacer-after'] {
        block-size: var(--war-chat-history-after, 0px);
      }
      [part='row'] {
        padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
        overflow-anchor: none;
      }
      [part='row'][data-highlight] {
        background: var(--war-color-primary-container, var(--war-color-surface-variant));
        transition: background var(--war-duration-slow, 400ms);
      }
      [part='divider'] {
        display: flex;
        align-items: center;
        gap: var(--war-space-sm, 0.5rem);
        color: var(--war-color-primary);
      }
      [part='divider']::before,
      [part='divider']::after {
        content: '';
        flex: 1;
        border-block-start: 1px solid var(--war-color-primary);
      }
      @media (prefers-reduced-motion: reduce) {
        [part='row'][data-highlight] {
          transition: none;
        }
      }
    `,
  ];
  static override properties = {
    ...WarChatExtra.properties,
    messages: { attribute: false },
    renderRow: { attribute: false },
    storeKey: { type: String, attribute: 'store-key' },
    estimate: { type: Number },
    overscan: { type: Number },
    lastReadId: { type: String, attribute: 'last-read-id' },
    hasOlder: { type: Boolean, attribute: 'has-older' },
    loadingOlder: { type: Boolean, attribute: 'loading-older' },
    storage: { attribute: false },
    win: { state: true },
    highlight: { state: true },
  };
  declare messages: ChatMessage[];
  declare renderRow: ((m: ChatMessage) => WarChatHistoryTemplateResult | string) | undefined;
  declare storeKey: string;
  declare estimate: number;
  declare overscan: number;
  declare lastReadId: string;
  declare hasOlder: boolean;
  declare loadingOlder: boolean;
  declare storage: Pick<Storage, 'getItem' | 'setItem'> | null;
  declare win: { start: number; end: number; before: number; after: number };
  declare highlight: string;

  private readonly heights = new Map<string, number>();
  private readonly sheet = typeof CSSStyleSheet === 'function' ? new CSSStyleSheet() : null;
  private requested = false;
  private restored = false;
  private firstId: string | undefined;
  private observer: ResizeObserver | null = null;
  private saveTimer: ReturnType<typeof setTimeout> | undefined;
  private store = createScrollStore();

  constructor() {
    super();
    this.messages = [];
    this.storeKey = '';
    this.estimate = 80;
    this.overscan = 3;
    this.lastReadId = '';
    this.hasOlder = false;
    this.loadingOlder = false;
    this.storage = null;
    this.win = { start: 0, end: 0, before: 0, after: 0 };
    this.highlight = '';
  }

  private get viewport(): HTMLElement | null {
    return this.shadowRoot?.querySelector('[part=viewport]') ?? null;
  }

  /** Rows currently in the DOM, for the performance budget (CHAT-A09-F08). */
  get stats() {
    return renderBudget(this.messages.length, this.win.end - this.win.start);
  }

  private heightsArray(): Array<number | undefined> {
    return this.messages.map((m) => this.heights.get(m.id));
  }

  private recompute(): void {
    const vp = this.viewport;
    const w = virtualWindow(
      this.heightsArray(),
      vp?.scrollTop ?? 0,
      vp?.clientHeight || 400,
      { estimate: this.estimate, overscan: this.overscan },
    );
    if (
      w.start !== this.win.start ||
      w.end !== this.win.end ||
      w.before !== this.win.before ||
      w.after !== this.win.after
    )
      this.win = w;
  }

  /** Scrolls so that the message is at the top of the viewport (CHAT-A09-F03). */
  anchorToTop(id: string): void {
    this.scrollToMessage(id, { highlight: false, block: 'start' });
  }

  /** Scrolls to a message by id and briefly highlights it (CHAT-A09-F06). Returns false if unknown. */
  scrollToMessage(
    id: string,
    options: { highlight?: boolean; block?: 'start' | 'center' } = {},
  ): boolean {
    const index = this.messages.findIndex((m) => m.id === id);
    const vp = this.viewport;
    if (index < 0 || !vp) return false;
    let top = 0;
    for (let i = 0; i < index; i += 1)
      top += this.heights.get(this.messages[i]!.id) ?? this.estimate;
    const row = this.heights.get(id) ?? this.estimate;
    vp.scrollTop =
      options.block === 'center' ? Math.max(top - (vp.clientHeight - row) / 2, 0) : top;
    this.recompute();
    if (options.highlight !== false) {
      this.highlight = id;
      setTimeout(() => {
        if (this.highlight === id) this.highlight = '';
      }, 1600);
    }
    return true;
  }

  scrollToEnd(): void {
    const vp = this.viewport;
    if (vp) vp.scrollTop = vp.scrollHeight;
    this.recompute();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver === 'function')
      this.observer = new ResizeObserver((entries) => {
        let changed = false;
        for (const e of entries) {
          const id = (e.target as HTMLElement).dataset.id;
          const h = Math.round(e.contentRect.height);
          if (id && h && this.heights.get(id) !== h) {
            this.heights.set(id, h);
            changed = true;
          }
        }
        if (changed) this.recompute();
      });
  }

  override disconnectedCallback(): void {
    this.observer?.disconnect();
    clearTimeout(this.saveTimer);
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: Map<string, unknown>): void {
    if (changed.has('storage') && this.storage) this.store = createScrollStore(this.storage);
    if (changed.has('messages') || changed.has('estimate')) this.recompute();
  }

  protected override firstUpdated(): void {
    if (this.sheet && this.shadowRoot)
      this.shadowRoot.adoptedStyleSheets = [...this.shadowRoot.adoptedStyleSheets, this.sheet];
    this.recompute();
  }

  protected override updated(changed: Map<string, unknown>): void {
    this.sheet?.replaceSync(
      `:host{--war-chat-history-before:${this.win.before}px;--war-chat-history-after:${this.win.after}px}`,
    );
    const vp = this.viewport;
    // Keep the reader's place when older messages are prepended.
    if (changed.has('messages')) {
      const first = this.messages[0]?.id;
      const prev = changed.get('messages') as ChatMessage[] | undefined;
      if (vp && this.firstId && first !== this.firstId && prev?.length) {
        const added = this.messages.findIndex((m) => m.id === this.firstId);
        if (added > 0) {
          let extra = 0;
          for (let i = 0; i < added; i += 1)
            extra += this.heights.get(this.messages[i]!.id) ?? this.estimate;
          vp.scrollTop += extra;
          this.recompute();
        }
      }
      this.firstId = first;
      if (!this.loadingOlder) this.requested = false;
    }
    if (!this.restored && this.storeKey && vp && this.messages.length) {
      this.restored = true;
      const saved = this.store.load(this.storeKey);
      if (saved) {
        if (saved.anchorId && this.scrollToMessage(saved.anchorId, { highlight: false })) {
          /* anchored */
        } else vp.scrollTop = saved.top;
        this.recompute();
      }
    }
    this.emit('chat-history-window', this.stats);
  }

  private onScroll(): void {
    const vp = this.viewport;
    if (!vp) return;
    this.recompute();
    if (vp.scrollTop < 40 && this.hasOlder && !this.loadingOlder && !this.requested) {
      this.requested = true;
      this.emit('chat-load-older', {});
    }
    if (this.storeKey) {
      clearTimeout(this.saveTimer);
      this.saveTimer = setTimeout(() => {
        const anchor = this.messages[this.win.start];
        this.store.save(this.storeKey, { top: vp.scrollTop, anchorId: anchor?.id });
      }, 150);
    }
  }

  protected override render() {
    const unread = unreadIndex(this.messages, this.lastReadId || null);
    const rows = this.messages.slice(this.win.start, this.win.end);
    return html`<div part="viewport" tabindex="0" role="log" aria-label="Messages" @scroll=${() => this.onScroll()}>
      ${this.hasOlder || this.loadingOlder
        ? html`<div part="older">
            ${this.loadingOlder
              ? html`<span role="status">${this.t.loadingOlder}</span>`
              : html`<button type="button" @click=${() => this.emit('chat-load-older', {})}>
                  ${this.t.loadOlder}
                </button>`}
          </div>`
        : nothing}
      <div part="spacer-before"></div>
      ${repeat(
        rows,
        (m) => m.id,
        (m, i) => html`${this.win.start + i === unread && this.lastReadId
            ? html`<div part="divider" role="separator" aria-label=${this.t.unread}>${this.t.unread}</div>`
            : nothing}<div
            part="row"
            data-id=${m.id}
            ?data-highlight=${this.highlight === m.id}
            ${observe(this.observer)}
          >
            ${this.renderRow ? this.renderRow(m) : `${m.role}: ${messageText(m)}`}
          </div>`,
      )}
      <div part="spacer-after"></div>
    </div>`;
  }
}

import { directive, Directive, type PartInfo, PartType } from 'lit/directive.js';
import type { ElementPart } from 'lit';

/** Template a custom history row may return; named so generated wrappers can import it. */
export type WarChatHistoryTemplateResult = TemplateResult;

class ObserveDirective extends Directive {
  private current: Element | null = null;
  constructor(info: PartInfo) {
    super(info);
    if (info.type !== PartType.ELEMENT) throw new Error('observe() only works on elements');
  }
  render(...args: [ResizeObserver | null]) {
    void args;
    return nothing;
  }
  override update(part: ElementPart, [observer]: [ResizeObserver | null]) {
    const el = part.element;
    if (this.current !== el) {
      observer?.observe(el);
      this.current = el;
    }
    return nothing;
  }
}
const observe = directive(ObserveDirective);

/**
 * Search box over the conversation text with next and previous result (CHAT-A09-F10).
 * @tag war-chat-search
 * @attr query - Text to find.
 * @fires war-chat-search-hit - `detail: { hit, index, count }`; the host scrolls to `hit.messageId`.
 * @csspart field - The search input.
 * @csspart count - Result count.
 * @csspart previous - Previous result button.
 * @csspart next - Next result button.
 */
export class WarChatSearch extends WarChatExtra {
  static override styles = [WarChatExtra.styles, extraStyles];
  static override properties = {
    ...WarChatExtra.properties,
    messages: { attribute: false },
    query: { type: String },
    current: { state: true },
  };
  declare messages: ChatMessage[];
  declare query: string;
  declare current: number;

  constructor() {
    super();
    this.messages = [];
    this.query = '';
    this.current = -1;
  }

  get hits(): SearchHit[] {
    return searchMessages(this.messages, this.query);
  }

  step(direction: 1 | -1): void {
    const hits = this.hits;
    if (!hits.length) return;
    this.current = (this.current + direction + hits.length) % hits.length;
    this.emit('chat-search-hit', { hit: hits[this.current], index: this.current, count: hits.length });
  }

  protected override render() {
    const count = this.hits.length;
    return html`<input
        part="field"
        type="search"
        .value=${this.query}
        placeholder=${this.t.searchPlaceholder}
        aria-label=${this.t.searchPlaceholder}
        @input=${(e: Event) => {
          this.query = (e.target as HTMLInputElement).value;
          this.current = -1;
        }}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            this.step(e.shiftKey ? -1 : 1);
          }
        }}
      /><span part="count" role="status" aria-live="polite"
        >${this.query ? this.f(this.t.searchResults, { count }) : ''}</span
      ><button part="previous" type="button" aria-label=${this.t.previousResult} ?disabled=${!count} @click=${() => this.step(-1)}>
        <span aria-hidden="true">&uarr;</span></button
      ><button part="next" type="button" aria-label=${this.t.nextResult} ?disabled=${!count} @click=${() => this.step(1)}>
        <span aria-hidden="true">&darr;</span>
      </button>`;
  }
}

defineWarElement('chat-history', WarChatHistory);
defineWarElement('chat-search', WarChatSearch);

declare global {
  interface HTMLElementTagNameMap {
    'war-chat-history': WarChatHistory;
    'war-chat-search': WarChatSearch;
  }
}
