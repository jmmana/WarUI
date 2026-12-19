import { WarChatExtra } from './base.js';
import { css, html, nothing } from 'lit';
import { type ChatMessage, messageText } from '../chat-core.js';
import { groupMessages, formatChatDate } from './core.js';

/**
 * Plain transcript with grouping of consecutive messages, day separators and system notices
 * (CHAT-A01-F07, CHAT-A01-F09).
 * @tag war-chat-transcript
 * @attr group-window - Minutes within which same-role messages group.
 * @csspart group - One group.
 * @csspart message - One message.
 * @csspart day - Day separator.
 * @csspart notice - System notice row.
 */
export class WarChatTranscript extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-md, 1rem);
      }
      [part='group'] {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-2xs, 0.125rem);
      }
      [part='notice'],
      [part='day'] {
        text-align: center;
        color: var(--war-color-on-surface-muted);
        font-size: var(--war-font-size-sm, 0.875rem);
      }
    `,
  ];
  static override properties = { ...WarChatExtra.properties, messages: { attribute: false }, groupWindow: { type: Number, attribute: 'group-window' } };
  declare messages: ChatMessage[];
  declare groupWindow: number;

  constructor() {
    super();
    this.messages = [];
    this.groupWindow = 5;
  }

  protected override render() {
    let day = '';
    return html`${groupMessages(this.messages, this.groupWindow * 60_000).map((g) => {
      const first = g.messages[0]!;
      const label = first.createdAt ? formatChatDate(first.createdAt, this.tongue, Date.now(), { today: this.t.today, yesterday: this.t.yesterday }) : '';
      const sep = label && label !== day ? ((day = label), html`<div part="day">${label}</div>`) : nothing;
      if (g.role === 'system')
        return html`${sep}<div part="notice" role="status" aria-label=${this.t.systemNotice}>${messageText(first)}</div>`;
      return html`${sep}<div part="group" data-role=${g.role}>
        ${g.messages.map((m) => html`<war-chat-bubble part="message" role-kind=${m.role} ?tail=${m === g.messages[g.messages.length - 1]}>${messageText(m)}</war-chat-bubble>`)}
      </div>`;
    })}`;
  }
}
