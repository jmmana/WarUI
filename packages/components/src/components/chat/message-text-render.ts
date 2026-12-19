import { type WarChatMessages, chatMessages } from './chat-messages.js';
import type { ChatPart, WarChatItem } from './chat-core.js';
import { html } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { WarChatMessageHost } from './war-chat-message-internals.js';
import { getWarChatMessageInternals } from './war-chat-message-internals.js';
import { getTextChunks } from './message-typewriter.js';

/** Returns the localized strings of the message. */
export function getMessageStrings(
  element: WarChatMessageHost,
): WarChatMessages {
  return chatMessages(
    element.locale || element.ownerDocument.documentElement.lang || 'en',
    element.strings,
  );
}

/** Renders a text part as markdown or plain text. */
export function renderText(
  element: WarChatMessageHost,
  part: Extract<ChatPart, { type: 'text' }>,
  index: number,
  shown?: number,
) {
  const streaming = element.message?.status === 'streaming';
  const text = shown === undefined ? part.text : part.text.slice(0, shown);
  const mode = element.reveal === 'blur' ? 'reveal-blur' : 'reveal-fade';
  return html`${repeat(
    getTextChunks(element, index, text, streaming),
    (c) => c.key,
    (c) =>
      c.animate
        ? html`<span class=${mode}>${c.text}</span>`
        : html`<span>${c.text}</span>`,
  )}`;
}

/** Renders content only after the configured delay. */
export function renderDelayed(
  element: WarChatMessageHost,
  m: WarChatItem,
): boolean {
  if (element.indicatorDelay <= 0 || m.status !== 'pending') {
    getWarChatMessageInternals(element).delayDone = false;
    clearTimeout(getWarChatMessageInternals(element).delayTimer);
    getWarChatMessageInternals(element).delayTimer = undefined;
    return false;
  }
  if (getWarChatMessageInternals(element).delayDone) return false;
  if (!getWarChatMessageInternals(element).delayTimer)
    getWarChatMessageInternals(element).delayTimer = setTimeout(() => {
      getWarChatMessageInternals(element).delayDone = true;
      element.requestUpdate();
    }, element.indicatorDelay);
  return true;
}

/** Tells whether the markdown view is available for this message. */
export function canUseMarkdown(
  element: WarChatMessageHost,
  m: WarChatItem,
): boolean {
  return (
    element.markdown === 'all' ||
    (element.markdown === 'assistant' && m.role === 'assistant')
  );
}
