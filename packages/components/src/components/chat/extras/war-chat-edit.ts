import { WarChatExtra, extraStyles } from './base.js';
import { css, html } from 'lit';

/**
 * Inline editor for a sent user message (CHAT-A06-F04). Enter saves, Escape cancels.
 * @tag war-chat-edit
 * @attr value - Text being edited.
 * @attr message-id - Id of the edited message, echoed in events.
 * @fires war-chat-edit-submit - Cancelable; `detail: { id, text }`.
 * @fires war-chat-edit-cancel - `detail: { id }`.
 * @csspart field - The textarea.
 * @csspart actions - The button row.
 * @csspart save - The save button.
 * @csspart cancel - The cancel button.
 */
export class WarChatEdit extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    extraStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        align-items: stretch;
      }
      textarea {
        font: inherit;
        color: inherit;
        background: var(--war-color-surface);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.375rem);
        padding: var(--war-space-sm, 0.5rem);
        min-block-size: 4rem;
        resize: vertical;
      }
      [part='actions'] {
        display: flex;
        gap: var(--war-space-xs, 0.25rem);
        justify-content: flex-end;
      }
    `,
  ];
  static override properties = {
    ...WarChatExtra.properties,
    value: { type: String },
    messageId: { type: String, attribute: 'message-id' },
  };
  declare value: string;
  declare messageId: string;

  constructor() {
    super();
    this.value = '';
    this.messageId = '';
  }

  /** Moves focus into the field, selecting nothing. */
  focusField(): void {
    this.shadowRoot?.querySelector('textarea')?.focus();
  }

  private submit(): void {
    const text = this.value.trim();
    if (!text) return;
    this.emit('chat-edit-submit', { id: this.messageId, text }, { cancelable: true });
  }

  private cancel(): void {
    this.emit('chat-edit-cancel', { id: this.messageId });
  }

  protected override render() {
    return html`<textarea
        part="field"
        aria-label=${this.t.editLabel}
        .value=${this.value}
        @input=${(e: Event) => {
          this.value = (e.target as HTMLTextAreaElement).value;
        }}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            this.cancel();
          } else if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
            e.preventDefault();
            this.submit();
          }
        }}
      ></textarea>
      <span part="actions"
        ><button part="cancel" type="button" @click=${() => this.cancel()}>
          ${this.t.cancel}</button
        ><button
          part="save"
          type="button"
          ?disabled=${!this.value.trim()}
          @click=${() => this.submit()}
        >
          ${this.t.save}
        </button></span
      >`;
  }
}
