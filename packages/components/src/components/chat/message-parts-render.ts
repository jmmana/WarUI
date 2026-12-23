import {
  type WarChatItem,
  messageText,
  type ChatMessage,
  type ChatPart,
} from './chat-core.js';
import { html, nothing } from 'lit';
import { resolveChatMotion } from './chat-motion.js';
import { runRenderer } from './chat-renderers.js';
import type { WarChatMessageHost } from './war-chat-message-internals.js';
import { getWarChatMessageInternals } from './war-chat-message-internals.js';
import { renderTypewriter } from './message-typewriter.js';
import {
  renderText,
  canUseMarkdown,
  getMessageStrings,
} from './message-text-render.js';
import { renderMessagePart } from './message-part-loading.js';

export { renderReasoning } from './message-reasoning-render.js';

/** Renders every part of the message. */
export function renderParts(
  element: WarChatMessageHost,
  m: WarChatItem,
): unknown[] {
  const typewriter =
    element.reveal === 'typewriter' &&
    m.status === 'streaming' &&
    resolveChatMotion(element.motion) !== 'none';
  let remaining = typewriter
    ? renderTypewriter(element, messageText(m).length)
    : Infinity;
  if (!typewriter)
    getWarChatMessageInternals(element).budget = messageText(m).length;
  return m.parts.map((part, index) => {
    switch (part.type) {
      case 'text': {
        if (canUseMarkdown(element, m))
          return renderMarkdownOrText(element, m, part, index);
        const shown = Math.min(part.text.length, remaining);
        remaining -= shown;
        // The bubble is `pre-wrap`: no whitespace around the text.
        // prettier-ignore
        return html`<div part="content">${renderText(element, part, index, typewriter ? shown : undefined)}</div>`;
      }
      case 'reasoning':
        return renderMarkdownOrText(element, m, part, index);
      case 'tool':
        return renderMessagePart(element, 'tool-call', m, part, index);
      case 'source':
        return nothing;
      case 'file':
        return html`<span part="part-chip">${part.name}</span>`;
      case 'custom': {
        return renderCustomPart(element, part, m, index);
      }
      case 'step': {
        if (m.parts.findIndex((p) => p.type === 'step') !== index)
          return nothing;
        return renderMessagePart(element, 'steps', m);
      }
    }
  });
}

/**
 * Renders a part through the markdown view. Until that has loaded, or if it
 * fails to, the text shows as plain (escaped) text instead of an empty bubble.
 */
function renderMarkdownOrText(
  element: WarChatMessageHost,
  m: WarChatItem,
  part: Extract<ChatPart, { type: 'text' | 'reasoning' }>,
  index: number,
) {
  const view = renderMessagePart(element, 'markdown', m, part, index);
  if (view !== nothing) return view;
  return part.type === 'text'
    ? html`<div part="content">${part.text}</div>`
    : html`<details part="reasoning">
        <summary>${getMessageStrings(element).reasoning}</summary>
        ${part.text}
      </details>`;
}

/** Renders a custom part through its renderer or a named slot. */
function renderCustomPart(
  element: WarChatMessageHost,
  part: { type: 'custom'; kind: string; id?: string; data?: unknown },
  m: ChatMessage,
  index: number,
) {
  const custom = runRenderer(
    element.partRenderers,
    part.kind,
    {
      message: m,
      part,
      index,
      streaming: m.status === 'streaming',
    },
    (key: string, error: unknown) => renderRendererError(element, key, error),
  );
  return custom
    ? html`<div part="custom" data-kind=${part.kind}>${custom}</div>`
    : html`<slot name=${`part-${part.kind}`}></slot>`;
}

/** Renders the fallback for a custom renderer that threw. */
export function renderRendererError(
  element: WarChatMessageHost,
  key: string,
  error: unknown,
) {
  return element.emit('chat-render-error', { key, error });
}
