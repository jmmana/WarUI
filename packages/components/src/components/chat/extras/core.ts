/** Framework-free logic of the WarChat extras. No DOM, no network. */
import { messageText, type ChatMessage } from '../chat-core.js';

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

/** Splits text into sentences for chunked read-aloud so long answers can be stopped quickly. */
export function speechChunks(text: string, max = 200): string[] {
  const plain = text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_`#>]/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
  const sentences = plain.match(/[^.!?\n]+[.!?]*\s*/g) ?? [];
  const out: string[] = [];
  let buffer = '';
  for (const s of sentences) {
    if ((buffer + s).length > max && buffer) {
      out.push(buffer.trim());
      buffer = '';
    }
    buffer += s;
  }
  if (buffer.trim()) out.push(buffer.trim());
  return out;
}

/** Wraps the selected text as a markdown blockquote ready for the composer. */
export function quoteText(selection: string): string {
  const lines = selection.trim().split(/\r?\n/);
  return `${lines.map((l) => `> ${l}`).join('\n')}\n\n`;
}

export type ChatExportFormat = 'markdown' | 'json' | 'text' | 'html';

const escapeHtml = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Serializes a conversation. Reasoning and tool parts are excluded unless `includeReasoning` is set. */
export function exportConversation(
  messages: ChatMessage[],
  format: ChatExportFormat = 'markdown',
  options: { includeReasoning?: boolean; names?: Record<string, string> } = {},
): string {
  const names = { user: 'You', assistant: 'Assistant', system: 'System', ...options.names };
  const body = (m: ChatMessage): string =>
    m.parts
      .map((p) =>
        p.type === 'text'
          ? p.text
          : p.type === 'reasoning' && options.includeReasoning
            ? `(reasoning) ${p.text}`
            : p.type === 'source'
              ? `[${p.title ?? p.url}](${p.url})`
              : '',
      )
      .filter(Boolean)
      .join('\n\n');
  if (format === 'json')
    return JSON.stringify(
      messages.map((m) => ({
        id: m.id,
        role: m.role,
        createdAt: m.createdAt,
        text: messageText(m),
      })),
      null,
      2,
    );
  if (format === 'html')
    return `<article>${messages
      .map(
        (m) =>
          `<section data-role="${m.role}"><h3>${escapeHtml(names[m.role])}</h3><p>${escapeHtml(body(m)).replace(/\n/g, '<br>')}</p></section>`,
      )
      .join('')}</article>`;
  if (format === 'text')
    return messages.map((m) => `${names[m.role]}: ${body(m)}`).join('\n\n');
  return messages.map((m) => `**${names[m.role]}**\n\n${body(m)}`).join('\n\n---\n\n');
}

/* ---------- Attachments (CHAT-A05, CHAT-A08) ---------- */

export interface ChatAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  /** 0 to 1 while uploading; undefined when idle. */
  progress?: number;
  error?: string;
  url?: string;
}

export interface AttachmentRules {
  accept?: string;
  maxSize?: number;
  maxCount?: number;
}

export type AttachmentProblem = 'too-large' | 'wrong-type' | 'too-many';

/** Whether a file name or MIME type matches an `accept` list such as `image/*,.pdf`. */
export function matchesAccept(
  file: { name: string; type: string },
  accept = '',
): boolean {
  const rules = accept
    .split(',')
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean);
  if (!rules.length) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((rule) =>
    rule.startsWith('.')
      ? name.endsWith(rule)
      : rule.endsWith('/*')
        ? type.startsWith(rule.slice(0, -1))
        : type === rule,
  );
}

/** Checks one file against the rules; `existing` is the count already attached. */
export function validateAttachment(
  file: { name: string; size: number; type: string },
  rules: AttachmentRules,
  existing = 0,
): AttachmentProblem | null {
  if (rules.maxCount !== undefined && existing >= rules.maxCount)
    return 'too-many';
  if (!matchesAccept(file, rules.accept)) return 'wrong-type';
  if (rules.maxSize !== undefined && file.size > rules.maxSize)
    return 'too-large';
  return null;
}

