import { type ChatMessage, type WarChatItem, formatJson } from './chat-core.js';
import { parseMarkdown, blocksToText, blocksToHtml } from './markdown-core.js';
import { html, nothing } from 'lit';
import { chatIcons } from './chat-icons.js';
import type {
  WarChatCopyDetail,
  WarChatCustomAction,
} from './war-chat-message.js';
import type { WarChatMessageHost } from './war-chat-message-internals.js';
import { getWarChatMessageInternals } from './war-chat-message-internals.js';
import { getMessageStrings } from './message-text-render.js';

/** Returns the text copied by the copy action. */
export function getCopyText(
  element: WarChatMessageHost,
  m: WarChatItem,
): { text: string; html: string } {
  const o = element.copyOptions;
  const sections: string[] = [];
  for (const part of m.parts) {
    if (part.type === 'text') sections.push(part.text);
    else if (part.type === 'reasoning' && o.reasoning) sections.push(part.text);
    else if (part.type === 'tool' && o.tools)
      sections.push(
        `${part.name}: ${formatJson(part.output ?? part.input ?? '').text}`,
      );
    else if (part.type === 'source' && o.sources)
      sections.push(`${part.title ?? ''} ${part.url}`.trim());
  }
  const source = sections.join('\n\n');
  const blocks = parseMarkdown(source);
  return element.copyFormat === 'text'
    ? { text: blocksToText(blocks), html: '' }
    : {
        text: source,
        html: element.copyFormat === 'both' ? blocksToHtml(blocks) : '',
      };
}

/** Copies the message text to the clipboard. */
export async function copyMessage(element: WarChatMessageHost, m: WarChatItem) {
  const { text, html: markup } = getCopyText(element, m);
  const detail: WarChatCopyDetail = {
    id: m.id,
    format: element.copyFormat,
    text,
    html: markup || undefined,
  };
  if (!element.emit('chat-copy', detail, { cancelable: true })) return;
  try {
    const nav = element.ownerDocument.defaultView?.navigator;
    if (
      element.copyFormat === 'both' &&
      detail.html &&
      typeof ClipboardItem !== 'undefined' &&
      nav?.clipboard?.write
    )
      await nav.clipboard.write([
        new ClipboardItem({
          'text/plain': new Blob([detail.text], { type: 'text/plain' }),
          'text/html': new Blob([detail.html], { type: 'text/html' }),
        }),
      ]);
    else await nav?.clipboard?.writeText(detail.text);
    element.copied = true;
    clearTimeout(getWarChatMessageInternals(element).copyTimer);
    getWarChatMessageInternals(element).copyTimer = setTimeout(
      () => (element.copied = false),
      1500,
    );
  } catch {
    element.copied = false;
  }
}

/** Renders the message action buttons. */
export function renderActionBar(element: WarChatMessageHost, m: WarChatItem) {
  if (m.status === 'pending' || m.status === 'streaming') return nothing;
  const t = getMessageStrings(element);
  const { list, custom, inBar, inMenu } = getVisibleActions(element, m);
  if (list.length === 0 && custom.length === 0) return nothing;
  const fire = (a: WarChatCustomAction) =>
    element.emit('chat-action', { id: m.id, actionId: a.id, message: m });
  return html`<div part="actions" role="toolbar" aria-label=${t.actions}>
    ${list.map((a) =>
      a === 'copy'
        ? html`<war-icon-button
            part="action-copy"
            .icon=${element.copied ? chatIcons.check : chatIcons.copy}
            .label=${element.copied ? t.copied : t.copy}
            @click=${() => void copyMessage(element, m)}
          ></war-icon-button>`
        : html`<war-icon-button
            part="action-regenerate"
            .icon=${chatIcons.regenerate}
            .label=${t.regenerate}
            @click=${() => element.emit('chat-regenerate', { id: m.id, userMessageId: element.previousUserId })}
          ></war-icon-button>`,
    )}
    ${inBar.map(
      (a) =>
        html`<war-icon-button
          part="action-custom"
          .icon=${a.icon ?? chatIcons.copy}
          .label=${a.label}
          @click=${() => fire(a)}
        ></war-icon-button>`,
    )}
    ${
      inMenu.length
        ? html`<details part="action-menu">
            <summary aria-label=${t.moreActions}>…</summary>
            <div role="menu">
              ${inMenu.map((a) => html`<button type="button" role="menuitem" @click=${() => fire(a)}>${a.label}</button>`)}
            </div>
          </details>`
        : nothing
    }
  </div>`;
}

/** Returns the built-in and custom actions that apply to a message. */
function getVisibleActions(element: WarChatMessageHost, m: ChatMessage) {
  const allowed =
    element.actions ??
    (m.role === 'assistant' ? ['copy', 'regenerate'] : ['copy']);
  const list = allowed.filter(
    (a) =>
      a === 'copy' ||
      (a === 'regenerate' &&
        m.role === 'assistant' &&
        element.canRegenerate &&
        !element.readonly),
  );
  const custom = element.customActions.filter(
    (a) => !a.roles || a.roles.includes(m.role),
  );
  const inBar = custom.filter((a) => (a.placement ?? 'bar') === 'bar');
  const inMenu = custom.filter((a) => a.placement === 'menu');
  return { list, custom, inBar, inMenu };
}

/** Handles a tap on the message body. */
export function handleTap(element: WarChatMessageHost, event: PointerEvent) {
  if (event.pointerType === 'touch') element.toggleAttribute('data-tapped');
}

/** Requests a retry of the message. */
export function handleRetry(element: WarChatMessageHost) {
  if (element.message) element.emit('chat-retry', { id: element.message.id });
}
