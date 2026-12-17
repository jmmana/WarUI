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


/** Appends text to a node list, coalescing adjacent text nodes with matching marks. */
function appendMdText(out: RichTextNode[], marks: RichTextMark[], s: string): void {
  if (!s) return;
  const last = out[out.length - 1];
  if (last?.type === 'text' && stableStringify(last.marks ?? []) === stableStringify(marks)) last.text += s;
  else out.push({ type: 'text', text: s, ...(marks.length ? { marks } : {}) });
}

/** Adds a schema-valid mark to a mark list, sorted by schema rank. */
function addMdMark(schema: RichTextSchema, marks: RichTextMark[], m: RichTextMark): RichTextMark[] {
  return schema.hasMark(m.type) ? [...marks, m].sort((x, y) => schema.marks[x.type]!.rank - schema.marks[y.type]!.rank) : marks;
}

/** Attempts to match a paired inline Markdown delimiter (`**`, `~~`, `_`, `*`) starting at `i`. */
function matchMdPair(src: string, i: number, d: string, mark: string, schema: RichTextSchema, marks: RichTextMark[], out: RichTextNode[]): number {
  if (!src.startsWith(d, i)) return -1;
  let j = i + d.length;
  for (; j < src.length; j++) {
    if (src[j] === '\\') j++;
    else if (src.startsWith(d, j) && j > i + d.length) break;
  }
  if (j >= src.length || !src.startsWith(d, j)) return -1;
  out.push(...parseInline(src.slice(i + d.length, j), schema, addMdMark(schema, marks, { type: mark })));
  return j + d.length;
}

/** Attempts to match a Markdown image or link at index `i`, returning the next index or -1. */
function matchMdLinkOrImage(src: string, i: number, schema: RichTextSchema, marks: RichTextMark[], out: RichTextNode[]): number {
  if (src[i] === '!' && src[i + 1] === '[') {
    const m = /^!\[((?:\\.|[^\]])*)\]\(([^)\s]*)\)/.exec(src.slice(i));
    if (m && schema.hasNode('image')) { out.push({ type: 'image', attrs: { src: m[2]!, alt: m[1]!.replace(/\\(.)/g, '$1') } }); return i + m[0].length; }
  }
  if (src[i] === '[') {
    const m = /^\[((?:\\.|[^\]])*)\]\(([^)\s]*)\)/.exec(src.slice(i));
    if (m) { out.push(...parseInline(m[1]!, schema, addMdMark(schema, marks, { type: 'link', attrs: { href: m[2]! } }))); return i + m[0].length; }
  }
  return -1;
}

/** Parses inline Markdown formatting (escapes, code, emphasis, links, images) into RichTextNode entries. */
function parseInline(src: string, schema: RichTextSchema, marks: RichTextMark[] = []): RichTextNode[] {
  const out: RichTextNode[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i]!;
    if (c === '\\') {
      if (src[i + 1] === '\n') { if (schema.hasNode('hard_break')) out.push({ type: 'hard_break' }); i += 2; }
      else { appendMdText(out, marks, src[i + 1] ?? '\\'); i += 2; }
      continue;
    }
    if (c === '`') {
      const end = src.indexOf('`', i + 1);
      if (end > i) { out.push({ type: 'text', text: src.slice(i + 1, end), marks: addMdMark(schema, marks, { type: 'code' }) }); i = end + 1; continue; }
    }
    let next = -1;
    for (const [d, mk] of [['**', 'bold'], ['~~', 'strike'], ['_', 'italic'], ...(c === '*' ? [['*', 'italic']] : [])] as const) {
      next = matchMdPair(src, i, d, mk, schema, marks, out);
      if (next >= 0) break;
    }
    if (next >= 0) { i = next; continue; }
    const linkNext = matchMdLinkOrImage(src, i, schema, marks, out);
    if (linkNext >= 0) { i = linkNext; continue; }
    appendMdText(out, marks, c);
    i++;
  }
  return out;
}

/** Parses a contiguous Markdown bullet or ordered list starting at line index `start`. */
function parseMarkdownList(ls: string[], startIndex: number, li: RegExpExecArray, schema: RichTextSchema): { node: RichTextNode; next: number } {
  let i = startIndex;
        const ordered = /\d/.test(li[2]!);
        const indent = li[1]!.length;
        const items: RichTextNode[] = [];
        const start = ordered ? Number(/\d+/.exec(li[2]!)![0]) : 1;
        while (i < ls.length) {
          const m = /^(\s*)([-*+]|\d+[.)]) (.*)$/.exec(ls[i]!);
          if (!m || m[1]!.length !== indent || /\d/.test(m[2]!) !== ordered)
            break;
          const width = m[1]!.length + m[2]!.length + 1;
          const body = [m[3]!];
          i++;
          while (
            i < ls.length &&
            ls[i]!.trim() &&
            /^\s+/.test(ls[i]!) &&
            ls[i]!.search(/\S/) >= width
          )
            body.push(ls[i++]!.slice(width));
          items.push({ type: 'list_item', content: parseMarkdownBlocks(body, schema) });
        }
        return { node: {
          type: ordered ? 'ordered_list' : 'bullet_list',
          ...(ordered && start !== 1 ? { attrs: { start } } : {}),
          content: items,
        }, next: i };
}

/** Parses Markdown lines into block-level RichTextNode structures. */
function parseMarkdownBlocks(ls: string[], schema: RichTextSchema): RichTextNode[] {
  const out: RichTextNode[] = [];
  let i = 0;
  while (i < ls.length) {
    const line = ls[i]!;
    if (!line.trim()) { i++; continue; }
    const fence = /^```(.*)$/.exec(line);
    if (fence) {
      const body: string[] = []; i++;
      while (i < ls.length && !ls[i]!.startsWith('```')) body.push(ls[i++]!);
      i++; const language = fence[1]!.trim();
      out.push({ type: 'code_block', ...(language ? { attrs: { language } } : {}), content: body.length ? [{ type: 'text', text: body.join('\n') }] : [] });
      continue;
    }
    const h = /^(#{1,6}) (.*)$/.exec(line);
    if (h) { out.push({ type: 'heading', attrs: { level: h[1]!.length }, content: parseInline(h[2]!, schema) }); i++; continue; }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) { out.push({ type: 'horizontal_rule' }); i++; continue; }
    if (line.startsWith('>')) {
      const body: string[] = [];
      while (i < ls.length && ls[i]!.startsWith('>')) body.push(ls[i++]!.replace(/^> ?/, ''));
      out.push({ type: 'blockquote', content: parseMarkdownBlocks(body, schema) });
      continue;
    }
    const li = /^(\s*)([-*+]|\d+[.)]) (.*)$/.exec(line);
    if (li) { const res = parseMarkdownList(ls, i, li, schema); out.push(res.node); i = res.next; continue; }
    const para: string[] = [line]; i++;
    while (i < ls.length && ls[i]!.trim() && !/^(#{1,6} |```|>|\s*([-*+]|\d+[.)]) )/.test(ls[i]!)) para.push(ls[i++]!);
    out.push({ type: 'paragraph', content: parseInline(para.join('\n'), schema) });
  }
  return out;
}

/** Parses a Markdown string into a normalized RichTextNode document. */
export function fromMarkdown(md: string, schema: RichTextSchema): RichTextNode {
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  return normalizeDoc(schema, { type: schema.top, content: parseMarkdownBlocks(lines, schema) }).doc;
}
