/** The markdown view of text and reasoning parts; loads when a message first needs one. */
import { html, nothing, type TemplateResult } from 'lit';
import '../war-chat-markdown.js';
import type { ChatMessage, ChatPart, WarChatItem } from '../chat-core.js';
import { getMessageStrings } from '../message-text-render.js';
import { getWarChatMessageInternals, type WarChatMessageHost } from '../war-chat-message-internals.js';

/** Renders a reasoning part, or a text part through the markdown view. */
export function render(
  element: WarChatMessageHost,
  m: WarChatItem,
  part: Extract<ChatPart, { type: 'text' | 'reasoning' }>,
  index: number,
) {
  return part.type === 'reasoning'
    ? renderReasoning(element, m, part, index)
    : renderMarkdownPart(part, m, element);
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

/** Renders a reasoning part. */
function renderReasoning(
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
