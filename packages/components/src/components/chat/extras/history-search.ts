import { type ChatMessage, messageText } from '../chat-core.js';

export interface SearchHit {
  messageId: string;
  index: number;
  start: number;
  end: number;
}


/** Finds every case- and accent-insensitive occurrence of `query` in the message texts. */
export function searchMessages(
  messages: readonly ChatMessage[],
  query: string,
): SearchHit[] {
  const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const q = fold(query.trim());
  if (!q) return [];
  const hits: SearchHit[] = [];
  messages.forEach((m, index) => {
    const folded = fold(messageText(m));
    let at = folded.indexOf(q);
    while (at >= 0) {
      hits.push({ messageId: m.id, index, start: at, end: at + q.length });
      at = folded.indexOf(q, at + q.length);
    }
  });
  return hits;
}