/** Formats bytes for a locale (`1.5 MB`). */
export function formatBytes(bytes: number, locale = 'en'): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const number = new Intl.NumberFormat(locale, {
    maximumFractionDigits: unit === 0 ? 0 : 1,
  }).format(value);
  return `${number} ${units[unit]}`;
}

/** Characters left before the limit (negative when over). Counts code points, not UTF-16 units. */
export function charsLeft(text: string, limit: number): number {
  return limit - [...text].length;
}

export interface TriggerMatch {
  trigger: string;
  query: string;
  start: number;
}

/** Finds an active trigger (`/` or `@`) before the caret: it must start a word. */
export function findTrigger(
  text: string,
  caret: number,
  triggers: readonly string[] = ['/', '@'],
): TriggerMatch | null {
  const head = text.slice(0, caret);
  for (let i = head.length - 1; i >= 0; i -= 1) {
    const ch = head[i]!;
    if (/\s/.test(ch)) return null;
    if (triggers.includes(ch) && (i === 0 || /\s/.test(head[i - 1]!)))
      return { trigger: ch, query: head.slice(i + 1), start: i };
  }
  return null;
}

/** Case- and accent-insensitive filter for command or mention menus. */
export function filterMenu<T extends { label: string }>(
  items: readonly T[],
  query: string,
): T[] {
  const fold = (s: string) =>
    s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const q = fold(query);
  return items.filter((i) => fold(i.label).includes(q));
}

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

/* ---------- Reasoning, plans, progress (CHAT-A07) ---------- */

export interface ChatPlanTask {
  id: string;
  label: string;
  state: 'todo' | 'doing' | 'done' | 'error';
  children?: ChatPlanTask[];
}

export function planProgress(tasks: readonly ChatPlanTask[]): {
  done: number;
  total: number;
} {
  let done = 0;
  let total = 0;
  const walk = (list: readonly ChatPlanTask[]) => {
    for (const t of list) {
      if (t.children?.length) walk(t.children);
      else {
        total += 1;
        if (t.state === 'done') done += 1;
      }
    }
  };
  walk(tasks);
  return { done, total };
}

/** Clamps a progress value to 0..1; non-finite values mean "indeterminate" (null). */
export function normalizeProgress(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(Math.max(value, 0), 1)
    : null;
}

