import type { ChatMessage } from '../chat-core.js';

/* ---------- Scrolling, history, performance (CHAT-A09) ---------- */

export interface VirtualWindow {
  start: number;
  end: number;
  before: number;
  after: number;
}


/** Computes which rows to render. Unmeasured rows use `estimate`. */
export function virtualWindow(
  heights: ReadonlyArray<number | undefined>,
  scrollTop: number,
  viewport: number,
  options: { estimate?: number; overscan?: number } = {},
): VirtualWindow {
  const estimate = options.estimate ?? 80;
  const overscan = options.overscan ?? 3;
  const h = (i: number) => heights[i] ?? estimate;
  let top = 0;
  let first = 0;
  while (first < heights.length && top + h(first) <= scrollTop) {
    top += h(first);
    first += 1;
  }
  let last = first;
  let bottom = top;
  while (last < heights.length && bottom < scrollTop + viewport) {
    bottom += h(last);
    last += 1;
  }
  const start = Math.max(first - overscan, 0);
  const end = Math.min(last + overscan, heights.length);
  let before = 0;
  for (let i = 0; i < start; i += 1) before += h(i);
  let after = 0;
  for (let i = end; i < heights.length; i += 1) after += h(i);
  return { start, end, before, after };
}


/** Index of the first unread message, or -1. Unread = after `lastReadId`, not authored by the user. */
export function unreadIndex(
  messages: readonly ChatMessage[],
  lastReadId: string | null,
): number {
  const read = lastReadId
    ? messages.findIndex((m) => m.id === lastReadId)
    : -1;
  for (let i = read + 1; i < messages.length; i += 1)
    if (messages[i]!.role !== 'user') return i;
  return -1;
}


/** Remembers a scroll position per conversation, in memory or in any Storage. */
export function createScrollStore(
  storage: Pick<Storage, 'getItem' | 'setItem'> | null = null,
) {
  const memory = new Map<string, { top: number; anchorId?: string }>();
  return {
    save(key: string, value: { top: number; anchorId?: string }) {
      memory.set(key, value);
      try {
        storage?.setItem(`war-chat-scroll:${key}`, JSON.stringify(value));
      } catch {
        /* storage full or blocked: memory still works */
      }
    },
    load(key: string): { top: number; anchorId?: string } | null {
      const cached = memory.get(key);
      if (cached) return cached;
      try {
        const raw = storage?.getItem(`war-chat-scroll:${key}`);
        return raw ? (JSON.parse(raw) as { top: number; anchorId?: string }) : null;
      } catch {
        return null;
      }
    },
  };
}


/** Render budget check for long conversations: how many rows stayed mounted vs. total. */
export function renderBudget(total: number, mounted: number, limit = 60) {
  return { total, mounted, withinBudget: mounted <= limit };
}
