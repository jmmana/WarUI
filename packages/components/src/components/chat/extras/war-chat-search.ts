import { WarChatExtra, extraStyles } from './base.js';
import type { ChatMessage } from '../chat-core.js';
import { type SearchHit, searchMessages } from './core.js';
import { html } from 'lit';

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
