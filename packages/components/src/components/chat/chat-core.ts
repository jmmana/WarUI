/** Framework-free conversation model and stream reducer for WarChat. No DOM, no network. */

export type ChatRole = 'user' | 'assistant' | 'system';
export type ChatStatus =
  'pending' | 'streaming' | 'complete' | 'stopped' | 'error';

export type ChatPart =
  | { type: 'text'; text: string }
  | { type: 'reasoning'; text: string; done?: boolean }
  | {
      type: 'tool';
      id?: string;
      name: string;
      input?: unknown;
      output?: unknown;
      state:
        | 'pending'
        | 'running'
        | 'done'
        | 'error'
        | 'approval-requested'
        | 'denied';
      /** Set by the host after the reader decided. */
      approved?: boolean;
    }
  | { type: 'source'; url: string; title?: string }
  | { type: 'file'; name: string; url?: string; mime?: string }
  | { type: 'custom'; kind: string; id?: string; data?: unknown }
  | {
      type: 'step';
      id?: string;
      label: string;
      status: WarChatStepStatus;
      detail?: string;
      startedAt?: number;
      endedAt?: number;
      /** Sub-agent that ran the step (CHAT-A07-F09). */
      agent?: string;
      /** Child steps of a sub-agent; the status is derived from them when a child has none. */
      children?: ChatStepNode[];
    };

/** A nested step (CHAT-A07-F09); `status` is derived from the children when unset. */
export interface ChatStepNode {
  id?: string;
  label: string;
  status?: WarChatStepStatus;
  detail?: string;
  agent?: string;
  parentId?: string;
  startedAt?: number;
  endedAt?: number;
  children?: ChatStepNode[];
}

export type WarChatStepStatus = 'running' | 'done' | 'warning' | 'error';
export const stepStatuses: readonly WarChatStepStatus[] = [
  'running',
  'done',
  'warning',
  'error',
];

export interface ChatMessage {
  id: string;
  role: ChatRole;
  parts: ChatPart[];
  status: ChatStatus;
  createdAt?: number;
  author?: { name?: string; avatar?: string };
  /** Human-readable reason shown when `status` is `error`. */
  error?: string;
  /** Machine-readable error code (from the `error` chunk). */
  errorCode?: string;
  /** When set, Retry is shown only if this is true (CHAT-A03-F06). Unset keeps the legacy always-retry behaviour. */
  recoverable?: boolean;
  /** Why generation ended (`stop`, `length`, `content-filter`, ...); `length` shows the cut-off note and the Continue action. */
  finishReason?: string;
  /** Suggested next questions, shown under the last finished answer. */
  followUps?: string[];
  meta?: Record<string, unknown>;
}

export type ChatChunk =
  | { type: 'text-delta'; text: string }
  /** Replaces the accumulated text (final answer after streamed deltas). */
  | { type: 'text'; text: string; replace?: boolean }
  /** Creates or replaces a `custom` part by `id`; rendered through `partRenderers[partType]`. */
  | { type: 'data'; partType: string; id: string; data?: unknown }
  | { type: 'reasoning-delta'; text: string }
  | { type: 'reasoning-end' }
  | { type: 'tool-call'; id?: string; name: string; input?: unknown }
  | {
      type: 'tool-result';
      id?: string;
      name?: string;
      output?: unknown;
      error?: boolean;
    }
  | { type: 'source'; url: string; title?: string }
  | { type: 'file'; name: string; url?: string; mime?: string }
  | {
      type: 'activity';
      label: string;
      /** With an id, later chunks update the same step. */
      id?: string;
      status?: WarChatStepStatus;
      detail?: string;
    }
  | {
      type: 'error';
      message: string;
      code?: string;
      recoverable?: boolean;
    }
  | { type: 'finish'; status?: 'complete' | 'stopped' };

export const chatStatuses: readonly ChatStatus[] = [
  'pending',
  'streaming',
  'complete',
  'stopped',
  'error',
];
const roles: readonly ChatRole[] = ['user', 'assistant', 'system'];
const partTypes = [
  'text',
  'reasoning',
  'tool',
  'source',
  'file',
  'custom',
  'step',
];

/** Whether a status is final (no more deltas are accepted). */
export const isFinalStatus = (status: ChatStatus): boolean =>
  status === 'complete' || status === 'stopped' || status === 'error';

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

