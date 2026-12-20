import {
  type WarChatItem,
  messageText,
  type ChatPart,
  type ChatMessage,
} from './chat-core.js';
import { type TemplateResult, html, nothing } from 'lit';
import { resolveChatMotion } from './war-chat-typing-indicator.js';
import { runRenderer } from './chat-renderers.js';
import type { WarChatMessageHost } from './war-chat-message-internals.js';
import { getWarChatMessageInternals } from './war-chat-message-internals.js';
import { renderTypewriter } from './message-typewriter.js';
import {
  renderText,
  canUseMarkdown,
  getMessageStrings,
} from './message-text-render.js';
import { renderTool } from './message-tool-render.js';

/** Renders every part of the message. */
export function renderParts(
  element: WarChatMessageHost,
  m: WarChatItem,
): (TemplateResult | typeof nothing)[] {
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
          return renderMarkdownPart(part, m, element);
        const shown = Math.min(part.text.length, remaining);
        remaining -= shown;
        return html`<div part="content">
          ${renderText(element, part, index, typewriter ? shown : undefined)}
        </div>`;
      }
      case 'reasoning':
        return renderReasoning(element, m, part, index);
      case 'tool':
        return renderTool(element, m, part, index);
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
        return renderStepsPart(m, element);
      }
    }
  });
}

/** Renders a text part through the markdown view. */
function renderMarkdownPart(
  part: { type: 'text'; text: string },
  m: ChatMessage,
  element: WarChatMessageHost,
): TemplateResult | typeof nothing {
  return html`<war-chat-markdown
    part="content"
    .source=${part.text}
    .streaming=${m.status === 'streaming'}
    .linkBase=${element.markdownOptions.linkBase ?? ''}
    .linkTarget=${element.markdownOptions.linkTarget ?? '_blank'}
    .allowedProtocols=${element.markdownOptions.allowedProtocols}
    .allowedImageOrigins=${element.markdownOptions.allowedImageOrigins ?? []}
    .allowDataImages=${element.markdownOptions.allowDataImages ?? false}
    .urlTransform=${element.markdownOptions.urlTransform}
    .renderMarkdown=${element.markdownOptions.renderMarkdown}
    .incompleteLinkMode=${element.markdownOptions.incompleteLinkMode ?? 'text'}
    .headingOffset=${element.markdownOptions.headingOffset ?? 2}
    .strings=${element.strings}
    .locale=${element.locale}
    .sources=${getWarChatMessageInternals(element).sources.sources}
    .citationMap=${getWarChatMessageInternals(element).sources.map}
    .citationStyle=${element.citationStyle}
    .tableTools=${element.tableTools}
    .blockRenderers=${element.blockRenderers}
  ></war-chat-markdown>`;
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

/** Renders the steps list once, at the first step part. */
function renderStepsPart(m: ChatMessage, element: WarChatMessageHost): TemplateResult | typeof nothing {
  return html`<war-chat-steps
    part="steps"
    .steps=${m.parts.filter(
      (p): p is Extract<ChatPart, { type: 'step' }> => p.type === 'step',
    )}
    .strings=${element.strings}
    .locale=${element.locale}
    .motion=${element.motion}
  ></war-chat-steps>`;
}

/** Renders a reasoning part. */
export function renderReasoning(
  element: WarChatMessageHost,
  m: WarChatItem,
  part: Extract<ChatPart, { type: 'reasoning' }>,
  index: number,
) {
  const t = getMessageStrings(element);
  const auto =
    element.reasoningDefault === 'auto'
      ? !part.done
      : element.reasoningDefault === 'open';
  const open = element.manual[index] ?? auto;
  const toggle = (event: Event) => {
    event.preventDefault();
    const next = !open;
    element.manual = { ...element.manual, [index]: next };
    element.emit('chat-reasoning-toggle', { id: m.id, index, open: next });
  };
  return html`<details part="reasoning" ?open=${open}>
    <summary @click=${toggle}>${t.reasoning}</summary>
    ${
      open
        ? html`<war-chat-markdown
            part="reasoning-body"
            .source=${part.text}
            .streaming=${!part.done}
            .strings=${element.strings}
            .locale=${element.locale}
          ></war-chat-markdown>`
        : nothing
    }
  </details>`;
}

/** Renders the fallback for a custom renderer that threw. */
export function renderRendererError(
  element: WarChatMessageHost,
  key: string,
  error: unknown,
) {
  return element.emit('chat-render-error', { key, error });
}
