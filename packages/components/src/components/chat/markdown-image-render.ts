import { checkImage } from './markdown-core.js';
import { html, nothing } from 'lit';
import type { WarChatMarkdownHost } from './war-chat-markdown-internals.js';
import { getMarkdownStrings } from './markdown-strings.js';
import { resolveUrl, emitBlocked } from './markdown-link-render.js';

/** Renders an image node, or its blocked placeholder. */
export function renderImage(element: WarChatMarkdownHost, src: string, alt: string) {
    const transformed = resolveUrl(element, src, 'image');
    const verdict =
      transformed === null
        ? ({ ok: false, reason: 'invalid' } as const)
        : checkImage(transformed, {
            allowedImageOrigins: element.allowedImageOrigins,
            allowDataImages: element.allowDataImages,
            linkBase: element.linkBase || undefined,
          });
    if (verdict.ok)
      return html`<img
        src=${verdict.src}
        alt=${alt}
        loading="lazy"
        referrerpolicy="no-referrer"
      />`;
    if (element.loaded.has(src) && transformed && /^https?:/i.test(transformed))
      return html`<img
        src=${transformed}
        alt=${alt}
        loading="lazy"
        referrerpolicy="no-referrer"
      />`;
    emitBlocked(element, 'image', src, verdict.reason);
    return html`<span part="blocked-image"
      ><span>${alt || getMarkdownStrings(element).image}</span>${
        verdict.reason === 'origin'
          ? html`<button
              type="button"
              @click=${() => (element.loaded = new Set([...element.loaded, src]))}
            >
              ${getMarkdownStrings(element).loadImage}
            </button>`
          : nothing
      }</span
    >`;
  }
