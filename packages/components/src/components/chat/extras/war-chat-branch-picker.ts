import { WarChatExtra, extraStyles } from './base.js';
import { stepVersion } from './core.js';
import { nothing, html } from 'lit';

/**
 * Previous and next buttons for the versions of one message (CHAT-A06-F06).
 * @tag war-chat-branch-picker
 * @attr index - Zero-based selected version.
 * @attr count - Number of versions.
 * @fires war-chat-branch - `detail: { index, count }`.
 * @csspart previous - Previous button.
 * @csspart next - Next button.
 * @csspart label - The "2 / 3" label.
 */
export class WarChatBranchPicker extends WarChatExtra {
  static override styles = [WarChatExtra.styles, extraStyles];
  static override properties = {
    ...WarChatExtra.properties,
    index: { type: Number, reflect: true },
    count: { type: Number, reflect: true },
  };
  declare index: number;
  declare count: number;

  constructor() {
    super();
    this.index = 0;
    this.count = 1;
  }

  private go(direction: 1 | -1): void {
    const next = stepVersion(this.index, this.count, direction);
    if (next === this.index) return;
    this.index = next;
    this.emit('chat-branch', { index: next, count: this.count });
  }

  protected override render() {
    if (this.count < 2) return nothing;
    return html`<button
        part="previous"
        type="button"
        aria-label=${this.t.previousVersion}
        ?disabled=${this.index <= 0}
        @click=${() => this.go(-1)}
      >
        <span aria-hidden="true">&lsaquo;</span></button
      ><span part="label" role="status" aria-live="polite"
        aria-label=${this.f(this.t.versionOf, { index: this.index + 1, count: this.count })}
        >${this.index + 1} / ${this.count}</span
      ><button
        part="next"
        type="button"
        aria-label=${this.t.nextVersion}
        ?disabled=${this.index >= this.count - 1}
        @click=${() => this.go(1)}
      >
        <span aria-hidden="true">&rsaquo;</span>
      </button>`;
  }
}
