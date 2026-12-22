/** The placeholder of a reply that has not started; loads with the first pending message. */
import '../war-chat-typing-indicator.js';
import { html, nothing } from 'lit';
import type { ChatMessage } from '../chat-types.js';
import type { WarChatMessages } from '../chat-messages.js';
import type { WarChatMessageHost } from '../war-chat-message-internals.js';

/** Renders the placeholder shown while a reply has not started. */
export function render(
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
