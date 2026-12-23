import { WarChatExtra, extraStyles } from './base.js';
import { css, nothing, html } from 'lit';
import { charsLeft } from './core.js';

/**
 * Character counter with a hard limit (CHAT-A05-F08). Announces only when the limit is crossed.
 * @tag war-chat-counter
 * @attr value - Current text.
 * @attr limit - Maximum characters (code points).
 * @attr warn-at - Characters left at which the counter turns to a warning.
 * @csspart count - The counter text.
 */
export class WarChatCounter extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    extraStyles,
    css`
      :host([state='warning']) [part='count'] {
        color: var(--war-color-warning);
      }
      :host([state='over']) [part='count'] {
        color: var(--war-color-error);
        font-weight: var(--war-font-weight-bold, 700);
      }
    `,
  ];
  static override properties = {
    ...WarChatExtra.properties,
    value: { type: String },
    limit: { type: Number },
    warnAt: { type: Number, attribute: 'warn-at' },
    state: { reflect: true },
  };
  declare value: string;
  declare limit: number;
  declare warnAt: number;
  declare state: 'ok' | 'warning' | 'over';

  constructor() {
    super();
    this.value = '';
    this.limit = 0;
    this.warnAt = 20;
    this.state = 'ok';
  }

  protected override willUpdate(): void {
    const left = this.limit ? charsLeft(this.value, this.limit) : Infinity;
    this.state = left < 0 ? 'over' : left <= this.warnAt ? 'warning' : 'ok';
  }

  protected override render() {
    if (!this.limit) return nothing;
    const left = charsLeft(this.value, this.limit);
    const text =
      left < 0
        ? this.f(this.t.overLimit, { count: -left })
        : this.f(this.t.charsLeft, { count: left });
    return html`<span part="count">${this.state === 'ok' ? left : text}</span
      ><span role="status" aria-live="polite" class="sr-only"
        >${this.state === 'ok' ? '' : text}</span
      >`;
  }
}
