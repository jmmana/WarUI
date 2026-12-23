import { WarChatExtra, extraStyles } from './base.js';
import { css, nothing, html } from 'lit';

/**
 * Queue of prompts typed while the assistant is busy (CHAT-A03-F08).
 * @tag war-chat-queue
 * @fires war-chat-queue-remove - `detail: { index }`.
 * @csspart item - One queued prompt.
 */
export class WarChatQueue extends WarChatExtra {
  static override styles = [WarChatExtra.styles, extraStyles, css`:host { display: block; }`];
  static override properties = { ...WarChatExtra.properties, items: { attribute: false } };
  declare items: string[];

  constructor() {
    super();
    this.items = [];
  }

  protected override render() {
    if (!this.items.length) return nothing;
    return html`<ol aria-label=${this.t.queued}>
      ${this.items.map(
        (text, index) => html`<li part="item">${text}
          <button type="button" aria-label=${this.f(this.t.removeFile, { name: text })} @click=${() => this.emit('chat-queue-remove', { index })}><span aria-hidden="true">&times;</span></button></li>`,
      )}
    </ol>`;
  }
}
