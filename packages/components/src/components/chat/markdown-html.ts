import type { Inline, Block } from './markdown-types.js';
import { esc } from './markdown-text.js';
import { safeLink } from './markdown-links.js';

function inlineHtml(nodes: Inline[]): string {
  return nodes
    .map((n): string => {
      switch (n.t) {
        case 'text':
          return esc(n.text);
        case 'code':
          return `<code>${esc(n.text)}</code>`;
        case 'image':
          return esc(n.alt);
        case 'link': {
          const href = safeLink(n.href);
          return href && !n.disabled
            ? `<a href="${esc(href)}">${inlineHtml(n.children)}</a>`
            : inlineHtml(n.children);
        }
        default:
          return `<${n.t === 'strong' ? 'strong' : n.t === 'em' ? 'em' : 'del'}>${inlineHtml(n.children)}</${n.t === 'strong' ? 'strong' : n.t === 'em' ? 'em' : 'del'}>`;
      }
    })
    .join('');
}


/** Escaped HTML for the clipboard. Only produced from the parsed tree, never from raw input. */
export function blocksToHtml(blocks: Block[]): string {
  return blocks
    .map((b): string => {
      switch (b.t) {
        case 'heading':
          return `<h${Math.min(6, b.level)}>${inlineHtml(b.children)}</h${Math.min(6, b.level)}>`;
        case 'paragraph':
          return `<p>${inlineHtml(b.children)}</p>`;
        case 'code':
          return `<pre><code>${esc(b.text)}</code></pre>`;
        case 'quote':
          return `<blockquote>${blocksToHtml(b.children)}</blockquote>`;
        case 'list': {
          const tag = b.ordered ? 'ol' : 'ul';
          return `<${tag}>${b.items.map((it) => `<li>${blocksToHtml(it.children)}</li>`).join('')}</${tag}>`;
        }
        case 'table':
          return `<table><thead><tr>${b.head.map((h) => `<th>${inlineHtml(h)}</th>`).join('')}</tr></thead><tbody>${b.rows
            .map(
              (r) =>
                `<tr>${r.map((c) => `<td>${inlineHtml(c)}</td>`).join('')}</tr>`,
            )
            .join('')}</tbody></table>`;
        case 'hr':
          return '<hr>';
      }
    })
    .join('');
}
