import { WarChatExtra, extraStyles } from './base.js';
import { css, html, nothing } from 'lit';
import { type ChatFeedbackValue, feedbackReasons, nextFeedback } from './core.js';

/**
 * Thumbs up and down with an optional reason (CHAT-A06-F05).
 * @tag war-chat-feedback
 * @attr value - `up`, `down` or empty.
 * @attr message-id - Id of the rated message.
 * @attr ask-reason - Ask for a reason after a thumbs down.
 * @fires war-chat-feedback - `detail: { id, value, reason? }`.
 * @csspart up - Thumbs up button.
 * @csspart down - Thumbs down button.
 * @csspart reason - The reason group.
 * @csspart send - Send reason button.
 * @csspart thanks - Confirmation text.
 */
export class WarChatFeedback extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    extraStyles,
    css`
      [part='reason'] {
        display: inline-flex;
        gap: var(--war-space-xs, 0.25rem);
      }
    `,
  ];
  static override properties = {
    ...WarChatExtra.properties,
    value: { reflect: true },
    messageId: { type: String, attribute: 'message-id' },
    askReason: { type: Boolean, attribute: 'ask-reason' },
    reasons: { attribute: false },
    sent: { state: true },
    choosing: { state: true },
  };
  declare value: ChatFeedbackValue | '';
  declare messageId: string;
  declare askReason: boolean;
  declare reasons: readonly string[];
  declare sent: boolean;
  declare choosing: boolean;

  constructor() {
    super();
    this.value = '';
    this.messageId = '';
    this.askReason = false;
    this.reasons = feedbackReasons;
    this.sent = false;
    this.choosing = false;
  }

  private press(which: 'up' | 'down'): void {
    const next = nextFeedback(this.value || null, which);
    this.value = next ?? '';
    this.sent = false;
    this.choosing = which === 'down' && next === 'down' && this.askReason;
    if (!this.choosing)
      this.emit('chat-feedback', { id: this.messageId, value: next });
  }

  private reason(reason: string): void {
    this.emit('chat-feedback', {
      id: this.messageId,
      value: 'down',
      reason,
    });
    this.choosing = false;
    this.sent = true;
  }

  protected override render() {
    return html`<button
        part="up"
        type="button"
        aria-pressed=${this.value === 'up' ? 'true' : 'false'}
        aria-label=${this.t.goodResponse}
        @click=${() => this.press('up')}
      >
        <span aria-hidden="true">+1</span></button
      ><button
        part="down"
        type="button"
        aria-pressed=${this.value === 'down' ? 'true' : 'false'}
        aria-label=${this.t.badResponse}
        @click=${() => this.press('down')}
      >
        <span aria-hidden="true">-1</span>
      </button>
      ${this.choosing
        ? html`<span part="reason" role="group" aria-label=${this.t.feedbackReason}
            >${this.reasons.map(
              (r) =>
                html`<button type="button" @click=${() => this.reason(r)}>
                  ${r}
                </button>`,
            )}</span
          >`
        : nothing}
      <span part="thanks" role="status" aria-live="polite"
        >${this.sent ? this.t.feedbackThanks : ''}</span
      >`;
  }
}
