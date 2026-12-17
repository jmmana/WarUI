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

import { DROP_TAGS, appendHtmlImageNode, appendHtmlTextNode, readHtmlDataAttrs, resolveHtmlElementMark, resolveHtmlStyleMarks, type RichTextParseOptions, type RichTextParseResult } from './rte-serialize-html-marks.js';
export type { RichTextParseOptions, RichTextParseResult };

type BlockBuilder = (type: string, attrs?: Record<string, unknown>, asPre?: boolean) => void;

/** Dispatches structural HTML block tags (P, DIV, H1-H6, BLOCKQUOTE) into RichTextNode entries. */
function walkStructuralTag(tag: string, el: Element, da: Record<string, unknown> | undefined, marks: RichTextMark[], into: RichTextNode[], pre: boolean, block: BlockBuilder, options: RichTextParseOptions, removed: string[]): boolean {
  switch (tag) {
        case 'P':
        case 'DIV':
          if (
            tag === 'DIV' &&
            !Array.from(el.childNodes).some(
              (c) =>
                c.nodeType === 1 &&
                /^(P|DIV|UL|OL|H[1-6]|BLOCKQUOTE|PRE)$/i.test(
                  (c as Element).tagName,
                ),
            )
          )
            block('paragraph', da);
          else if (tag === 'DIV') walkHtmlNodes(el, marks, into, pre, options, removed);
          else block('paragraph', da);
          return true;
        case 'H1':
        case 'H2':
        case 'H3':
        case 'H4':
        case 'H5':
        case 'H6':
          block('heading', { ...(da ?? {}), level: Number(tag[1]) });
          return true;
        case 'BLOCKQUOTE':
          block('blockquote', da);
          return true;
    default: return false;
  }
}

/** Dispatches PRE, HR, UL, OL, LI, BR, and IMG HTML tags into RichTextNode entries. */
function walkContentTag(tag: string, el: Element, da: Record<string, unknown> | undefined, marks: RichTextMark[], into: RichTextNode[], pre: boolean, block: BlockBuilder, options: RichTextParseOptions, removed: string[]): void {
  const { schema } = options;
  switch (tag) {
        case 'PRE': {
          const code = el.querySelector('code');
          const lang = /language-([\w-]+)/.exec(
            code?.getAttribute('class') ?? '',
          )?.[1];
          if (!schema.hasNode('code_block')) {
            walkHtmlNodes(el, marks, into, true, options, removed);
            break;
          }
          const kids: RichTextNode[] = [];
          const text = el.textContent ?? '';
          if (text) kids.push({ type: 'text', text });
          into.push({
            type: 'code_block',
            ...(lang ? { attrs: { language: lang } } : {}),
            content: kids,
          });
          break;
        }
        case 'HR':
          if (schema.hasNode('horizontal_rule'))
            into.push({ type: 'horizontal_rule' });
          break;
        case 'UL':
          block('bullet_list', da);
          break;
        case 'OL':
          block('ordered_list', {
            ...(da ?? {}),
            ...(el.getAttribute('start')
              ? { start: Number(el.getAttribute('start')) }
              : {}),
          });
          break;
        case 'LI':
          block('list_item', da);
          break;
        case 'BR':
          if (schema.hasNode('hard_break')) into.push({ type: 'hard_break' });
          break;
    case 'IMG': appendHtmlImageNode(el, marks, into, options, removed); break;
    default: walkHtmlNodes(el, marks, into, pre, options, removed);
  }
}

/** Applies inline marks found on an element and walks its children; returns true if handled. */
function walkElementMarks(el: Element, tag: string, marks: RichTextMark[], into: RichTextNode[], pre: boolean, options: RichTextParseOptions, removed: string[]): boolean {
  const m = resolveHtmlElementMark(el, options, removed);
  const found = [...(m ? [m] : []), ...(tag === 'SPAN' ? resolveHtmlStyleMarks(el, options) : [])];
  if (!found.length) return false;
  let cur = marks;
  for (const mk of found) {
    if (!options.schema.hasMark(mk.type)) { if (options.stripUnknownMarks === false) removed.push(`mark:${mk.type}`); }
    else cur = [...cur.filter((x) => x.type !== mk.type), mk];
  }
  walkHtmlNodes(el, cur, into, pre, options, removed);
  return true;
}

/** Walks one HTML Element node, resolving marks, mentions, data-node blocks, and standard tags. */
function walkHtmlElement(el: Element, marks: RichTextMark[], into: RichTextNode[], pre: boolean, options: RichTextParseOptions, removed: string[]): void {
  const { schema } = options;
  const tag = el.tagName.toUpperCase();
  if (DROP_TAGS.has(tag) || (el.getAttribute('contenteditable') === 'false' && el.hasAttribute('data-drop'))) { removed.push(tag.toLowerCase()); return; }
  if (walkElementMarks(el, tag, marks, into, pre, options, removed)) return;
      const dn = el.getAttribute('data-node');
      const block = (
        type: string,
        attrs?: Record<string, unknown>,
        asPre = pre,
      ): void => {
        if (!schema.hasNode(type)) return walkHtmlNodes(el, marks, into, asPre, options, removed);
        const kids: RichTextNode[] = [];
        walkHtmlNodes(el, marks, kids, asPre, options, removed);
        const n: RichTextNode = { type, content: kids };
        if (attrs && Object.keys(attrs).length) n.attrs = attrs;
        into.push(n);
      };
      if (el.hasAttribute('data-mention')) {
        into.push({
          type: 'mention',
          attrs: {
            id: el.getAttribute('data-mention') ?? '',
            label: el.getAttribute('data-label') ?? el.textContent ?? '',
          },
        });
        return;
      }
      if (dn) {
        block(dn, readHtmlDataAttrs(el));
        return;
      }
      const da = readHtmlDataAttrs(el);
  if (!walkStructuralTag(tag, el, da, marks, into, pre, block, options, removed))
    walkContentTag(tag, el, da, marks, into, pre, block, options, removed);
}

/** Recursively walks DOM childNodes into RichTextNode arrays. */
function walkHtmlNodes(parent: Node, marks: RichTextMark[], into: RichTextNode[], pre: boolean, options: RichTextParseOptions, removed: string[]): void {
  for (const child of Array.from(parent.childNodes)) {
    if (child.nodeType === 3) { appendHtmlTextNode(child, marks, into, pre, options); continue; }
    if (child.nodeType === 1) walkHtmlElement(child as Element, marks, into, pre, options, removed);
  }
}

/** Parses an HTML string into raw RichTextNode trees and a list of stripped tags/URLs. */
export function parseHTML(html: string, options: RichTextParseOptions): RichTextParseResult {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
  const removed: string[] = [];
  const out: RichTextNode[] = [];
  walkHtmlNodes(doc.body, [], out, false, options, removed);
  return { nodes: out, removed: [...new Set(removed)] };
}

/** Parses HTML into a normalized document. */
export function fromHTML(
  html: string,
  schema: RichTextSchema,
  options: Partial<RichTextParseOptions> = {},
): RichTextNode {
  const { nodes } = parseHTML(html, { schema, ...options });
  return normalizeDoc(schema, { type: schema.top, content: nodes }).doc;
}

// Markdown
