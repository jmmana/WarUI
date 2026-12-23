import { type WarChatHost, getWarChatInternals } from './war-chat-internals.js';
import { type WarChatItem, dayKey } from './chat-core.js';
import { html, nothing } from 'lit';
import { formatDayLabel } from './chat-welcome.js';

/** Renders the scroll-to-bottom button with its unread badge. */
export /** Renders one message row with its date separator. */
function renderMessageRow(
  element: WarChatHost,
  row: {
    messages: WarChatItem[];
    m: WarChatItem;
    index: number;
    idle: boolean;
    lastAssistant: WarChatItem | undefined;
  },
) {
  const { messages, m, index, idle, lastAssistant } = row;
  const previousUser = messages
    .slice(0, index)
    .reverse()
    .find((x) => x.role === 'user');
  const prev = messages[index - 1];
  const separator = renderDateSeparator(element, m, prev);
  const canRegenerate =
    idle &&
    m.role === 'assistant' &&
    (element.allowMidThreadRegenerate || m === lastAssistant);
  return renderMessageElement(element, m, {
    separator,
    canRegenerate,
    previousUserId: previousUser?.id,
  });
}

/** Renders the date separator that precedes the first message of a day. */
function renderDateSeparator(
  element: WarChatHost,
  m: WarChatItem,
  prev: WarChatItem | undefined,
) {
  return element.dateSeparators &&
    m.createdAt &&
    (!prev?.createdAt || dayKey(prev.createdAt) !== dayKey(m.createdAt))
    ? html`<div
        part="date-separator"
        role="separator"
        aria-label=${formatDayLabel(element, m.createdAt)}
      >
        <span>${formatDayLabel(element, m.createdAt)}</span>
      </div>`
    : nothing;
}

/** Renders one message element with every option of the chat forwarded to it. */
function renderMessageElement(
  element: WarChatHost,
  m: WarChatItem,
  view: { separator: unknown; canRegenerate: boolean; previousUserId?: string },
) {
  const { separator, canRegenerate, previousUserId } = view;
  return html`${separator}<war-chat-message
      .message=${m}
      .layout=${element.layout}
      .motion=${element.motion}
      .enter=${element.enter}
      .reveal=${element.reveal}
      .waiting=${element.waiting}
      .markdown=${element.markdown}
      .markdownOptions=${element.markdownOptions}
      .strings=${element.strings}
      .locale=${element.locale}
      .actions=${element.actions}
      .actionsVisibility=${element.actionsVisibility}
      .copyFormat=${element.copyFormat}
      .copyOptions=${element.copyOptions}
      .canRegenerate=${canRegenerate}
      .previousUserId=${previousUserId}
      .reasoningDefault=${element.reasoningDefault}
      .toolLabels=${element.toolLabels}
      .partRenderers=${element.partRenderers}
      .blockRenderers=${element.blockRenderers}
      .toolRenderers=${element.toolRenderers}
      .sourcesLayout=${element.sourcesLayout}
      .sourceFavicon=${element.sourceFavicon}
      .citationStyle=${element.citationStyle}
      .messageLabel=${element.messageLabel}
      .messageDir=${element.messageDir}
      .showAvatar=${element.showAvatar}
      .showName=${element.showName}
      .showTime=${element.showTime}
      .formatTime=${element.formatTime}
      .caret=${element.caret}
      .indicator=${element.indicator}
      .indicatorDelay=${element.indicatorDelay}
      .customActions=${element.customActions}
      .readonly=${element.readonly}
      .showFollowUps=${element.showFollowUps}
      .tableTools=${element.tableTools}
      ?entering=${getWarChatInternals(element).entering.has(m.id)}
    ></war-chat-message>`;
}
