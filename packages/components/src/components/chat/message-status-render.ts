import { html, nothing } from 'lit';
import type { ChatMessage } from './chat-types.js';
import type { WarChatMessageHost } from './war-chat-message-internals.js';

export { renderWaiting } from './message-waiting-render.js';
export { renderCutOff } from './message-notices-render.js';

/** Renders the typing caret of a streaming text reply. */
export function renderCaret(element: WarChatMessageHost, m: ChatMessage) {
  const caret =
    element.caret &&
    m.status === 'streaming' &&
    m.parts.some((p) => p.type === 'text')
      ? html`<span part="caret" aria-hidden="true"></span>`
      : nothing;
  return caret;
}
