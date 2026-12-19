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

import { MARK_FROM_TAG } from './rte-serialize-html-out.js';

export const DROP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'IFRAME',
  'OBJECT',
  'EMBED',
  'LINK',
  'META',
  'NOSCRIPT',
  'TEMPLATE',
  'FORM',
  'INPUT',
  'BUTTON',
  'TEXTAREA',
  'SELECT',
  'SVG',
  'MATH',
  'HEAD',
  'TITLE',
]);
export interface RichTextParseOptions {
  schema: RichTextSchema;
  /** Drop marks that the schema does not know (default true). */
  stripUnknownMarks?: boolean;
  /** Treat newlines in text as hard breaks (default false: spaces). */
  preserveNewlines?: boolean;
  protocols?: readonly string[];
  /** The font stacks that may stay in the content; other font families follow `fontPolicy`. */
  fontStacks?: readonly string[];
  /** `strip` drops unknown families, `map` picks the stack with the same first family. */
  fontPolicy?: 'strip' | 'map';
}
export interface RichTextParseResult {
  nodes: RichTextNode[];
  removed: string[];
}
/** Parses untrusted HTML into schema-shaped nodes (not yet normalized). Scripts, handlers and unsafe URLs never survive. */
const firstFamily = (stack: string): string =>
  (stack.split(',')[0] ?? '')
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .toLowerCase();
/** The configured stack for a pasted font family, or undefined when it is not allowed. */
export function allowedFont(
  value: string,
  stacks: readonly string[],
  policy: 'strip' | 'map' = 'strip',
): string | undefined {
  if (stacks.includes(value)) return value;
  if (policy !== 'map') return undefined;
  return stacks.find((s) => firstFamily(s) === firstFamily(value));
}

const STYLE_MARKS: Record<string, string> = { color: 'textColor', 'background-color': 'backgroundColor', 'font-family': 'fontFamily', 'font-size': 'fontSize' };

/** Appends a node to `list`, coalescing adjacent text nodes with identical marks. */
export function pushHtmlNode(list: RichTextNode[], n: RichTextNode): void {
    const last = list[list.length - 1];
    if (
      n.type === 'text' &&
      last?.type === 'text' &&
      stableStringify(last.marks ?? []) === stableStringify(n.marks ?? [])
    )
      last.text += n.text!;
    else list.push(n);
}

/** Resolves an inline RichTextMark from an HTML element tag, href, or data-mark attribute. */
export function resolveHtmlElementMark(el: Element, options: RichTextParseOptions, removed: string[]): RichTextMark | null {
    const tag = el.tagName;
    if (tag === 'A') {
      const href = el.getAttribute('href') ?? '';
      if (!isSafeUrl(href, options.protocols)) {
        removed.push('unsafe-url');
        return null;
      }
      const title = el.getAttribute('title');
      return { type: 'link', attrs: { href, ...(title ? { title } : {}) } };
    }
    if (tag === 'MARK') {
      const color = el.getAttribute('data-color');
      return {
        type: 'highlight',
        ...(color && isSafeCssValue(color) ? { attrs: { color } } : {}),
      };
    }
    const dm = el.getAttribute('data-mark');
    if (dm) {
      try {
        const attrs = el.getAttribute('data-attrs');
        return {
          type: dm,
          ...(attrs
            ? { attrs: JSON.parse(attrs) as Record<string, unknown> }
            : {}),
        };
      } catch {
        return { type: dm };
      }
    }
    const style = (el.getAttribute('style') ?? '').toLowerCase();
    if (tag === 'SPAN') {
      if (/font-weight:\s*(bold|[6-9]00)/.test(style)) return { type: 'bold' };
      if (/font-style:\s*italic/.test(style)) return { type: 'italic' };
      if (/text-decoration[^;]*underline/.test(style))
        return { type: 'underline' };
    }
    return MARK_FROM_TAG[tag] ? { type: MARK_FROM_TAG[tag] } : null;
}

/** Extracts inline CSS style marks (color, background-color, font-family, font-size) from an element. */
export function resolveHtmlStyleMarks(el: Element, options: RichTextParseOptions): RichTextMark[] {
    const out: RichTextMark[] = [];
    for (const decl of (el.getAttribute('style') ?? '').split(';')) {
      const at = decl.indexOf(':');
      if (at < 0) continue;
      const type = STYLE_MARKS[decl.slice(0, at).trim().toLowerCase()];
      const value = decl.slice(at + 1).trim();
      if (
        type &&
        value &&
        !/^(inherit|initial|unset|revert)$/i.test(value) &&
        isSafeCssValue(value)
      ) {
        let v: string | undefined = value;
        if (type === 'fontFamily' && options.fontStacks)
          v = allowedFont(value, options.fontStacks, options.fontPolicy);
        if (v) out.push({ type, attrs: { [richTextValueAttr[type]!]: v } });
      }
    }
    return out;
}

/** Parses a JSON-encoded `data-attrs` attribute on an HTML element. */
export function readHtmlDataAttrs(el: Element): Record<string, unknown> | undefined {
    const raw = el.getAttribute('data-attrs');
    if (!raw) return undefined;
    try {
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return undefined;
    }
}

/** Converts a DOM Text node into RichTextNode text and optional hard_break entries. */
export function appendHtmlTextNode(child: Node, marks: RichTextMark[], into: RichTextNode[], pre: boolean, options: RichTextParseOptions): void {
        let text = child.textContent ?? '';
        if (!pre)
          text = options.preserveNewlines
            ? text.replace(/[ \t\f]+/g, ' ')
            : text.replace(/\s+/g, ' ');
        if (options.preserveNewlines && !pre && text.includes('\n')) {
          const parts = text.split('\n');
          parts.forEach((p, i) => {
            if (p)
              pushHtmlNode(into, {
                type: 'text',
                text: p,
                ...(marks.length ? { marks } : {}),
              });
            if (i < parts.length - 1) into.push({ type: 'hard_break' });
          });
        } else if (text)
          pushHtmlNode(into, {
            type: 'text',
            text,
            ...(marks.length ? { marks } : {}),
          });
}

/** Parses an HTML `<img>` element into an image node if its URL passes protocol checks. */
export function appendHtmlImageNode(el: Element, marks: RichTextMark[], into: RichTextNode[], options: RichTextParseOptions, removed: string[]): void {
          const src = el.getAttribute('src') ?? '';
          if (
            !isSafeUrl(
              src,
              [...(options.protocols ?? ['http:', 'https:']), 'data:'].filter(
                (p) =>
                  p !== 'data:' ||
                  /^data:image\/(png|jpe?g|gif|webp);/i.test(src),
              ),
            )
          ) {
            removed.push('unsafe-url');
            return;
          }
          if (options.schema.hasNode('image'))
            into.push({
              type: 'image',
              attrs: {
                src,
                alt: el.getAttribute('alt') ?? '',
                ...(el.getAttribute('title')
                  ? { title: el.getAttribute('title')! }
                  : {}),
              },
              ...(marks.length ? { marks } : {}),
            });
}
