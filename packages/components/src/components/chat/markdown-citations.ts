import type { ChatSource } from './chat-core.js';
import { safeLink } from './markdown-core.js';
import { html, nothing } from 'lit';
import { formatChat } from './chat-messages.js';
import type { WarChatMarkdownHost } from './war-chat-markdown-internals.js';
import { getWarChatMarkdownInternals } from './war-chat-markdown-internals.js';
import { getMarkdownStrings } from './markdown-strings.js';

/** Splits text at citation markers; adjacent markers become one pill with a card. */
export function renderCitationText(element: WarChatMarkdownHost, text: string) {
  if (element.sources.length === 0) return text;
  const parts: unknown[] = [];
  let last = 0;
  for (const run of text.matchAll(/(?:\[\d{1,3}\]\s*)+/g)) {
    const numbers = [...run[0].matchAll(/\[(\d{1,3})\]/g)]
      .map((m) => {
        const displayed = element.citationMap
          ? element.citationMap[Number(m[1])]
          : Number(m[1]);
        return element.sources.find((s) => s.number === displayed);
      })
      .filter((s): s is ChatSource => !!s);
    const unique = [...new Map(numbers.map((s) => [s.number, s])).values()];
    if (unique.length === 0) continue;
    parts.push(text.slice(last, run.index));
    parts.push(renderCitation(element, unique));
    last = run.index + run[0].length;
  }
  if (last === 0) return text;
  parts.push(text.slice(last));
  return parts;
}

/** Renders one citation pill with its source card. */
export function renderCitation(
  element: WarChatMarkdownHost,
  group: ChatSource[],
) {
  const key = `c${getWarChatMarkdownInternals(element).cards++}`;
  const t = getMarkdownStrings(element);
  const first = group[0]!;
  const label = (s: ChatSource) =>
    element.citationStyle === 'domain'
      ? getSourceHost(s.url)
      : String(s.number);
  const href = safeLink(first.url, {
    allowedProtocols: element.allowedProtocols,
    linkBase: element.linkBase || undefined,
  });
  const open = () => (element.openCard = key);
  const close = () => {
    if (element.openCard === key) element.openCard = '';
  };
  return html`<span
    part="citation"
    ?data-open=${element.openCard === key}
    @mouseenter=${open}
    @mouseleave=${close}
    @focusin=${open}
    @focusout=${close}
    @keydown=${(e: KeyboardEvent) => e.key === 'Escape' && close()}
    ><a
      part="citation-pill"
      href=${href ?? nothing}
      target=${element.linkTarget}
      rel="noopener noreferrer nofollow"
      >${label(first)}<span part="sr"
        >${formatChat(t.sourceN, { n: first.number }, element.locale || 'en')}</span
      >${
        group.length > 1
          ? html`<span>
              ${formatChat(t.citationMore, { n: group.length - 1 })}</span
            >`
          : nothing
      }</a
    ><span part="citation-card"
      >${renderCitationSources(element, group)}</span
    ></span
  >`;
}

/** Returns the host name of a source URL without a leading www. */
function getSourceHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/** Renders the source links shown in the card of a citation pill. */
function renderCitationSources(
  element: WarChatMarkdownHost,
  group: ChatSource[],
) {
  return group.map((s) => {
    const h = safeLink(s.url, {
      allowedProtocols: element.allowedProtocols,
      linkBase: element.linkBase || undefined,
    });
    return h
      ? html`<a
          href=${h}
          target=${element.linkTarget}
          rel="noopener noreferrer nofollow"
          >${s.number}. ${s.title}</a
        >`
      : html`<span>${s.number}. ${s.title}</span>`;
  });
}