/** Compact one-line summary of a reasoning text: first sentence, trimmed. */
export function reasoningSummary(text: string, max = 80): string {
  const first = (text.trim().split(/(?<=[.!?])\s|\n/)[0] ?? '').replace(/[*_`#]/g, '');
  return first.length > max ? `${first.slice(0, max - 1)}…` : first;
}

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

/** FIFO queue of prompts sent while the assistant is busy. */
export function createSendQueue<T = string>() {
  const items: T[] = [];
  return {
    push: (item: T) => items.push(item),
    shift: () => items.shift(),
    clear: () => items.splice(0),
    remove: (index: number) => items.splice(index, 1),
    get length() {
      return items.length;
    },
    peek: () => [...items],
  };
}

export interface StreamMetrics {
  timeToFirstTokenMs: number | null;
  tokens: number;
  tokensPerSecond: number | null;
  durationMs: number;
}

/** Records timing of one stream. Pass `now` in tests. */
export function createStreamMetrics(now: () => number = () => performance.now()) {
  const startedAt = now();
  let first: number | null = null;
  let tokens = 0;
  return {
    token(count = 1) {
      if (first === null) first = now();
      tokens += count;
    },
    snapshot(): StreamMetrics {
      const end = now();
      const generating = first === null ? 0 : end - first;
      return {
        timeToFirstTokenMs: first === null ? null : first - startedAt,
        tokens,
        tokensPerSecond: generating > 0 ? (tokens * 1000) / generating : null,
        durationMs: end - startedAt,
      };
    },
  };
}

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

/* ---------- Formatting (CHAT-A12) ---------- */

/** Relative day label (`Today`, `Yesterday`) or a locale date. */
export function formatChatDate(
  time: number,
  locale = 'en',
  now = Date.now(),
  labels: { today: string; yesterday: string } = { today: 'Today', yesterday: 'Yesterday' },
): string {
  const day = (t: number) => new Date(t).setHours(0, 0, 0, 0);
  const diff = Math.round((day(now) - day(time)) / 86_400_000);
  if (diff === 0) return labels.today;
  if (diff === 1) return labels.yesterday;
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(time);
}

export const formatChatNumber = (n: number, locale = 'en'): string =>
  new Intl.NumberFormat(locale).format(n);

/** Pluggable math renderer (CHAT-A04-F08): the host supplies KaTeX or MathJax; the default shows the source. */
export type ChatMathRenderer = (source: string, display: boolean) => string | Node;
let mathRenderer: ChatMathRenderer | null = null;
export function registerChatMath(renderer: ChatMathRenderer | null): void {
  mathRenderer = renderer;
}
export function renderChatMath(source: string, display = false): string | Node {
  return mathRenderer ? mathRenderer(source, display) : source;
}

/** Pluggable syntax highlighter (CHAT-A04-F05): returns safe text nodes per line, never HTML strings. */
export type ChatHighlighter = (
  code: string,
  language: string,
) => Array<{ text: string; token?: string }> | null;
let highlighter: ChatHighlighter | null = null;
export function registerChatHighlighter(h: ChatHighlighter | null): void {
  highlighter = h;
}
export function highlightChatCode(code: string, language: string) {
  return highlighter?.(code, language) ?? [{ text: code }];
}

/** The catalog of CSS parts and slots of every extra element (CHAT-A12-F03). */
export const warChatPartsCatalog: Record<string, { parts: string[]; slots: string[] }> = {
  'war-chat-edit': { parts: ['field', 'actions', 'save', 'cancel'], slots: [] },
  'war-chat-feedback': { parts: ['up', 'down', 'reason', 'send', 'thanks'], slots: [] },
  'war-chat-branch-picker': { parts: ['previous', 'next', 'label'], slots: [] },
  'war-chat-read-aloud': { parts: ['button'], slots: [] },
  'war-chat-quote': { parts: ['button'], slots: [] },
  'war-chat-export': { parts: ['button'], slots: [] },
  'war-chat-attachments': { parts: ['list', 'chip', 'name', 'remove', 'progress', 'error', 'drop', 'pick'], slots: ['icon'] },
  'war-chat-file-card': { parts: ['icon', 'name', 'meta', 'download'], slots: [] },
  'war-chat-counter': { parts: ['count'], slots: [] },
  'war-chat-voice': { parts: ['button', 'interim'], slots: [] },
  'war-chat-menu': { parts: ['list', 'item', 'empty'], slots: [] },
  'war-chat-image': { parts: ['image', 'placeholder', 'lightbox', 'close'], slots: [] },
  'war-chat-audio': { parts: ['play', 'track', 'time'], slots: [] },
  'war-chat-citations': { parts: ['marker', 'list', 'item'], slots: [] },
  'war-chat-history': { parts: ['viewport', 'row', 'older', 'divider', 'spacer'], slots: ['row'] },
  'war-chat-search': { parts: ['field', 'count', 'previous', 'next'], slots: [] },
  'war-chat-plan': { parts: ['summary', 'task', 'state'], slots: [] },
  'war-chat-progress': { parts: ['track', 'bar', 'label'], slots: [] },
  'war-chat-bubble': { parts: ['bubble', 'tail', 'meta'], slots: ['default', 'meta'] },
  'war-chat-shortcuts': { parts: ['dialog', 'row', 'key'], slots: [] },
  'war-chat-notice': { parts: ['text'], slots: [] },
};
