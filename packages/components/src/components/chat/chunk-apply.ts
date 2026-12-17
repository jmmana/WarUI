import type { ChatMessage, ChatChunk, ChatPart, WarChatStepStatus, StepPart } from './chat-types.js';
import { isFinalStatus, stepStatuses } from './chat-vocabulary.js';
import { appendText } from './message-normalize.js';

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
