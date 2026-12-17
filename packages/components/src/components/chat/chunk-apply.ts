import type {
  ChatMessage,
  ChatChunk,
  ChatPart,
  WarChatStepStatus,
  StepPart,
} from './chat-types.js';
import { isFinalStatus, stepStatuses } from './chat-vocabulary.js';
import { appendText } from './message-normalize.js';

/** Pure reducer: applies one typed chunk to a message and returns a new message. */
export function applyChunk(
  message: ChatMessage,
  chunk: ChatChunk,
): ChatMessage {
  if (isFinalStatus(message.status)) return message;
  const live = startStreaming(message);
  switch (chunk.type) {
    case 'text-delta':
      return appendTextDelta(live, chunk.text);
    case 'text':
      return applyTextChunk(live, chunk);
    case 'data':
      return upsertCustomPart(live, chunk);
    case 'reasoning-delta':
      return appendReasoning(live, chunk.text);
    case 'reasoning-end':
      return endReasoning(live);
    case 'tool-call':
      return appendPart(live, {
        type: 'tool',
        id: chunk.id,
        name: chunk.name,
        input: chunk.input,
        state: 'running',
      });
    case 'tool-result':
      return applyToolResult(live, chunk);
    case 'source':
      return appendPart(live, {
        type: 'source',
        url: chunk.url,
        title: chunk.title,
      });
    case 'file':
      return appendPart(live, {
        type: 'file',
        name: chunk.name,
        url: chunk.url,
        mime: chunk.mime,
      });
    case 'activity':
      return upsertStepPart(live, chunk);
    case 'error':
      return applyErrorChunk(live, chunk);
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

/** Appends or replaces the text part of a message. */
function applyTextChunk(
  live: ChatMessage,
  chunk: Extract<ChatChunk, { type: 'text' }>,
): ChatMessage {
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

/** Adds or replaces a custom data part by id. */
function upsertCustomPart(
  live: ChatMessage,
  chunk: Extract<ChatChunk, { type: 'data' }>,
): ChatMessage {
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

/** Stores the result of the matching running tool call. */
function applyToolResult(
  live: ChatMessage,
  chunk: Extract<ChatChunk, { type: 'tool-result' }>,
): ChatMessage {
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

/** Adds or updates the step part of an activity chunk. */
function upsertStepPart(
  live: ChatMessage,
  chunk: Extract<ChatChunk, { type: 'activity' }>,
): ChatMessage {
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

/** Appends one part to a message. */
function appendPart(live: ChatMessage, part: ChatPart): ChatMessage {
  return { ...live, parts: [...live.parts, part] };
}

/** Marks a message as failed with the error details of the chunk. */
function applyErrorChunk(
  live: ChatMessage,
  chunk: Extract<ChatChunk, { type: 'error' }>,
): ChatMessage {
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
}

/** Marks every unfinished reasoning part as done. */
function endReasoning(live: ChatMessage): ChatMessage {
  return {
    ...live,
    parts: live.parts.map((p) =>
      p.type === 'reasoning' && !p.done ? { ...p, done: true } : p,
    ),
  };
}

/** Moves a pending message to the streaming status. */
function startStreaming(message: ChatMessage): ChatMessage {
  return message.status === 'pending'
    ? { ...message, status: 'streaming' }
    : message;
}

/** Appends streamed text to the last text part. */
function appendTextDelta(live: ChatMessage, text: string): ChatMessage {
  return text ? { ...live, parts: appendText(live.parts, 'text', text) } : live;
}

/** Appends streamed text to the last reasoning part. */
function appendReasoning(live: ChatMessage, text: string): ChatMessage {
  return { ...live, parts: appendText(live.parts, 'reasoning', text) };
}
