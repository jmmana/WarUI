import { WarChatExtra } from './base.js';
import { formatChatDate, formatBytes, formatChatNumber } from './core.js';
import { html, nothing } from 'lit';

/**
 * Locale-aware value formatter for dates, numbers and sizes (CHAT-A12-F09).
 * @tag war-chat-format
 * @attr kind - `date`, `number` or `bytes`.
 * @attr value - The value (epoch milliseconds for dates).
 */
export class WarChatFormat extends WarChatExtra {
  static override styles = [WarChatExtra.styles];
  static override properties = { ...WarChatExtra.properties, kind: { type: String }, value: { type: Number } };
  declare kind: 'date' | 'number' | 'bytes';
  declare value: number;

  constructor() {
    super();
    this.kind = 'number';
    this.value = 0;
  }

  protected override render() {
    const l = this.tongue;
    const text =
      this.kind === 'date'
        ? formatChatDate(this.value, l, Date.now(), { today: this.t.today, yesterday: this.t.yesterday })
        : this.kind === 'bytes'
          ? formatBytes(this.value, l)
          : formatChatNumber(this.value, l);
    return html`<time datetime=${this.kind === 'date' ? new Date(this.value).toISOString() : nothing}>${text}</time>`;
  }
}
