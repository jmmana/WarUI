import { html, nothing } from 'lit';
import type { ChatMessage } from './chat-types.js';
import type { WarChatMessages } from './chat-messages.js';
import type { WarChatMessageHost } from './war-chat-message-internals.js';
import { handleRetry } from './message-gestures.js';

/**
 * Renders the error text and the retry button. It stays in the first load: a
 * reply often fails because the network is down, so a chunk may never arrive.
 */
export function renderError(
  element: WarChatMessageHost,
  m: ChatMessage,
  t: WarChatMessages,
) {
  return html`<div part="error" role="alert">
    <span>${m.error ?? t.errorFallback}</span>
    ${
      m.recoverable === undefined || m.recoverable
        ? html`<button
            part="retry"
            type="button"
            @click=${() => handleRetry(element)}
          >
            ${t.retry}
          </button>`
        : nothing
    }
  </div>`;
}
