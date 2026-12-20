import { resolveChatMotion } from './war-chat-typing-indicator.js';
import { messageText } from './chat-core.js';
import type { Chunk } from './war-chat-message-internals.js';
import type { WarChatMessageHost } from './war-chat-message-internals.js';
import { getWarChatMessageInternals } from './war-chat-message-internals.js';

/** Stops the elapsed-time interval of a streaming message. */
export function stopTimer(element: WarChatMessageHost) {
  if (getWarChatMessageInternals(element).timer)
    clearInterval(getWarChatMessageInternals(element).timer);
  getWarChatMessageInternals(element).timer = undefined;
}

/** Returns the cached chunks of a streaming text part. */
export function getTextChunks(
  element: WarChatMessageHost,
  index: number,
  text: string,
  streaming: boolean,
): Chunk[] {
  const chunks = getWarChatMessageInternals(element).chunks.get(index) ?? [];
  const previous = chunks.map((c) => c.text).join('');
  if (text === previous) return chunks;
  const animate =
    streaming &&
    (element.reveal === 'fade' || element.reveal === 'blur') &&
    resolveChatMotion(element.motion) !== 'none';
  let next: Chunk[];
  if (previous && text.startsWith(previous))
    next = [
      ...chunks,
      {
        key: getWarChatMessageInternals(element).nextKey++,
        text: text.slice(previous.length),
        animate,
      },
    ];
  else
    next = [
      {
        key: getWarChatMessageInternals(element).nextKey++,
        text,
        animate: false,
      },
    ];
  if (next.length > 120)
    next = [
      {
        key: getWarChatMessageInternals(element).nextKey++,
        text: next
          .slice(0, 100)
          .map((c) => c.text)
          .join(''),
        animate: false,
      },
      ...next.slice(100),
    ];
  getWarChatMessageInternals(element).chunks.set(index, next);
  return next;
}

/** Renders streamed text with the typewriter reveal. */
export function renderTypewriter(
  element: WarChatMessageHost,
  total: number,
): number {
  const step = () => {
    getWarChatMessageInternals(element).frame = 0;
    const target = messageText(element.message!).length;
    if (getWarChatMessageInternals(element).budget < target) {
      getWarChatMessageInternals(element).budget += Math.max(
        1,
        Math.ceil((target - getWarChatMessageInternals(element).budget) / 8),
      );
      element.requestUpdate();
    }
  };
  if (
    getWarChatMessageInternals(element).budget < total &&
    !getWarChatMessageInternals(element).frame
  )
    getWarChatMessageInternals(element).frame = requestAnimationFrame(step);
  return getWarChatMessageInternals(element).budget;
}
