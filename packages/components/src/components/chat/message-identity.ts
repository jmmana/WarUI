import type { ChatMessage } from './chat-types.js';
import type { WarChatMessages } from './chat-messages.js';
import type { WarChatMessageHost } from './war-chat-message-internals.js';
import { formatChat } from './chat-messages.js';

/** Returns the author, time and accessible label of a message. */
export function getMessageIdentity(
  element: WarChatMessageHost,
  m: ChatMessage,
  t: WarChatMessages,
) {
  const who =
    m.author?.name ??
    { user: t.you, assistant: t.assistant, system: t.system }[m.role];
  const when = m.createdAt
    ? new Date(m.createdAt).toLocaleTimeString(element.locale || undefined, {
        timeStyle: 'short',
      })
    : '';
  const name = element.messageLabel
    ? element.messageLabel(m, t)
    : when
      ? formatChat(t.messageLabel, { author: who, time: when })
      : who;
  return { who, when, name };
}
