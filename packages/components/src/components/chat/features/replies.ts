/** The error block, cut-off note and follow-ups of a finished or failed reply. */
import { html, nothing } from 'lit';
import type { ChatMessage } from '../chat-types.js';
import type { WarChatMessages } from '../chat-messages.js';
import type { WarChatMessageHost } from '../war-chat-message-internals.js';
import { handleRetry } from '../message-gestures.js';
import { renderCutOff, renderFollowUps } from '../message-notices-render.js';

/** Renders one of the reply notices. */
export function render(
  element: WarChatMessageHost,
  kind: 'error' | 'cut-off' | 'follow-ups',
  m: ChatMessage,
  t: WarChatMessages,
) {
  if (kind === 'error') return renderError(element, m, t);
  return kind === 'cut-off'
    ? renderCutOff(element, m, t)
    : renderFollowUps(element, m, t);
}

/** Renders the error text and the retry button. */
function renderError(
  element: WarChatMessageHost,
  m: ChatMessage,
  t: WarChatMessages,
) {
  return html`<div part="error" role="alert">
    <span>${m.error ?? t.errorFallback}</span>
    ${
      m.recoverable === undefined || m.recoverable
        ? html`<button part="retry" type="button" @click=${() => handleRetry(element)}>
            ${t.retry}
          </button>`
        : nothing
    }
  </div>`;
}
