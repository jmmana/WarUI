import { WarChatExtra, extraStyles } from './base.js';
import { css, html, nothing, type TemplateResult } from 'lit';
import { type ChatMessage, messageText } from '../chat-core.js';
import { createScrollStore, renderBudget, virtualWindow, unreadIndex } from './core.js';
import { repeat } from 'lit/directives/repeat.js';
import type { WarChatHistoryTemplateResult } from './history-types.js';
import { HISTORY_STYLES } from './history-styles.js';
import { observe } from './history-observe.js';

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
    HISTORY_STYLES,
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
