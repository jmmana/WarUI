/** The error block, cut-off note and follow-ups of a finished or failed reply. */
import { html, nothing } from 'lit';
import type { ChatMessage } from '../chat-types.js';
import type { WarChatMessages } from '../chat-messages.js';
import type { WarChatMessageHost } from '../war-chat-message-internals.js';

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
        ? html`<button part="retry" type="button" @click=${() => handleReplyRetry(element)}>
            ${t.retry}
          </button>`
        : nothing
    }
  </div>`;
}

/** Requests a retry of the message. */
function handleReplyRetry(element: WarChatMessageHost) {
  if (element.message) element.emit('chat-retry', { id: element.message.id });
}

/** Renders the note shown when a reply was stopped or cut off. */
function renderCutOff(
  element: WarChatMessageHost,
  m: ChatMessage,
  t: WarChatMessages,
) {
  const cutOff =
    m.finishReason === 'length' &&
    m.status !== 'streaming' &&
    m.status !== 'pending';
  const note =
    cutOff || m.status === 'stopped'
      ? html`<div part="cut-off">
          <span>${cutOff ? t.cutOff : t.stopped}</span>
          ${
            m.role === 'assistant' && !element.readonly
              ? html`<button
                  type="button"
                  part="continue"
                  @click=${() => element.emit('chat-continue', { id: m.id })}
                >
                  ${t.continue}
                </button>`
              : nothing
          }
        </div>`
      : nothing;
  return note;
}

/** Renders the follow-up suggestion buttons. */
function renderFollowUps(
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
