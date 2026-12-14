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

export const RICH_TEXT_FORMAT_VERSION = 1;
export interface RichTextEnvelope {
  format: 'warui-richtext';
  version: number;
  schemaVersion?: number;
  doc: RichTextNode;
}
export interface RichTextJsonOptions {
  stableKeyOrder?: boolean;
  schemaVersion?: number;
  fillDefaults?: boolean;
}
function withDefaults(
  schema: RichTextSchema,
  node: RichTextNode,
): RichTextNode {
  const out: RichTextNode = { type: node.type };
  const t = schema.nodes[node.type];
  const attrs = {
    ...(t ? (schema.defaultAttrs(node.type) ?? {}) : {}),
    ...(node.attrs ?? {}),
  };
  if (Object.keys(attrs).length) out.attrs = attrs;
  if (node.text !== undefined) out.text = node.text;
  if (node.marks?.length) {
    out.marks = node.marks.map((m) => {
      const d: Record<string, unknown> = {};
      for (const [k, a] of Object.entries(
        schema.marks[m.type]?.spec.attrs ?? {},
      ))
        if (a.default !== undefined) d[k] = a.default;
      const attrs2 = { ...d, ...(m.attrs ?? {}) };
      return Object.keys(attrs2).length
        ? { type: m.type, attrs: attrs2 }
        : { type: m.type };
    });
  }
  if (node.content)
    out.content = node.content.map((c) => withDefaults(schema, c));
  return out;
}
/** Serializes a document to a versioned JSON string (stable key order by default). */
export function toJSONString(
  schema: RichTextSchema,
  doc: RichTextNode,
  options: RichTextJsonOptions & { pretty?: boolean } = {},
): string {
  const env: RichTextEnvelope = {
    format: 'warui-richtext',
    version: RICH_TEXT_FORMAT_VERSION,
    ...(options.schemaVersion !== undefined
      ? { schemaVersion: options.schemaVersion }
      : {}),
    doc: options.fillDefaults === false ? doc : withDefaults(schema, doc),
  };
  const text =
    options.stableKeyOrder === false
      ? JSON.stringify(env, null, options.pretty ? 2 : 0)
      : JSON.stringify(
          JSON.parse(stableStringify(env)),
          null,
          options.pretty ? 2 : 0,
        );
  return text;
}
export const toEnvelope = (
  schema: RichTextSchema,
  doc: RichTextNode,
  options: RichTextJsonOptions = {},
): RichTextEnvelope =>
  JSON.parse(toJSONString(schema, doc, options)) as RichTextEnvelope;
/** Parses an envelope or bare document. Rejects newer format versions. */
export function fromJSON(
  schema: RichTextSchema,
  input: string | object,
): { doc: RichTextNode; schemaVersion?: number } {
  const raw =
    typeof input === 'string'
      ? (JSON.parse(input) as Record<string, unknown>)
      : (input as Record<string, unknown>);
  if (raw['format'] === 'warui-richtext') {
    if (Number(raw['version']) > RICH_TEXT_FORMAT_VERSION)
      throw new Error(
        `Document format version ${String(raw['version'])} is newer than this editor supports (${RICH_TEXT_FORMAT_VERSION})`,
      );
    const v = raw['schemaVersion'];
    return {
      doc: raw['doc'] as RichTextNode,
      ...(typeof v === 'number' ? { schemaVersion: v } : {}),
    };
  }
  void schema;
  return { doc: raw as unknown as RichTextNode };
}

// Versioned schema migration
export type RichTextMigration = (doc: RichTextNode) => RichTextNode;
export interface RichTextMigrationReport {
  from: number;
  to: number;
  applied: number[];
  fallback: boolean;
}
export function migrateDocument(
  schema: RichTextSchema,
  input: { doc: RichTextNode; schemaVersion?: number },
  migrations: Record<number, RichTextMigration>,
  current: number,
  options: { failOnMissing?: boolean } = {},
): { doc: RichTextNode; report: RichTextMigrationReport } {
  const from = input.schemaVersion ?? current;
  if (from > current)
    throw new Error(
      `Document schema version ${from} is newer than the editor schema version ${current}`,
    );
  let doc = input.doc;
  const applied: number[] = [];
  let fallback = false;
  for (let v = from; v < current; v++) {
    const fn = migrations[v];
    if (!fn) {
      if (options.failOnMissing)
        throw new Error(
          `No migration registered from schema version ${v} to ${v + 1}`,
        );
      fallback = true;
      continue;
    }
    doc = fn(structuredClone(doc));
    applied.push(v);
  }
  doc = normalizeDoc(schema, doc).doc;
  return { doc, report: { from, to: current, applied, fallback } };
}

