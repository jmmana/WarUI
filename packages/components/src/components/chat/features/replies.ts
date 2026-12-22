/** The cut-off note and follow-ups of a finished reply. */
import type { ChatMessage } from '../chat-types.js';
import type { WarChatMessages } from '../chat-messages.js';
import type { WarChatMessageHost } from '../war-chat-message-internals.js';
import { renderCutOff, renderFollowUps } from '../message-notices-render.js';

/** Renders one of the reply notices. */
export function render(
  element: WarChatMessageHost,
  kind: 'cut-off' | 'follow-ups',
  m: ChatMessage,
  t: WarChatMessages,
) {
  return kind === 'cut-off'
    ? renderCutOff(element, m, t)
    : renderFollowUps(element, m, t);
}
