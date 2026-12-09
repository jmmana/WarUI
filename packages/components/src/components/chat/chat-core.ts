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
      state: 'running' | 'done' | 'error';
    }
  | { type: 'source'; url: string; title?: string }
  | { type: 'file'; name: string; url?: string; mime?: string }
  | { type: 'custom'; kind: string; data?: unknown };

export interface ChatMessage {
  id: string;
  role: ChatRole;
  parts: ChatPart[];
  status: ChatStatus;
  createdAt?: number;
  author?: { name?: string; avatar?: string };
  /** Human-readable reason shown when `status` is `error`. */
  error?: string;
  meta?: Record<string, unknown>;
}

export type ChatChunk =
  | { type: 'text-delta'; text: string }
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
  | { type: 'activity'; label: string }
  | { type: 'error'; message: string }
  | { type: 'finish'; status?: 'complete' | 'stopped' };

export const chatStatuses: readonly ChatStatus[] = [
  'pending',
  'streaming',
  'complete',
  'stopped',
  'error',
];
const roles: readonly ChatRole[] = ['user', 'assistant', 'system'];
const partTypes = ['text', 'reasoning', 'tool', 'source', 'file', 'custom'];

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
    case 'activity':
      return { ...live, meta: { ...live.meta, activity: chunk.label } };
    case 'error':
      return { ...live, status: 'error', error: chunk.message };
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
