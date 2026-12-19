import { html, nothing } from 'lit';
import type { ChatMessage } from './chat-types.js';
import type { WarChatMessages } from './chat-messages.js';
import type { WarChatMessageHost } from './war-chat-message-internals.js';

/** Renders the follow-up suggestion buttons. */
export function renderFollowUps(
  element: WarChatMessageHost,
  m: ChatMessage,
  t: WarChatMessages,
) {
  const followUps =
    element.showFollowUps && m.followUps?.length && m.status === 'complete'
      ? html`<div part="follow-ups" role="group" aria-label=${t.followUps}>
          ${m.followUps.map(
            (q) =>
              html`<button
                type="button"
                part="follow-up"
                @click=${() => element.emit('chat-suggestion-select', { text: q, source: 'follow-up' }, { cancelable: true })}
              >
                ${q}
              </button>`,
          )}
        </div>`
      : nothing;
  return followUps;
}