function appendText(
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

type StepPart = Extract<ChatPart, { type: 'step' }>;

export interface WarChatStepsSummary {
  total: number;
  running: number;
  done: number;
  warning: number;
  error: number;
  /** Milliseconds between the first start and the last end, or 0 while unknown. */
  durationMs: number;
}

/** Counts steps per status and the total duration (CHAT-A07-F05). */
export function summarizeSteps(
  steps: readonly StepPart[],
): WarChatStepsSummary {
  const out: WarChatStepsSummary = {
    total: steps.length,
    running: 0,
    done: 0,
    warning: 0,
    error: 0,
    durationMs: 0,
  };
  let start = Infinity;
  let end = 0;
  for (const s of steps) {
    out[s.status]++;
    if (s.startedAt !== undefined) start = Math.min(start, s.startedAt);
    if (s.endedAt !== undefined) end = Math.max(end, s.endedAt);
  }
  if (Number.isFinite(start) && end >= start) out.durationMs = end - start;
  return out;
}

/** Pure reducer: applies one typed chunk to a message and returns a new message. */
export function applyChunk(
  message: ChatMessage,
  chunk: ChatChunk,
): ChatMessage {
  if (isFinalStatus(message.status)) return message;
  const live: ChatMessage =
    message.status === 'pending'
      ? { ...message, status: 'streaming' }
      : message;
  switch (chunk.type) {
    case 'text-delta':
      return chunk.text
        ? { ...live, parts: appendText(live.parts, 'text', chunk.text) }
        : live;
    case 'text': {
      if (!chunk.replace)
        return chunk.text
          ? { ...live, parts: appendText(live.parts, 'text', chunk.text) }
          : live;
      const at = live.parts.findIndex((p) => p.type === 'text');
      const kept = live.parts.filter((p) => p.type !== 'text');
      const part: ChatPart = { type: 'text', text: chunk.text };
      if (at < 0) return { ...live, parts: [...live.parts, part] };
      const parts: ChatPart[] = [...kept];
      // Keep the position of the first text part.
      parts.splice(Math.min(at, parts.length), 0, part);
      return { ...live, parts };
    }
    case 'data': {
      if (!chunk.id || !chunk.partType) return live;
      const next: ChatPart = {
        type: 'custom',
        kind: chunk.partType,
        id: chunk.id,
        data: chunk.data,
      };
      const at = live.parts.findIndex(
        (p) => p.type === 'custom' && p.id === chunk.id,
      );
      if (at < 0) return { ...live, parts: [...live.parts, next] };
      const parts = [...live.parts];
      parts[at] = next;
      return { ...live, parts };
    }
    case 'reasoning-delta':
      return {
        ...live,
        parts: appendText(live.parts, 'reasoning', chunk.text),
      };
    case 'reasoning-end':
      return {
        ...live,
        parts: live.parts.map((p) =>
          p.type === 'reasoning' && !p.done ? { ...p, done: true } : p,
        ),
      };
    case 'tool-call':
      return {
        ...live,
        parts: [
          ...live.parts,
          {
            type: 'tool',
            id: chunk.id,
            name: chunk.name,
            input: chunk.input,
            state: 'running',
          },
        ],
      };
    case 'tool-result': {
      const index = live.parts.findIndex(
        (p) =>
          p.type === 'tool' &&
          p.state === 'running' &&
          (chunk.id ? p.id === chunk.id : !chunk.name || p.name === chunk.name),
      );
      if (index < 0) return live;
      const parts = [...live.parts];
      const tool = parts[index] as Extract<ChatPart, { type: 'tool' }>;
      parts[index] = {
        ...tool,
        output: chunk.output,
        state: chunk.error ? 'error' : 'done',
      };
      return { ...live, parts };
    }
    case 'source':
      return {
        ...live,
        parts: [
          ...live.parts,
          { type: 'source', url: chunk.url, title: chunk.title },
        ],
      };
    case 'file':
      return {
        ...live,
        parts: [
          ...live.parts,
          { type: 'file', name: chunk.name, url: chunk.url, mime: chunk.mime },
        ],
      };
    case 'activity': {
      const status: WarChatStepStatus = stepStatuses.includes(
        chunk.status as WarChatStepStatus,
      )
        ? chunk.status!
        : 'running';
      const now = Date.now();
      const at = chunk.id
        ? live.parts.findIndex((p) => p.type === 'step' && p.id === chunk.id)
        : -1;
      const base = at >= 0 ? (live.parts[at] as StepPart) : undefined;
      const step: StepPart = {
        type: 'step',
        id: chunk.id,
        label: chunk.label || base?.label || '',
        status,
        detail: chunk.detail ?? base?.detail,
        startedAt: base?.startedAt ?? now,
        endedAt: status === 'running' ? undefined : now,
      };
      const meta = { ...live.meta, activity: chunk.label };
      if (at < 0) return { ...live, meta, parts: [...live.parts, step] };
      const parts = [...live.parts];
      parts[at] = step;
      return { ...live, meta, parts };
    }
    case 'error':
      return {
        ...live,
        status: 'error',
        error: chunk.message,
        errorCode: chunk.code,
        recoverable:
          chunk.recoverable !== undefined || chunk.code !== undefined
            ? chunk.recoverable === true
            : undefined,
      };
    case 'finish':
      return { ...live, status: chunk.status ?? 'complete' };
  }
}

/** Turns a stream value into a typed chunk: strings become text deltas. */
export function toChunk(value: unknown): ChatChunk | null {
  if (typeof value === 'string') return { type: 'text-delta', text: value };
  if (
    value &&
    typeof value === 'object' &&
    typeof (value as ChatChunk).type === 'string'
  )
    return value as ChatChunk;
  return null;
}

/** Reads an AsyncIterable or ReadableStream (strings, chunks or UTF-8 bytes) one item at a time. */
export async function* readSource(
  source: AsyncIterable<unknown> | ReadableStream<unknown>,
  signal?: AbortSignal,
): AsyncGenerator<unknown> {
  const decoder = new TextDecoder();
  const decode = (value: unknown) =>
    value instanceof Uint8Array
      ? decoder.decode(value, { stream: true })
      : value;
  if (typeof (source as ReadableStream).getReader === 'function') {
    const reader = (source as ReadableStream<unknown>).getReader();
    const onAbort = () => void reader.cancel().catch(() => undefined);
    signal?.addEventListener('abort', onAbort);
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) return;
        yield decode(value);
      }
    } finally {
      signal?.removeEventListener('abort', onAbort);
      reader.releaseLock();
    }
  }
  for await (const value of source as AsyncIterable<unknown>)
    yield decode(value);
}

