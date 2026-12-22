import { html, nothing } from 'lit';
import type { ChatPart, WarChatItem } from './chat-core.js';
import { getMessageStrings } from './message-text-render.js';
import type { WarChatMessageHost } from './war-chat-message-internals.js';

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
