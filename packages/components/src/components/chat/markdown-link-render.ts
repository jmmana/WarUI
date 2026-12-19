import { type Inline, safeLink } from './markdown-core.js';
import { html } from 'lit';
import type { WarChatUrlKind } from './war-chat-markdown.js';
import type { WarChatMarkdownHost } from './war-chat-markdown-internals.js';
import { renderInline } from './markdown-inline-render.js';

/** Resolves a link or image URL through the host transform and protocol rules. */
export function resolveUrl(element: WarChatMarkdownHost, url: string, kind: WarChatUrlKind): string | null {
    if (!element.urlTransform) return url;
    const next = element.urlTransform(url, kind);
    return typeof next === 'string' ? next : null;
  }

/** Announces a blocked link or image. */
export function emitBlocked(element: WarChatMarkdownHost, kind: WarChatUrlKind, url: string, reason: string) {
    element.emit('chat-content-blocked', { kind, url, reason });
  }

/** Renders a link node as an anchor or as plain text when it is blocked. */
export function renderLink(element: WarChatMarkdownHost, n: Extract<Inline, { t: 'link' }>) {
    const children = renderInline(element, n.children);
    if (n.disabled) return html`<a aria-disabled="true">${children}</a>`;
    const transformed = resolveUrl(element, n.href, 'link');
    const href =
      transformed === null
        ? null
        : safeLink(transformed, {
            allowedProtocols: element.allowedProtocols,
            linkBase: element.linkBase || undefined,
          });
    if (!href) {
      emitBlocked(element, 'link', n.href, 'protocol');
      return html`<span>${children}</span>`;
    }
    return html`<a
      href=${href}
      target=${element.linkTarget}
      rel="noopener noreferrer nofollow"
      @click=${(event: Event) => handleLinkClick(element, event, href, n)}
      >${children}</a
    >`;
  }

/** Dispatches the cancelable link-click event. */
export function handleLinkClick(element: WarChatMarkdownHost, event: Event, href: string, n: Extract<Inline, { t: 'link' }>) {
    const text = (event.currentTarget as HTMLElement).textContent ?? '';
    void n;
    if (!element.emit('chat-link-click', { href, text }, { cancelable: true }))
      event.preventDefault();
  }
