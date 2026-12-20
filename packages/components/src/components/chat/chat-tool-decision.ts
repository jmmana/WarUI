import type { WarChatHost } from './war-chat-internals.js';
import { getMessageById, setMessage } from './chat-message-updates.js';

/** Handles an approve or deny event of a tool call. */
export function handleToolDecision(
  element: WarChatHost,
  event: Event,
  approved: boolean,
) {
  const { messageId, toolCallId } = (
    event as CustomEvent<{ messageId: string; toolCallId: string }>
  ).detail;
  queueMicrotask(() => {
    if (event.defaultPrevented) return;
    const m = getMessageById(element, messageId);
    if (!m) return;
    setMessage(element, messageId, {
      ...m,
      parts: m.parts.map((p) =>
        p.type === 'tool' && p.id === toolCallId
          ? { ...p, state: approved ? 'running' : 'denied', approved }
          : p,
      ),
    });
  });
}
