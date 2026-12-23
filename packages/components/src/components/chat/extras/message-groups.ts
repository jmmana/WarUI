import type { ChatMessage } from '../chat-core.js';

/* ---------- Conversation structure (CHAT-A01, A02, A03) ---------- */

export interface MessageGroup {
  role: ChatMessage['role'];
  messages: ChatMessage[];
}


/** Groups consecutive messages of the same role within `windowMs`. System messages never group. */
export function groupMessages(
  messages: readonly ChatMessage[],
  windowMs = 5 * 60 * 1000,
): MessageGroup[] {
  const groups: MessageGroup[] = [];
  for (const m of messages) {
    const last = groups[groups.length - 1];
    const prev = last?.messages[last.messages.length - 1];
    const close =
      !m.createdAt ||
      !prev?.createdAt ||
      Math.abs(m.createdAt - prev.createdAt) <= windowMs;
    if (last && last.role === m.role && m.role !== 'system' && close)
      last.messages.push(m);
    else groups.push({ role: m.role, messages: [m] });
  }
  return groups;
}


/** A system notice row (`meta.notice`) such as "Model changed" or "Conversation resumed". */
export function systemNotice(id: string, text: string, kind = 'info'): ChatMessage {
  return {
    id,
    role: 'system',
    status: 'complete',
    parts: [{ type: 'text', text }],
    meta: { notice: kind },
  };
}
