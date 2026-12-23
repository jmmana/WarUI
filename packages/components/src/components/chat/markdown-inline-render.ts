import type { Inline } from './markdown-core.js';
import { html } from 'lit';
import type { WarChatMarkdownHost } from './war-chat-markdown-internals.js';
import { renderCitationText } from './markdown-citations.js';
import { renderLink } from './markdown-link-render.js';
import { renderImage } from './markdown-image-render.js';

/** Renders inline nodes. */
export function renderInline(element: WarChatMarkdownHost, nodes: Inline[]): unknown[] {
    return nodes.map((n) => {
      switch (n.t) {
        case 'text':
          return renderCitationText(element, n.text);
        case 'strong':
          return html`<strong>${renderInline(element, n.children)}</strong>`;
        case 'em':
          return html`<em>${renderInline(element, n.children)}</em>`;
        case 'del':
          return html`<del>${renderInline(element, n.children)}</del>`;
        case 'code':
          return html`<code>${n.text}</code>`;
        case 'link':
          return renderLink(element, n);
        case 'image':
          return renderImage(element, n.src, n.alt);
      }
    });
  }
