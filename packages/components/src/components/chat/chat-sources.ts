import type { ChatMessage, ChatSource, ChatPart } from './chat-types.js';
import { messageText } from './message-normalize.js';

const CITATION = /\[(\d{1,3})\]/g;


/**
 * De-duplicates `source` parts by URL and numbers them in first-citation order
 * (sources never cited follow in part order). `map` turns a marker `[n]` of the
 * original list into the displayed number.
 */
export function buildSources(message: ChatMessage): {
  sources: ChatSource[];
  map: Record<number, number>;
} {
  const raw = message.parts.filter(
    (p): p is Extract<ChatPart, { type: 'source' }> => p.type === 'source',
  );
  const unique: { url: string; title: string }[] = [];
  const indexOf = new Map<string, number>();
  const toUnique: number[] = [];
  for (const p of raw) {
    let i = indexOf.get(p.url);
    if (i === undefined) {
      i = unique.length;
      indexOf.set(p.url, i);
      unique.push({ url: p.url, title: p.title || p.url });
    }
    toUnique.push(i);
  }
  const order: number[] = [];
  const text = messageText(message);
  for (const m of text.matchAll(CITATION)) {
    const u = toUnique[Number(m[1]) - 1];
    if (u !== undefined && !order.includes(u)) order.push(u);
  }
  unique.forEach((_, i) => {
    if (!order.includes(i)) order.push(i);
  });
  const number = new Map(order.map((u, n) => [u, n + 1]));
  const map: Record<number, number> = {};
  toUnique.forEach((u, i) => (map[i + 1] = number.get(u)!));
  const sources = order.map((u, n) => ({ ...unique[u]!, number: n + 1 }));
  return { sources, map };
}
