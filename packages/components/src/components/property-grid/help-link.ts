/** One link of a help text: where it may lead and what a click says. */
import { html, render } from 'lit';
import type { GridContext } from './features/grid.js';

const SAFE = new Set(['http:', 'https:', 'mailto:', 'tel:']);

/** The address, when its scheme is one a help text may link to. */
export function parseSafeUrl(value: string): URL | undefined {
  try {
    const url = new URL(value, document.baseURI);
    return SAFE.has(url.protocol) ? url : undefined;
  } catch {
    return undefined;
  }
}

/** True for a web page that is not of this origin. */
const isExternal = (url: URL): boolean =>
  /^https?:$/.test(url.protocol) &&
  url.origin !== new URL(document.baseURI).origin;

/** True when `allowedDomains` lets an external address through. */
function isAllowedHost(url: URL, domains?: readonly string[]): boolean {
  return (
    !domains ||
    domains.some((domain) => {
      const one = domain.toLowerCase();
      return url.hostname === one || url.hostname.endsWith(`.${one}`);
    })
  );
}

/**
 * How a link of a help text behaves. `id` is the property the text belongs
 * to. Undefined when the scheme is not one that may be linked.
 */
function getLinkRules(
  { host, emit }: GridContext,
  id: string,
  address: string,
) {
  const url = parseSafeUrl(address);
  if (!url) return undefined;
  const links = host.help?.links ?? {};
  const external = isExternal(url);
  const target = links.target ?? (external ? '_blank' : '_self');
  const isNewTab = target === '_blank';
  return {
    isAllowed: !external || isAllowedHost(url, links.allowedDomains),
    target,
    rel: links.rel ?? (isNewTab ? 'noopener noreferrer' : ''),
    isMarked: isNewTab && links.externalIndicator !== false,
    handleClick: (event: Event): void => {
      const detail = { url: url.href, path: id };
      if (!emit('help-link-click', detail, { cancelable: true }))
        event.preventDefault();
    },
  };
}

/** True when a link to the address would be drawn. */
export function isLinkable(
  host: GridContext['host'],
  address: string,
): boolean {
  const url = parseSafeUrl(address);
  return (
    !!url &&
    (!isExternal(url) || isAllowedHost(url, host.help?.links?.allowedDomains))
  );
}

/** The mark of a link that opens a new tab, for the eye and the ear. */
const renderMark = ({ text }: GridContext) =>
  html`<span aria-hidden="true">↗</span
    ><span class="hidden"> ${text('propertyGridNewTab')}</span>`;

/** A link, or its text alone when the address is not allowed. */
export function renderHelpLink(
  context: GridContext,
  id: string,
  address: string,
  content: unknown,
): unknown {
  const rules = getLinkRules(context, id, address);
  if (!rules) return content;
  if (!rules.isAllowed)
    return html`<span part="blocked-link" title=${address}>${content}</span>`;
  return html`<a
    href=${address}
    target=${rules.target}
    rel=${rules.rel}
    @click=${rules.handleClick}
    >${content}${rules.isMarked ? renderMark(context) : ''}</a
  >`;
}

/** Puts the links of sanitized HTML under the same rules. */
export function setHelpLinks(
  context: GridContext,
  id: string,
  nodes: readonly Node[],
): Node[] {
  const box = document.createElement('div');
  box.append(...nodes);
  for (const link of box.querySelectorAll('a[href]')) {
    const address = link.getAttribute('href')!;
    const rules = getLinkRules(context, id, address)!;
    if (!rules.isAllowed) {
      const span = document.createElement('span');
      span.setAttribute('part', 'blocked-link');
      span.title = address;
      span.append(...link.childNodes);
      link.replaceWith(span);
      continue;
    }
    link.setAttribute('target', rules.target);
    link.setAttribute('rel', rules.rel);
    link.addEventListener('click', rules.handleClick);
    if (rules.isMarked) {
      const mark = document.createElement('span');
      render(renderMark(context), mark);
      link.append(mark);
    }
  }
  return [...box.childNodes];
}
