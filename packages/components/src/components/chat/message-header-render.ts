import { html, nothing } from 'lit';
import type { ChatMessage } from './chat-types.js';
import { formatChat } from './chat-messages.js';
import type { WarChatMessages } from './chat-messages.js';
import type { WarChatMessageHost } from './war-chat-message-internals.js';

/** Renders the avatar, author name and time row. */
export function renderHeader(
  element: WarChatMessageHost,
  m: ChatMessage,
  who: string,
  when: string,
) {
  const showAvatar =
    element.showAvatar === 'all' ||
    (element.showAvatar === 'assistant' && m.role === 'assistant');
  const header =
    showAvatar || element.showName || element.showTime !== 'never'
      ? html`<div part="header">
          ${showAvatar ? element.renderFeature('avatar') : nothing}
          ${element.showName ? html`<strong part="author">${who}</strong>` : nothing}
          ${
            element.showTime !== 'never' && m.createdAt
              ? html`<time
                  part="time"
                  datetime=${new Date(m.createdAt).toISOString()}
                  >${element.formatTime ? element.formatTime(m.createdAt) : when}</time
                >`
              : nothing
          }
        </div>`
      : nothing;
  return header;
}
