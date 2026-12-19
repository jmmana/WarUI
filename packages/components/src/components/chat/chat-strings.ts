import { type WarChatMessages, chatMessages } from './chat-messages.js';
import type { WarChatHost } from './war-chat-internals.js';

/** Returns the localized strings of the chat. */
export function getChatStrings(element: WarChatHost): WarChatMessages {
  return chatMessages(
    element.locale || element.ownerDocument.documentElement.lang || 'en',
    element.strings,
  );
}
