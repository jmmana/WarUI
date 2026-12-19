/** JSON, HTML and Markdown serialization, sanitized HTML parsing and versioned migration. */
import { normalizeDoc, stableStringify } from './rte-doc.js';
import {
  isSafeCssValue,
  richTextValueAttr,
  richTextValueCss,
} from './rte-marks.js';
import {
  attrStr,
  isSafeUrl,
  type RichTextMark,
  type RichTextNode,
  type RichTextSchema,
} from './rte-schema.js';

import { esc, escAttr } from './rte-serialize-json.js';
export interface RichTextHtmlOptions {
  dataAttributes?: boolean;
  /** Element name per mark, for example `{ bold: 'b' }`. */
  tags?: Record<string, string>;
  /** Emit the highlight color as `data-color` (default true). */
  multicolor?: boolean;
}
const MARK_TAGS: Record<string, string> = {
  bold: 'strong',
  italic: 'em',
  underline: 'u',
  strike: 's',
  code: 'code',
  subscript: 'sub',
  superscript: 'sup',
};
function renderMarks(
  marks: readonly RichTextMark[] | undefined,
  inner: string,
  options: RichTextHtmlOptions = {},
): string {
  const tags = options.tags;
  let out = inner;
  for (const m of [...(marks ?? [])].reverse()) {
    if (m.type === 'link')
      out = `<a href="${escAttr(attrStr(m.attrs?.['href']))}"${m.attrs?.['title'] ? ` title="${escAttr(attrStr(m.attrs['title']))}"` : ''}>${out}</a>`;
    else if (m.type === 'highlight') {
      const color = attrStr(m.attrs?.['color']);
      out =
        options.multicolor !== false && color
          ? `<mark data-color="${escAttr(color)}">${out}</mark>`
          : `<mark>${out}</mark>`;
    } else if (richTextValueCss[m.type]) {
      const v = attrStr(m.attrs?.[richTextValueAttr[m.type]!]);
      out = isSafeCssValue(v)
        ? `<span style="${escAttr(`${richTextValueCss[m.type]}: ${v}`)}">${out}</span>`
        : out;
    } else if (MARK_TAGS[m.type]) {
      const tag = tags?.[m.type] ?? MARK_TAGS[m.type];
      out =
        tag === 'span' && m.type === 'underline'
          ? `<span style="text-decoration: underline">${out}</span>`
          : `<${tag}>${out}</${tag}>`;
    } else
      out = `<span data-mark="${escAttr(m.type)}"${m.attrs ? ` data-attrs="${escAttr(JSON.stringify(m.attrs))}"` : ''}>${out}</span>`;
  }
  return out;
}
/** Executes renderNodeHTML. */
export function renderNodeHTML(
  node: RichTextNode,
  options: RichTextHtmlOptions = {},
): string {
  const kids = (node.content ?? [])
    .map((c) => renderNodeHTML(c, options))
    .join('');
  const a = node.attrs ?? {};
  const extra =
    options.dataAttributes && node.attrs
      ? ` data-attrs="${escAttr(JSON.stringify(node.attrs))}"`
      : '';
  switch (node.type) {
    case 'text':
      return renderMarks(node.marks, esc(node.text ?? ''), options);
    case 'doc':
      return kids;
    case 'paragraph':
      return `<p${extra}>${kids}</p>`;
    case 'heading': {
      const level = Math.min(6, Math.max(1, Number(a['level'] ?? 1)));
      return `<h${level}${extra}>${kids}</h${level}>`;
    }
    case 'blockquote':
      return `<blockquote${extra}>${kids}</blockquote>`;
    case 'code_block':
      return `<pre${extra}><code${a['language'] ? ` class="language-${escAttr(attrStr(a['language']))}"` : ''}>${kids}</code></pre>`;
    case 'horizontal_rule':
      return `<hr${extra}>`;
    case 'bullet_list':
      return `<ul${extra}>${kids}</ul>`;
    case 'ordered_list':
      return `<ol${Number(a['start'] ?? 1) !== 1 ? ` start="${attrStr(a['start'])}"` : ''}${extra}>${kids}</ol>`;
    case 'list_item':
      return `<li${extra}>${kids}</li>`;
    case 'hard_break':
      return '<br>';
    case 'image':
      return renderMarks(
        node.marks,
        `<img src="${escAttr(attrStr(a['src']))}" alt="${escAttr(attrStr(a['alt']))}"${a['title'] ? ` title="${escAttr(attrStr(a['title']))}"` : ''}>`,
        options,
      );
    case 'mention':
      return `<span data-mention="${escAttr(attrStr(a['id']))}" data-label="${escAttr(attrStr(a['label']))}">${esc(attrStr(a['label']))}</span>`;
    default:
      return `<div data-node="${escAttr(node.type)}"${node.attrs ? ` data-attrs="${escAttr(JSON.stringify(node.attrs))}"` : ''}>${kids}</div>`;
  }
}
export const toHTML = (
  doc: RichTextNode,
  options: RichTextHtmlOptions = {},
): string => renderNodeHTML(doc, options);

export const MARK_FROM_TAG: Record<string, string> = {
  STRONG: 'bold',
  B: 'bold',
  EM: 'italic',
  I: 'italic',
  U: 'underline',
  S: 'strike',
  DEL: 'strike',
  STRIKE: 'strike',
  CODE: 'code',
  SUB: 'subscript',
  SUP: 'superscript',
};
