import {
  type WarChatItem,
  isFinalStatus,
  type WarChatChunkItem,
  applyChunk,
} from './chat-core.js';
import { devWarn } from '../../base/dev-warn.js';
import type { WarChatStatusDetail } from './war-chat.js';
import { deepFreeze } from './chat-freeze.js';
import { createFrameBatcher } from './chat-core.js';
import type { WarChatHost } from './war-chat-internals.js';
import { getWarChatInternals } from './war-chat-internals.js';

/** Returns the message with the given id. */
export function getMessageById(
  element: WarChatHost,
  id: string,
): WarChatItem | undefined {
  return element.messages.find((m) => m.id === id);
}

/** Replaces a message and emits its status change events. */
export function setMessage(
  element: WarChatHost,
  id: string,
  next: WarChatItem,
) {
  const previous = getMessageById(element, id);
  element.messages = element.messages.map((m) => (m.id === id ? next : m));
  if (previous && previous.status !== next.status) {
    element.emit<WarChatStatusDetail>('chat-message-status-change', {
      id,
      status: next.status,
      previous: previous.status,
    });
    if (
      next.status === 'streaming' &&
      !getWarChatInternals(element).started.has(id)
    ) {
      getWarChatInternals(element).started.add(id);
      element.emit('chat-stream-start', { id });
    }
    if (isFinalStatus(next.status)) {
      getWarChatInternals(element).started.delete(id);
      element.emit('chat-stream-end', { id, status: next.status });
    }
  }
}

/** Applies a stream chunk to a message. */
export function applyChunkToMessage(
  element: WarChatHost,
  id: string,
  chunk: WarChatChunkItem,
) {
  const message = getMessageById(element, id);
  if (!message || isFinalStatus(message.status)) {
    devWarn(
      'war-chat',
      `Ignored chunk for ${message ? 'finished' : 'unknown'} message "${id}".`,
    );
    return;
  }
  setMessage(element, id, applyChunk(message, chunk));
}

/** Aborts every stream source and stops unfinished messages. */
export function abortStreams(element: WarChatHost) {
  for (const controller of getWarChatInternals(element).controllers.values())
    controller.abort();
  getFrameBatcher(element).flush();
  for (const m of element.messages)
    if (!isFinalStatus(m.status))
      element.endMessage(m.id, { status: 'stopped' });
}

/** Emits the cancelable messages-change event and stores the new list. */
export function commitMessages(
  element: WarChatHost,
  next: WarChatItem[],
  change: { type: string; id?: string },
) {
  const frozen = deepFreeze(next.map((m) => structuredClone(m)));
  const proceed = element.emit(
    'chat-messages-change',
    { messages: frozen, ...change },
    { cancelable: true },
  );
  if (!element.controlled && proceed) element.messages = next;
}

/** Returns the frame batcher of an element, creating it on first use. */
export function getFrameBatcher(element: WarChatHost) {
  const internals = getWarChatInternals(element);
  internals.batcher ??= createFrameBatcher((id, text) =>
    applyChunkToMessage(element, id, { type: 'text-delta', text }),
  );
  return internals.batcher;
}
