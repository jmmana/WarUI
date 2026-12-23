/** Flat token view of a document (ProseMirror-style integer positions), tree rebuild and normalization. */
import {
  type RichTextMark,
  type RichTextNode,
  type RichTextSchema,
} from './rte-schema.js';

export type RichTextToken =
  | { k: 'o'; type: string; attrs?: Record<string, unknown> }
  | { k: 'c' }
  | { k: 't'; ch: string; marks?: RichTextMark[] }
  | {
      k: 'l';
      type: string;
      attrs?: Record<string, unknown>;
      marks?: RichTextMark[];
    };

/** Executes stableStringify. */
export function stableStringify(value: unknown, sorted = true): string {
  if (value === undefined) return 'null';
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value))
    return `[${value.map((v) => stableStringify(v, sorted)).join(',')}]`;
  const keys = Object.keys(value).filter(
    (k) => (value as Record<string, unknown>)[k] !== undefined,
  );
  if (sorted) keys.sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify((value as Record<string, unknown>)[k], sorted)}`).join(',')}}`;
}
export const sameMark = (a: RichTextMark, b: RichTextMark): boolean =>
  a.type === b.type &&
  stableStringify(a.attrs ?? {}) === stableStringify(b.attrs ?? {});
/** Executes sameMarks. */
export function sameMarks(
  a: readonly RichTextMark[] | undefined,
  b: readonly RichTextMark[] | undefined,
): boolean {
  const x = a ?? [];
  const y = b ?? [];
  return x.length === y.length && x.every((m, i) => sameMark(m, y[i]!));
}
export const docEquals = (a: RichTextNode, b: RichTextNode): boolean =>
  stableStringify(a) === stableStringify(b);
