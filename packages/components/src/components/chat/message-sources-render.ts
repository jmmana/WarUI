import { nothing, html } from 'lit';
import { safeLink } from './markdown-core.js';
import { formatChat } from './chat-messages.js';
import type { WarChatMessageHost } from './war-chat-message-internals.js';
import { getWarChatMessageInternals } from './war-chat-message-internals.js';
import { getMessageStrings } from './message-text-render.js';
import type { ChatSource } from './chat-types.js';

/** Renders the sources list of the message. */
export function renderSourcesBlock(element: WarChatMessageHost) {
  const { sources } = getWarChatMessageInternals(element).sources;
  if (sources.length === 0) return nothing;
  const t = getMessageStrings(element);
  const loc = element.locale || 'en';
  const items = sources.map((s) => {
    return renderSourceItem(s, element);
  });
  const title = formatChat(t.sourcesCount, { count: sources.length }, loc);
  if (element.sourcesLayout === 'collapsed')
    return html`<details part="sources">
      <summary>${title}</summary>
      <ol>
        ${items}
      </ol>
    </details>`;
  return html`<section
    part="sources"
    data-layout=${element.sourcesLayout}
    aria-label=${t.sources}
  >
    <h4 part="sources-title">${title}</h4>
    <ol>
      ${items}
    </ol>
  </section>`;
}

/** Renders one source as a list item with its favicon and link. */
function renderSourceItem(s: ChatSource, element: WarChatMessageHost) {
  const href = safeLink(s.url, {
    allowedProtocols: element.markdownOptions.allowedProtocols,
    linkBase: element.markdownOptions.linkBase || undefined,
  });
  const host = (() => {
    try {
      return new URL(s.url).hostname.replace(/^www\./, '');
    } catch {
      return s.url;
    }
  })();
  const icon = element.sourceFavicon?.(s.url);
  const mark = icon
    ? html`<img
        part="favicon"
        src=${icon}
        alt=""
        width="16"
        height="16"
        referrerpolicy="no-referrer"
      />`
    : html`<span part="favicon" aria-hidden="true"
        >${host.charAt(0).toUpperCase()}</span
      >`;
  const body = html`${mark}<span>${s.number}. ${s.title}</span>`;
  return html`<li part="source">
    ${
      href
        ? html`<a
            href=${href}
            target=${element.markdownOptions.linkTarget ?? '_blank'}
            rel="noopener noreferrer nofollow"
            >${body}</a
          >`
        : html`<span>${body}</span>`
    }
  </li>`;
}