/**
 * Coalesces text deltas so a burst of appends renders once per animation frame.
 * `schedule` defaults to requestAnimationFrame (a timer when there is no DOM).
 */
export function createFrameBatcher(
  flush: (id: string, text: string) => void,
  schedule: (run: () => void) => void = (run) =>
    typeof requestAnimationFrame === 'function'
      ? void requestAnimationFrame(run)
      : void setTimeout(run, 16),
) {
  const pending = new Map<string, string>();
  let queued = false;
  const drain = () => {
    queued = false;
    for (const [id, text] of [...pending]) {
      pending.delete(id);
      flush(id, text);
    }
  };
  return {
    push(id: string, text: string) {
      pending.set(id, (pending.get(id) ?? '') + text);
      if (!queued) {
        queued = true;
        schedule(drain);
      }
    },
    /** Applies buffered text now (used before a message ends). */
    flush: drain,
    has: (id: string) => pending.has(id),
    discard: (id: string) => void pending.delete(id),
  };
}

export interface ChatSource {
  url: string;
  title: string;
  /** Number shown to the reader, in first-citation order. */
  number: number;
}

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

/** Text that is safe and short enough to be read aloud: markers, code and URLs are simplified. */
export function simplifyForSpeech(
  text: string,
  max = 300,
  continues = 'Response continues',
): string {
  let out = text
    .replace(/```[\s\S]*?(```|$)/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\[\d{1,3}\]/g, '')
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+[.)])\s+/gm, '')
    .replace(/[*_~|]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (out.length > max) out = `${out.slice(0, max).trimEnd()}... ${continues}`;
  return out;
}

/** Index just after the last complete sentence in `text`, or 0. */
export function lastSentenceEnd(text: string): number {
  let end = 0;
  for (const m of text.matchAll(/[.!?\u3002\uff01\uff1f]+(?=\s|$)/g))
    end = m.index + m[0].length;
  return end;
}

/** `rtl` or `ltr` from the first strong character, or null while there is none yet. */
export function detectDirection(text: string): 'ltr' | 'rtl' | null {
  for (const ch of text) {
    if (/[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/.test(ch)) return 'rtl';
    if (/\p{L}/u.test(ch)) return 'ltr';
  }
  return null;
}

/** Formats a value as indented JSON text; never throws, handles cycles and huge values. */
export function formatJson(
  value: unknown,
  max = 20_000,
): { text: string; truncated: boolean } {
  let text: string;
  if (typeof value === 'string') text = value;
  else {
    const seen = new WeakSet<object>();
    try {
      text =
        JSON.stringify(
          value,
          (_k, v: unknown) => {
            if (typeof v === 'object' && v !== null) {
              if (seen.has(v)) return '[circular]';
              seen.add(v);
            }
            return typeof v === 'bigint' ? v.toString() : v;
          },
          2,
        ) ?? String(value);
    } catch {
      text = String(value);
    }
  }
  return text.length > max
    ? { text: text.slice(0, max), truncated: true }
    : { text, truncated: false };
}

/** Public aliases with the `War` prefix so generated framework wrappers can import them. */
export type WarChatItem = ChatMessage;
export type WarChatChunkItem = ChatChunk;
export type WarChatSourceItem = ChatSource;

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
