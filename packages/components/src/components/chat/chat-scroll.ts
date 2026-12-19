import type { WarChatHost } from './war-chat-internals.js';
import { getWarChatInternals } from './war-chat-internals.js';

/** Returns the scrolling log element. */
export function getLogElement(element: WarChatHost): HTMLElement | null {
  return element.shadowRoot?.querySelector<HTMLElement>('[part="log"]') ?? null;
}

/** Measures the distance of the log from its bottom. */
export function measureScroll(element: WarChatHost): number {
  const log = getLogElement(element);
  return log
    ? Math.max(0, log.scrollHeight - log.scrollTop - log.clientHeight)
    : 0;
}

/** Handles a scroll of the log. */
export function handleScroll(element: WarChatHost) {
  const distance = measureScroll(element);
  const atBottom = distance <= element.bottomThreshold;
  getWarChatInternals(element).stuck = atBottom;
  if (atBottom) {
    element.newCount = 0;
    element.growing = false;
  }
  if (distance !== element.distance) {
    element.distance = distance;
    element.emit('chat-scroll-state', {
      atBottom,
      distance,
      newCount: element.newCount,
    });
  }
}

/** Keeps the log pinned to the bottom while content grows. */
export function followStream(element: WarChatHost) {
  const log = getLogElement(element);
  if (!log) return;
  const added =
    element.messages.length - getWarChatInternals(element).lastCount;
  getWarChatInternals(element).lastCount = element.messages.length;
  if (getWarChatInternals(element).stuck && element.autoScroll) {
    // Instant positioning: a smooth-scroll queue would lag behind the stream.
    log.scrollTop = log.scrollHeight;
    return;
  }
  if (!getWarChatInternals(element).stuck) {
    if (added > 0) element.newCount += added;
    else if (element.generating) element.growing = true;
  }
}
