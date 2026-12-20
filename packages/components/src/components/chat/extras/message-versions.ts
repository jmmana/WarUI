import type { ChatMessage } from '../chat-core.js';

/* ---------- Edit, feedback, branches (CHAT-A06) ---------- */

export type ChatFeedbackValue = 'up' | 'down' | null;


/** Toggles a rating: pressing the active rating clears it. */
export function nextFeedback(
  current: ChatFeedbackValue,
  pressed: 'up' | 'down',
): ChatFeedbackValue {
  return current === pressed ? null : pressed;
}


export const feedbackReasons = [
  'inaccurate',
  'unhelpful',
  'unsafe',
  'other',
] as const;


/** Steps through `count` versions without wrapping. */
export function stepVersion(
  index: number,
  count: number,
  direction: 1 | -1,
): number {
  return Math.min(Math.max(index + direction, 0), Math.max(count - 1, 0));
}


/** A message with alternatives: the host stores versions, the picker only selects. */
export interface ChatBranchSet<T = ChatMessage> {
  versions: T[];
  index: number;
}


export function addVersion<T>(set: ChatBranchSet<T>, version: T): ChatBranchSet<T> {
  return { versions: [...set.versions, version], index: set.versions.length };
}


/** Replaces the message text of a user message and drops everything after it (edit and resend). */
export function editAndTruncate(
  messages: ChatMessage[],
  id: string,
  text: string,
): ChatMessage[] {
  const at = messages.findIndex((m) => m.id === id);
  if (at < 0) return messages;
  const original = messages[at]!;
  const edited: ChatMessage = {
    ...original,
    parts: [
      { type: 'text', text },
      ...original.parts.filter((p) => p.type !== 'text'),
    ],
  };
  return [...messages.slice(0, at), edited];
}