/** FNV-1a hash of the stable JSON of a document. */
export function docHash(doc: RichTextNode): string {
  let h = 0x811c9dc5;
  const s = stableStringify(doc);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

const cache = new WeakMap<object, RichTextToken[]>();
function push(out: RichTextToken[], node: RichTextNode): void {
  if (node.type === 'text') {
    const marks = node.marks?.length ? node.marks : undefined;
    for (const ch of node.text ?? '')
      for (let i = 0; i < ch.length; i++) {
        const t: RichTextToken = { k: 't', ch: ch[i]! };
        if (marks) t.marks = marks;
        out.push(t);
      }
    return;
  }
  if (node.content === undefined) {
    const t: RichTextToken = { k: 'l', type: node.type };
    if (node.attrs) t.attrs = node.attrs;
    if (node.marks?.length) t.marks = node.marks;
    out.push(t);
    return;
  }
  const o: RichTextToken = { k: 'o', type: node.type };
  if (node.attrs) o.attrs = node.attrs;
  out.push(o);
  for (const c of node.content) push(out, c);
  out.push({ k: 'c' });
}
/** The token sequence of the content of a node (cached per node object). */
export function tokensOf(doc: RichTextNode): RichTextToken[] {
  const hit = cache.get(doc);
  if (hit) return hit;
  const out: RichTextToken[] = [];
  for (const c of doc.content ?? []) push(out, c);
  cache.set(doc, out);
  return out;
}
/** Rebuilds a document from tokens, repairing unbalanced opens and closes. */
export function buildDoc(
  tokens: readonly RichTextToken[],
  type = 'doc',
): RichTextNode {
  const root: RichTextNode = { type, content: [] };
  const stack: RichTextNode[] = [root];
  const add = (n: RichTextNode): void => {
    stack[stack.length - 1]!.content!.push(n);
  };
  for (const t of tokens) {
    if (t.k === 'o') {
      const n: RichTextNode = { type: t.type, content: [] };
      if (t.attrs) n.attrs = t.attrs;
      stack.push(n);
    } else if (t.k === 'c') {
      if (stack.length > 1) {
        const n = stack.pop()!;
        stack[stack.length - 1]!.content!.push(n);
      }
    } else if (t.k === 'l') {
      const n: RichTextNode = { type: t.type };
      if (t.attrs) n.attrs = t.attrs;
      if (t.marks?.length) n.marks = t.marks;
      add(n);
    } else {
      const content = stack[stack.length - 1]!.content!;
      const last = content[content.length - 1];
      if (last && last.type === 'text' && sameMarks(last.marks, t.marks))
        last.text += t.ch;
      else {
        const n: RichTextNode = { type: 'text', text: t.ch };
        if (t.marks?.length) n.marks = t.marks;
        content.push(n);
      }
    }
  }
  while (stack.length > 1) {
    const n = stack.pop()!;
    stack[stack.length - 1]!.content!.push(n);
  }
  return root;
}

export const docSize = (doc: RichTextNode): number => tokensOf(doc).length;

export interface RichTextResolved {
  pos: number;
  /** Open ancestors from the outermost: type, attrs, content start. */
  path: { type: string; attrs?: Record<string, unknown>; start: number }[];
  depth: number;
  parentOffset: number;
  parentType: string;
  parentStart: number;
  parentEnd: number;
}
/** Finds the ancestors of a position. */
export function resolvePos(doc: RichTextNode, pos: number): RichTextResolved {
  const tokens = tokensOf(doc);
  if (pos < 0 || pos > tokens.length)
    throw new RangeError(`Position ${pos} out of range`);
  const path: RichTextResolved['path'] = [];
  for (let i = 0; i < pos; i++) {
    const t = tokens[i]!;
    if (t.k === 'o')
      path.push({
        type: t.type,
        ...(t.attrs ? { attrs: t.attrs } : {}),
        start: i + 1,
      });
    else if (t.k === 'c') path.pop();
  }
  const top = path[path.length - 1];
  const parentStart = top ? top.start : 0;
  return {
    pos,
    path,
    depth: path.length,
    parentOffset: pos - parentStart,
    parentType: top ? top.type : doc.type,
    parentStart,
    parentEnd: top ? nodeEnd(tokens, parentStart) : tokens.length,
  };
}
/** The position of the close token that matches content starting at `start`. */
export function nodeEnd(
  tokens: readonly RichTextToken[],
  start: number,
): number {
  let depth = 0;
  for (let i = start; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (t.k === 'o') depth++;
    else if (t.k === 'c') {
      if (depth === 0) return i;
      depth--;
    }
  }
  return tokens.length;
}
export interface RichTextBlockInfo {
  /** Position of the open token. */
  open: number;
  /** First content position. */
  start: number;
  /** Position of the close token. */
  end: number;
  type: string;
  attrs?: Record<string, unknown>;
  depth: number;
}
/** Lists every node that holds inline content (textblock) in document order. */
export function textblocks(
  doc: RichTextNode,
  schema: RichTextSchema,
): RichTextBlockInfo[] {
  const tokens = tokensOf(doc);
  const out: RichTextBlockInfo[] = [];
  const stack: RichTextBlockInfo[] = [];
  tokens.forEach((t, i) => {
    if (t.k === 'o') {
      const info: RichTextBlockInfo = {
        open: i,
        start: i + 1,
        end: -1,
        type: t.type,
        depth: stack.length,
        ...(t.attrs ? { attrs: t.attrs } : {}),
      };
      stack.push(info);
      if (schema.nodes[t.type]?.isTextblock) out.push(info);
    } else if (t.k === 'c') {
      const info = stack.pop();
      if (info) info.end = i;
    }
  });
  return out;
}
/** The plain text between two positions; leaves become `leafText`. */
export function textBetween(
  doc: RichTextNode,
  from: number,
  to: number,
  blockSep = '\n',
  leafText = '',
): string {
  const tokens = tokensOf(doc);
  let out = '';
  let lastClose = false;
  for (let i = Math.max(0, from); i < Math.min(to, tokens.length); i++) {
    const t = tokens[i]!;
    if (t.k === 't') {
      out += t.ch;
      lastClose = false;
    } else if (t.k === 'l') out += leafText;
    else if (t.k === 'c') lastClose = true;
    else if (lastClose && out) {
      out += blockSep;
      lastClose = false;
    }
  }
  return out;
}
export const textContent = (doc: RichTextNode): string =>
  textBetween(doc, 0, docSize(doc), '\n');

