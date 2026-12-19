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


export interface RichTextLossyReport {
  path: string;
  kind: string;
  fallback: string;
}
export interface RichTextMarkdownOptions {
  flavor?: 'commonmark' | 'gfm';
  onLossyConversion?: (report: RichTextLossyReport) => void;
}
const MD_ESC = /([\\`*_[\]<>~|])/g;
function mdText(text: string, atLineStart: boolean): string {
  let t = text.replace(MD_ESC, '\\$1');
  if (atLineStart) t = t.replace(/^(\s*)([#+-]|\d+[.)]|=+)(\s|$)/, '$1\\$2$3');
  return t;
}
type LossyCallback = (path: string, kind: string, fallback: string) => void;

/** Returns the opening or closing Markdown delimiter for one mark. */
function resolveMarkdownDelimiter(m: RichTextMark, close: boolean, p: string, gfm: boolean, lossy: LossyCallback): string {
      switch (m.type) {
        case 'bold':
          return '**';
        case 'italic':
          return '_';
        case 'code':
          return '`';
        case 'strike':
          if (gfm) return '~~';
          if (!close) lossy(p, 'strike', 'plain text');
          return '';
        case 'link':
          return close ? `](${attrStr(m.attrs?.['href'])})` : '[';
        default:
          if (!close) lossy(p, `mark:${m.type}`, 'plain text');
          return '';
      }
}

/** Serializes inline children and nested marks of a textblock into Markdown. */
function renderMarkdownInline(node: RichTextNode, path: string, gfm: boolean, lossy: LossyCallback): string {
  const kids = node.content ?? [];
  let out = '';
  let open: RichTextMark[] = [];
    kids.forEach((c, i) => {
      const marks = c.type === 'text' ? (c.marks ?? []) : [];
      let k = 0;
      while (
        k < open.length &&
        k < marks.length &&
        open[k]!.type === marks[k]!.type &&
        stableStringify(open[k]!.attrs ?? {}) ===
          stableStringify(marks[k]!.attrs ?? {})
      )
        k++;
      for (let j = open.length - 1; j >= k; j--)
        out += resolveMarkdownDelimiter(open[j]!, true, `${path}/${i}`, gfm, lossy);
      for (let j = k; j < marks.length; j++)
        out += resolveMarkdownDelimiter(marks[j]!, false, `${path}/${i}`, gfm, lossy);
      open = [...marks];
      if (c.type === 'text')
        out += marks.some((m) => m.type === 'code')
          ? c.text!
          : mdText(c.text!, out === '' || out.endsWith('\n'));
      else if (c.type === 'hard_break') out += '\\\n';
      else if (c.type === 'image')
        out += `![${mdText(attrStr(c.attrs?.['alt']), false)}](${attrStr(c.attrs?.['src'])})`;
      else if (c.type === 'mention') {
        lossy(`${path}/${i}`, 'mention', 'label text');
        out += mdText(attrStr(c.attrs?.['label']), false);
      } else lossy(`${path}/${i}`, c.type, 'dropped');
    });
    for (let j = open.length - 1; j >= 0; j--)
      out += resolveMarkdownDelimiter(open[j]!, true, path, gfm, lossy);
    return out;
}

/** Serializes one block node into Markdown output lines. */
function renderMarkdownBlock(node: RichTextNode, path: string, prefix: string, gfm: boolean, lossy: LossyCallback): string[] {
    const a = node.attrs ?? {};
    switch (node.type) {
      case 'paragraph':
        return [renderMarkdownInline(node, path, gfm, lossy)];
      case 'heading':
        return [`${'#'.repeat(Number(a['level'] ?? 1))} ${renderMarkdownInline(node, path, gfm, lossy)}`];
      case 'horizontal_rule':
        return ['---'];
      case 'code_block':
        return [
          '```' + attrStr(a['language']),
          ...(node.content?.map((c) => c.text ?? '').join('') ?? '').split(
            '\n',
          ),
          '```',
        ];
      case 'blockquote':
        return renderMarkdownBlocks(node.content ?? [], path, prefix, gfm, lossy).map((l) =>
          l ? `> ${l}` : '>',
        );
      case 'bullet_list':
      case 'ordered_list': {
        const out: string[] = [];
        (node.content ?? []).forEach((li, i) => {
          const marker =
            node.type === 'bullet_list'
              ? '- '
              : `${Number(a['start'] ?? 1) + i}. `;
          const inner = renderMarkdownBlocks(li.content ?? [], `${path}/${i}`, prefix, gfm, lossy);
          inner.forEach((l, j) =>
            out.push(
              j === 0 ? marker + l : l ? ' '.repeat(marker.length) + l : l,
            ),
          );
        });
        return out;
      }
      default:
        lossy(path, node.type, 'plain text');
        return [renderMarkdownInline(node, path, gfm, lossy)];
    }
}

/** Serializes a sequence of block nodes into Markdown lines separated by blank lines. */
function renderMarkdownBlocks(nodes: RichTextNode[], path: string, prefix: string, gfm: boolean, lossy: LossyCallback): string[] {
    const out: string[] = [];
    nodes.forEach((n, i) => {
      const prev = nodes[i - 1];
      const tight =
        prev && (prev.type === 'list_item' || n.type === 'list_item');
      if (out.length && !tight) out.push('');
      out.push(...renderMarkdownBlock(n, `${path}/${i}`, prefix, gfm, lossy));
    });
    return out;
}

/** Serializes a RichTextNode document into CommonMark or GFM Markdown. */
export function toMarkdown(_schema: RichTextSchema, doc: RichTextNode, options: RichTextMarkdownOptions = {}): string {
  const gfm = options.flavor === 'gfm';
  const lossy: LossyCallback = (path, kind, fallback) => options.onLossyConversion?.({ path, kind, fallback });
  return renderMarkdownBlocks(doc.content ?? [], '', '', gfm, lossy).join('\n');
}
