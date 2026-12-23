import type { WarChatHost } from './war-chat-internals.js';
import { html, nothing } from 'lit';
import { type WarChatMessages, formatChat } from './chat-messages.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { chatIcons } from './chat-icons.js';

/** Renders the polite and assertive live regions of the chat. */
export function renderLiveRegions(element: WarChatHost) {
  return html`<div
      part="live-polite"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      ${element.polite}
    </div>
    <div
      part="live-assertive"
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      ${element.assertive}
    </div>`;
}

export function renderScrollButton(element: WarChatHost, t: WarChatMessages) {
  return html`<slot
    name="scroll-button"
    @click=${() => element.scrollToBottom()}
    ><button
      type="button"
      part="scroll-button"
      aria-label=${element.newCount > 0 ? `${t.scrollToBottom}, ${formatChat(t.newMessages, { count: element.newCount }, element.locale || 'en')}` : t.scrollToBottom}
    >
      <span part="scroll-icon" aria-hidden="true"
        >${unsafeHTML(chatIcons.down)}</span
      >
      ${
        element.newCount > 0
          ? html`<span part="badge"
              >${formatChat(t.newMessages, { count: element.newCount }, element.locale || 'en')}</span
            >`
          : element.growing
            ? html`<span
                part="badge-dot"
                role="img"
                aria-label=${t.newContent}
              ></span>`
            : nothing
      }
    </button></slot
  >`;
}
