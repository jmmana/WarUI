import type {
  ChatPart,
  ChatMessage,
  ChatRole,
  ChatStatus,
} from './chat-types.js';
import { partTypes, roles, chatStatuses } from './chat-vocabulary.js';

/** Keeps only well-formed parts; unknown part types are dropped, never rendered. */
export function normalizeParts(parts: unknown): ChatPart[] {
  if (typeof parts === 'string')
    return parts ? [{ type: 'text', text: parts }] : [];
  if (!Array.isArray(parts)) return [];
  return parts.filter(
    (part): part is ChatPart =>
      !!part &&
      typeof part === 'object' &&
      partTypes.includes((part as { type?: string }).type ?? '') &&
      (((part as { type: string }).type !== 'text' &&
        (part as { type: string }).type !== 'reasoning') ||
        typeof (part as { text?: unknown }).text === 'string'),
  );
}

/** Fills defaults so any host object becomes a safe message. Returns null without an id. */
export function normalizeMessage(raw: unknown): ChatMessage | null {
  if (!raw || typeof raw !== 'object') return null;
  const m = raw as Partial<ChatMessage> & { text?: string };
  if (typeof m.id !== 'string' || !m.id) return null;
  return {
    ...m,
    id: m.id,
    role: roles.includes(m.role as ChatRole)
      ? (m.role as ChatRole)
      : 'assistant',
    parts: normalizeParts(m.parts ?? m.text),
    status: chatStatuses.includes(m.status as ChatStatus)
      ? (m.status as ChatStatus)
      : 'complete',
  };
}

/** Concatenated text of all `text` parts. */
export function messageText(message: ChatMessage): string {
  return message.parts.map((p) => (p.type === 'text' ? p.text : '')).join('');
}

export function appendText(
  parts: ChatPart[],
  type: 'text' | 'reasoning',
  text: string,
): ChatPart[] {
  const last = parts[parts.length - 1];
  if (last && last.type === type && !(last.type === 'reasoning' && last.done))
    return [...parts.slice(0, -1), { ...last, text: last.text + text }];
  return [
    ...parts,
    type === 'text' ? { type, text } : { type, text, done: false },
  ];
}

const normalized = new WeakMap<object, ChatMessage | null>();

/** `normalizeMessage` with a per-object cache, so unchanged messages keep their identity and skip re-rendering. */
export function normalizeMessageCached(raw: unknown): ChatMessage | null {
  if (!raw || typeof raw !== 'object') return null;
  if (normalized.has(raw)) return normalized.get(raw) ?? null;
  const value = normalizeMessage(raw);
  normalized.set(raw, value);
  return value;
}

/** Local calendar day of a timestamp, as `YYYY-M-D`. */
export function dayKey(time: number): string {
  const d = new Date(time);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}
