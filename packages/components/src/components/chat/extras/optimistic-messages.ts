import type { ChatMessage } from '../chat-core.js';

/** Marks a user message as optimistically sent; the host clears it on acknowledgement. */
export function optimisticMessage(id: string, text: string): ChatMessage {
  return {
    id,
    role: 'user',
    status: 'pending',
    parts: [{ type: 'text', text }],
    createdAt: Date.now(),
    meta: { optimistic: true },
  };
}


/** Reconciles the optimistic copy with the confirmed message (same position, new id). */
export function confirmOptimistic(
  messages: readonly ChatMessage[],
  optimisticId: string,
  confirmed: ChatMessage,
): ChatMessage[] {
  return messages.map((m) => (m.id === optimisticId ? confirmed : m));
}