// HTML
const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s: string): string => esc(s).replace(/"/g, '&quot;');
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

const MARK_FROM_TAG: Record<string, string> = {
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
const DROP_TAGS = new Set([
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
function allowedFont(
  value: string,
  stacks: readonly string[],
  policy: 'strip' | 'map' = 'strip',
): string | undefined {
  if (stacks.includes(value)) return value;
  if (policy !== 'map') return undefined;
  return stacks.find((s) => firstFamily(s) === firstFamily(value));
}
export function parseHTML(
  html: string,
  options: RichTextParseOptions,
): RichTextParseResult {
  const { schema } = options;
  const doc = new DOMParser().parseFromString(
    `<body>${html}</body>`,
    'text/html',
  );
  const removed: string[] = [];
  const out: RichTextNode[] = [];
  const push = (list: RichTextNode[], n: RichTextNode): void => {
    const last = list[list.length - 1];
    if (
      n.type === 'text' &&
      last?.type === 'text' &&
      stableStringify(last.marks ?? []) === stableStringify(n.marks ?? [])
    )
      last.text += n.text!;
    else list.push(n);
  };
  const markOf = (el: Element): RichTextMark | null => {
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
  };
  const STYLE_MARKS: Record<string, string> = {
    color: 'textColor',
    'background-color': 'backgroundColor',
    'font-family': 'fontFamily',
    'font-size': 'fontSize',
  };
  const styleMarks = (el: Element): RichTextMark[] => {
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
  };
  const dataAttrs = (el: Element): Record<string, unknown> | undefined => {
    const raw = el.getAttribute('data-attrs');
    if (!raw) return undefined;
    try {
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return undefined;
    }
  };
  const walk = (
    parent: Node,
    marks: RichTextMark[],
    into: RichTextNode[],
    pre: boolean,
  ): void => {
    for (const child of Array.from(parent.childNodes)) {
      if (child.nodeType === 3) {
        let text = child.textContent ?? '';
        if (!pre)
          text = options.preserveNewlines
            ? text.replace(/[ \t\f]+/g, ' ')
            : text.replace(/\s+/g, ' ');
        if (options.preserveNewlines && !pre && text.includes('\n')) {
          const parts = text.split('\n');
          parts.forEach((p, i) => {
            if (p)
              push(into, {
                type: 'text',
                text: p,
                ...(marks.length ? { marks } : {}),
              });
            if (i < parts.length - 1) into.push({ type: 'hard_break' });
          });
        } else if (text)
          push(into, {
            type: 'text',
            text,
            ...(marks.length ? { marks } : {}),
          });
        continue;
      }
      if (child.nodeType !== 1) continue;
      const el = child as Element;
      const tag = el.tagName.toUpperCase();
      if (
        DROP_TAGS.has(tag) ||
        (el.getAttribute('contenteditable') === 'false' &&
          el.hasAttribute('data-drop'))
      ) {
        removed.push(tag.toLowerCase());
        continue;
      }
      const m = markOf(el);
      const found = [
        ...(m ? [m] : []),
        ...(tag === 'SPAN' ? styleMarks(el) : []),
      ];
      if (found.length) {
        let cur = marks;
        for (const mk of found) {
          if (!schema.hasMark(mk.type)) {
            if (options.stripUnknownMarks === false)
              removed.push(`mark:${mk.type}`);
          } else cur = [...cur.filter((x) => x.type !== mk.type), mk];
        }
        walk(el, cur, into, pre);
        continue;
      }
      const dn = el.getAttribute('data-node');
      const block = (
        type: string,
        attrs?: Record<string, unknown>,
        asPre = pre,
      ): void => {
        if (!schema.hasNode(type)) return walk(el, marks, into, asPre);
        const kids: RichTextNode[] = [];
        walk(el, marks, kids, asPre);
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
        continue;
      }
      if (dn) {
        block(dn, dataAttrs(el));
        continue;
      }
      const da = dataAttrs(el);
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
          else if (tag === 'DIV') walk(el, marks, into, pre);
          else block('paragraph', da);
          break;
        case 'H1':
        case 'H2':
        case 'H3':
        case 'H4':
        case 'H5':
        case 'H6':
          block('heading', { ...(da ?? {}), level: Number(tag[1]) });
          break;
        case 'BLOCKQUOTE':
          block('blockquote', da);
          break;
        case 'PRE': {
          const code = el.querySelector('code');
          const lang = /language-([\w-]+)/.exec(
            code?.getAttribute('class') ?? '',
          )?.[1];
          if (!schema.hasNode('code_block')) {
            walk(el, marks, into, true);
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
        case 'IMG': {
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
            break;
          }
          if (schema.hasNode('image'))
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
          break;
        }
        default:
          walk(el, marks, into, pre);
      }
    }
  };
  walk(doc.body, [], out, false);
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
export function toMarkdown(
  schema: RichTextSchema,
  doc: RichTextNode,
  options: RichTextMarkdownOptions = {},
): string {
  const gfm = options.flavor === 'gfm';
  const lossy = (path: string, kind: string, fallback: string): void =>
    options.onLossyConversion?.({ path, kind, fallback });
  const inline = (node: RichTextNode, path: string): string => {
    const kids = node.content ?? [];
    let out = '';
    let open: RichTextMark[] = [];
    const delim = (m: RichTextMark, close: boolean, p: string): string => {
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
    };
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
        out += delim(open[j]!, true, `${path}/${i}`);
      for (let j = k; j < marks.length; j++)
        out += delim(marks[j]!, false, `${path}/${i}`);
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
      out += delim(open[j]!, true, path);
    return out;
  };
  const block = (
    node: RichTextNode,
    path: string,
    prefix: string,
  ): string[] => {
    const a = node.attrs ?? {};
    switch (node.type) {
      case 'paragraph':
        return [inline(node, path)];
      case 'heading':
        return [`${'#'.repeat(Number(a['level'] ?? 1))} ${inline(node, path)}`];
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
        return blocks(node.content ?? [], path, prefix).map((l) =>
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
          const inner = blocks(li.content ?? [], `${path}/${i}`, prefix);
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
        return [inline(node, path)];
    }
  };
  const blocks = (
    nodes: RichTextNode[],
    path: string,
    prefix: string,
  ): string[] => {
    const out: string[] = [];
    nodes.forEach((n, i) => {
      const prev = nodes[i - 1];
      const tight =
        prev && (prev.type === 'list_item' || n.type === 'list_item');
      if (out.length && !tight) out.push('');
      out.push(...block(n, `${path}/${i}`, prefix));
    });
    return out;
  };
  return blocks(doc.content ?? [], '', '').join('\n');
}

function parseInline(
  src: string,
  schema: RichTextSchema,
  marks: RichTextMark[] = [],
): RichTextNode[] {
  const out: RichTextNode[] = [];
  const text = (s: string): void => {
    if (!s) return;
    const last = out[out.length - 1];
    if (
      last?.type === 'text' &&
      stableStringify(last.marks ?? []) === stableStringify(marks)
    )
      last.text += s;
    else
      out.push({ type: 'text', text: s, ...(marks.length ? { marks } : {}) });
  };
  const withMark = (m: RichTextMark): RichTextMark[] =>
    schema.hasMark(m.type)
      ? [...marks, m].sort(
          (x, y) => schema.marks[x.type]!.rank - schema.marks[y.type]!.rank,
        )
      : marks;
  let i = 0;
  while (i < src.length) {
    const c = src[i]!;
    if (c === '\\') {
      if (src[i + 1] === '\n') {
        if (schema.hasNode('hard_break')) out.push({ type: 'hard_break' });
        i += 2;
      } else {
        text(src[i + 1] ?? '\\');
        i += 2;
      }
      continue;
    }
    if (c === '`') {
      const end = src.indexOf('`', i + 1);
      if (end > i) {
        out.push({
          type: 'text',
          text: src.slice(i + 1, end),
          marks: withMark({ type: 'code' }),
        });
        i = end + 1;
        continue;
      }
    }
    const pair = (d: string, mark: string): boolean => {
      if (!src.startsWith(d, i)) return false;
      let j = i + d.length;
      for (; j < src.length; j++) {
        if (src[j] === '\\') j++;
        else if (src.startsWith(d, j) && j > i + d.length) break;
      }
      if (j >= src.length || !src.startsWith(d, j)) return false;
      out.push(
        ...parseInline(
          src.slice(i + d.length, j),
          schema,
          withMark({ type: mark }),
        ),
      );
      i = j + d.length;
      return true;
    };
    if (
      pair('**', 'bold') ||
      pair('~~', 'strike') ||
      pair('_', 'italic') ||
      (c === '*' && pair('*', 'italic'))
    )
      continue;
    if (c === '!' && src[i + 1] === '[') {
      const m = /^!\[((?:\\.|[^\]])*)\]\(([^)\s]*)\)/.exec(src.slice(i));
      if (m && schema.hasNode('image')) {
        out.push({
          type: 'image',
          attrs: { src: m[2]!, alt: m[1]!.replace(/\\(.)/g, '$1') },
        });
        i += m[0].length;
        continue;
      }
    }
    if (c === '[') {
      const m = /^\[((?:\\.|[^\]])*)\]\(([^)\s]*)\)/.exec(src.slice(i));
      if (m) {
        out.push(
          ...parseInline(
            m[1]!,
            schema,
            withMark({ type: 'link', attrs: { href: m[2]! } }),
          ),
        );
        i += m[0].length;
        continue;
      }
    }
    text(c);
    i++;
  }
  return out;
}
export function fromMarkdown(md: string, schema: RichTextSchema): RichTextNode {
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  const parseBlocks = (ls: string[]): RichTextNode[] => {
    const out: RichTextNode[] = [];
    let i = 0;
    while (i < ls.length) {
      const line = ls[i]!;
      if (!line.trim()) {
        i++;
        continue;
      }
      const fence = /^```(.*)$/.exec(line);
      if (fence) {
        const body: string[] = [];
        i++;
        while (i < ls.length && !ls[i]!.startsWith('```')) body.push(ls[i++]!);
        i++;
        const language = fence[1]!.trim();
        out.push({
          type: 'code_block',
          ...(language ? { attrs: { language } } : {}),
          content: body.length ? [{ type: 'text', text: body.join('\n') }] : [],
        });
        continue;
      }
      const h = /^(#{1,6}) (.*)$/.exec(line);
      if (h) {
        out.push({
          type: 'heading',
          attrs: { level: h[1]!.length },
          content: parseInline(h[2]!, schema),
        });
        i++;
        continue;
      }
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) {
        out.push({ type: 'horizontal_rule' });
        i++;
        continue;
      }
      if (line.startsWith('>')) {
        const body: string[] = [];
        while (i < ls.length && ls[i]!.startsWith('>'))
          body.push(ls[i++]!.replace(/^> ?/, ''));
        out.push({ type: 'blockquote', content: parseBlocks(body) });
        continue;
      }
      const li = /^(\s*)([-*+]|\d+[.)]) (.*)$/.exec(line);
      if (li) {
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
          items.push({ type: 'list_item', content: parseBlocks(body) });
        }
        out.push({
          type: ordered ? 'ordered_list' : 'bullet_list',
          ...(ordered && start !== 1 ? { attrs: { start } } : {}),
          content: items,
        });
        continue;
      }
      const para: string[] = [line];
      i++;
      while (
        i < ls.length &&
        ls[i]!.trim() &&
        !/^(#{1,6} |```|>|\s*([-*+]|\d+[.)]) )/.test(ls[i]!)
      )
        para.push(ls[i++]!);
      out.push({
        type: 'paragraph',
        content: parseInline(para.join('\n'), schema),
      });
    }
    return out;
  };
  return normalizeDoc(schema, { type: schema.top, content: parseBlocks(lines) })
    .doc;
}
