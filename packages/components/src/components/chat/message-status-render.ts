import { html, nothing } from 'lit';
import type { ChatMessage } from './chat-types.js';
import type { WarChatMessages } from './chat-messages.js';
import type { WarChatMessageHost } from './war-chat-message-internals.js';

/** Renders the placeholder shown while a reply has not started. */
export function renderWaiting(
  element: WarChatMessageHost,
  m: ChatMessage,
  t: WarChatMessages,
  delayed: unknown,
) {
  const waiting =
    m.status === 'pending' && m.parts.length === 0 && !delayed
      ? element.waiting === 'skeleton'
        ? html`<war-skeleton
            part="skeleton"
            loading
            variant="text"
            lines="3"
          ></war-skeleton>`
        : element.waiting === 'thinking'
          ? html`<span part="thinking" role="status"
              ><span>${t.thinking}</span>${
                element.elapsed >= 1
                  ? html`<span aria-hidden="true"
                      >·
                      ${t.seconds.replace('{n}', String(element.elapsed))}</span
                    >`
                  : nothing
              }</span
            >`
          : html`<span part="indicator-slot"
              ><slot name="indicator"
                ><war-chat-typing-indicator
                  .motion=${element.motion}
                  .locale=${element.locale}
                  .label=${t.typing}
                  .variant=${element.indicator}
                ></war-chat-typing-indicator></slot
            ></span>`
      : nothing;
  return waiting;
}

/** Renders the note shown when a reply was stopped or cut off. */
export function renderCutOff(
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

/** Renders the typing caret of a streaming text reply. */
export function renderCaret(element: WarChatMessageHost, m: ChatMessage) {
  const caret =
    element.caret &&
    m.status === 'streaming' &&
    m.parts.some((p) => p.type === 'text')
      ? html`<span part="caret" aria-hidden="true"></span>`
      : nothing;
  return caret;
}
