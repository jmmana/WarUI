import { type WarChatMessages, chatMessages } from './chat-messages.js';
import type { WarChatMarkdownHost } from './war-chat-markdown-internals.js';

/** Returns the localized strings of the markdown view. */
export function getMarkdownStrings(element: WarChatMarkdownHost): WarChatMessages {
    return chatMessages(
      element.locale || element.ownerDocument.documentElement.lang || 'en',
      element.strings,
    );
  }
