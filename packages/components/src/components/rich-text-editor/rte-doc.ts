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

export function stableStringify(value: unknown, sorted = true): string {
  if (value === undefined) return 'null';
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value))
    return `[${value.map((v) => stableStringify(v, sorted)).join(',')}]`;
  const keys = Object.keys(value as object).filter(
    (k) => (value as Record<string, unknown>)[k] !== undefined,
  );
  if (sorted) keys.sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify((value as Record<string, unknown>)[k], sorted)}`).join(',')}}`;
}
export const sameMark = (a: RichTextMark, b: RichTextMark): boolean =>
  a.type === b.type &&
  stableStringify(a.attrs ?? {}) === stableStringify(b.attrs ?? {});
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

export interface RichTextNormalizeEntry {
  path: string;
  rule: string;
  action: string;
  detail?: string;
}
export interface RichTextNormalizationReport {
  changed: boolean;
  entries: RichTextNormalizeEntry[];
}
export type RichTextAttrPolicy = 'coerce' | 'reject';
export interface RichTextAttrIssue {
  node: string;
  attr: string;
  value: unknown;
  action: string;
}

/** Applies defaults, coercion and validation to a set of attrs. `null` means invalid. */
export function resolveAttrs(
  specs: Record<string, import('./rte-schema.js').RichTextAttrSpec> | undefined,
  attrs: Record<string, unknown> | undefined,
  policy: RichTextAttrPolicy,
  issues?: RichTextAttrIssue[],
  owner = '',
): Record<string, unknown> | null {
  const out: Record<string, unknown> = {};
  for (const [k, spec] of Object.entries(specs ?? {})) {
    let v = attrs?.[k];
    if (v === undefined) v = spec.default;
    else if (spec.validate && !spec.validate(v)) {
      let fixed: unknown;
      if (policy === 'coerce' && spec.coerce) {
        fixed = spec.coerce(v);
        if (!spec.validate(fixed)) fixed = undefined;
      }
      if (fixed === undefined && policy === 'coerce') fixed = spec.default;
      issues?.push({
        node: owner,
        attr: k,
        value: v,
        action:
          fixed === undefined
            ? 'reject'
            : policy === 'coerce'
              ? 'coerce'
              : 'reject',
      });
      v = policy === 'coerce' ? fixed : undefined;
      if (policy === 'reject') return null;
    }
    if (v === undefined) {
      if (spec.required) return null;
      continue;
    }
    out[k] = v;
  }
  for (const [k, v] of Object.entries(attrs ?? {}))
    if (!(k in (specs ?? {})) && v !== undefined) out[k] = v;
  return out;
}

export interface RichTextNormalizeOptions {
  attrPolicy?: RichTextAttrPolicy;
  onAttrIssue?: (issue: RichTextAttrIssue) => void;
}

/** Repairs a document so it is valid against the schema; reports every repair. */
export function normalizeDoc(
  schema: RichTextSchema,
  doc: RichTextNode,
  options: RichTextNormalizeOptions = {},
): { doc: RichTextNode; report: RichTextNormalizationReport } {
  const entries: RichTextNormalizeEntry[] = [];
  const policy = options.attrPolicy ?? 'coerce';
  const note = (
    path: string,
    rule: string,
    action: string,
    detail?: string,
  ): void => {
    entries.push({
      path: path || '/',
      rule,
      action,
      ...(detail ? { detail } : {}),
    });
  };
  const fitMarks = (
    marks: RichTextMark[] | undefined,
    parent: string,
    path: string,
  ): RichTextMark[] | undefined => {
    if (!marks?.length) return undefined;
    const kept: RichTextMark[] = [];
    for (const m of marks) {
      if (!schema.marks[m.type]) {
        note(path, 'unknown-mark', 'remove', m.type);
        continue;
      }
      if (!schema.allowsMark(parent, m.type)) {
        note(path, 'mark-not-allowed', 'remove', m.type);
        continue;
      }
      const spec = schema.marks[m.type]!.spec;
      const issues: RichTextAttrIssue[] = [];
      const attrs = resolveAttrs(spec.attrs, m.attrs, policy, issues, m.type);
      issues.forEach((i) => options.onAttrIssue?.(i));
      if (!attrs) {
        note(path, 'invalid-mark-attrs', 'remove', m.type);
        continue;
      }
      const next: RichTextMark = { type: m.type };
      if (Object.keys(attrs).length) next.attrs = attrs;
      if (kept.some((k) => k.type === m.type)) continue;
      kept.push(next);
    }
    kept.sort(
      (a, b) => schema.marks[a.type]!.rank - schema.marks[b.type]!.rank,
    );
    const out: RichTextMark[] = [];
    for (const m of kept) {
      const clash = out.find(
        (o) =>
          schema.marks[o.type]!.excludes.includes(m.type) && o.type !== m.type,
      );
      const clashed = kept.find(
        (o) =>
          schema.marks[m.type]!.excludes.includes(o.type) &&
          o.type !== m.type &&
          out.includes(o),
      );
      if (clash) {
        note(path, 'mark-excluded', 'remove', m.type);
        continue;
      }
      if (clashed) {
        out.splice(out.indexOf(clashed), 1, m);
        continue;
      }
      out.push(m);
    }
    return out.length ? out : undefined;
  };
  const fit = (
    node: RichTextNode,
    parent: string,
    path: string,
  ): RichTextNode[] => {
    const t = schema.nodes[node.type];
    if (!t) {
      note(path, 'unknown-node', 'unwrap', node.type);
      if (node.content)
        return fitSeq(
          node.content.flatMap((c, i) => fit(c, parent, `${path}/${i}`)),
          parent,
          path,
          false,
        );
      if (node.text)
        return fit(
          {
            type: 'text',
            text: node.text,
            ...(node.marks ? { marks: node.marks } : {}),
          },
          parent,
          path,
        );
      return [];
    }
    if (t.isText) {
      if (!node.text) return [];
      const marks = fitMarks(node.marks, parent, path);
      return [{ type: 'text', text: node.text, ...(marks ? { marks } : {}) }];
    }
    const issues: RichTextAttrIssue[] = [];
    const attrs = resolveAttrs(
      t.spec.attrs,
      node.attrs,
      policy,
      issues,
      node.type,
    );
    issues.forEach((i) => options.onAttrIssue?.(i));
    if (!attrs) {
      note(path, 'invalid-attrs', 'unwrap', node.type);
      return fitSeq(
        (node.content ?? []).flatMap((c, i) => fit(c, parent, `${path}/${i}`)),
        parent,
        path,
        false,
      );
    }
    const out: RichTextNode = { type: node.type };
    if (Object.keys(attrs).length) out.attrs = attrs;
    if (node.marks?.length && t.isInline) {
      const marks = fitMarks(node.marks, parent, path);
      if (marks) out.marks = marks;
    }
    if (t.isLeaf) return [out];
    const kids = (node.content ?? []).flatMap((c, i) =>
      fit(c, node.type, `${path}/${i}`),
    );
    const content = fitSeq(kids, node.type, path, true);
    if (content === null) {
      note(path, 'unfillable', 'remove', node.type);
      return [];
    }
    out.content = content;
    return [out];
  };
  const merge = (list: RichTextNode[]): RichTextNode[] => {
    const out: RichTextNode[] = [];
    for (const n of list) {
      const last = out[out.length - 1];
      if (
        n.type === 'text' &&
        last?.type === 'text' &&
        sameMarks(last.marks, n.marks)
      )
        out[out.length - 1] = { ...last, text: last.text! + n.text! };
      else out.push(n);
    }
    return out;
  };
  function fitSeq(
    kids: RichTextNode[],
    parent: string,
    path: string,
    complete: false,
  ): RichTextNode[];
  function fitSeq(
    kids: RichTextNode[],
    parent: string,
    path: string,
    complete: true,
  ): RichTextNode[] | null;
  function fitSeq(
    kids: RichTextNode[],
    parent: string,
    path: string,
    complete: boolean,
  ): RichTextNode[] | null {
    const pt = schema.nodes[parent]!;
    if (!complete) return kids;
    let match = pt.match;
    const out: RichTextNode[] = [];
    let wrapper: { node: RichTextNode; type: string } | null = null;
    const queue = [...merge(kids)];
    while (queue.length) {
      const child = queue.shift()!;
      const ct = schema.nodes[child.type]!;
      const next = match.matchType(child.type);
      if (next) {
        out.push(child);
        match = next;
        wrapper = null;
        continue;
      }
      if (wrapper && ct.isInline) {
        const wt = schema.nodes[wrapper.type]!;
        let wm = wt.match;
        for (const c of wrapper.node.content!) wm = wm.matchType(c.type) ?? wm;
        if (wm.matchType(child.type)) {
          wrapper.node.content!.push(child);
          continue;
        }
      }
      if (ct.isInline) {
        const w = match.next.find(
          (n) =>
            schema.nodes[n]!.isTextblock &&
            schema.nodes[n]!.match.matchType(child.type) &&
            schema.defaultAttrs(n),
        );
        const after = w ? match.matchType(w) : null;
        if (w && after) {
          const node: RichTextNode = { type: w, content: [child] };
          const a = schema.defaultAttrs(w)!;
          if (Object.keys(a).length) node.attrs = a;
          note(path, 'inline-in-block-context', 'wrap', w);
          out.push(node);
          match = after;
          wrapper = { node, type: w };
          continue;
        }
      }
      let filled = false;
      for (const n of match.next) {
        const mid = match.matchType(n);
        const created =
          schema.nodes[n] && !schema.nodes[n]!.isText
            ? schema.createDefault(n)
            : null;
        if (mid && created && mid.matchType(child.type)) {
          note(path, 'missing-required-child', 'insert', n);
          out.push(created);
          match = mid.matchType(child.type)!;
          out.push(child);
          filled = true;
          break;
        }
      }
      if (filled) continue;
      if (!ct.isLeaf && child.content) {
        note(path, 'not-allowed', 'unwrap', child.type);
        queue.unshift(...merge(child.content));
        continue;
      }
      note(path, 'not-allowed', 'remove', child.type);
    }
    if (!match.validEnd) {
      const fill = match.fill(
        (n) => !schema.nodes[n]!.isText && schema.createDefault(n) !== null,
      );
      if (!fill) return null;
      for (const n of fill) {
        note(path, 'missing-required-child', 'insert', n);
        out.push(schema.createDefault(n)!);
      }
    }
    return out;
  }
  const kids = (doc.content ?? []).flatMap((c, i) =>
    fit(c, schema.top, `/${i}`),
  );
  let content = fitSeq(kids, schema.top, '', true);
  if (content === null) {
    note('', 'unfillable', 'reset');
    content = schema.createDefault(schema.top)?.content ?? [];
  }
  const normalized: RichTextNode = { type: schema.top, content };
  if (doc.attrs) normalized.attrs = doc.attrs;
  const changed = entries.length > 0 || !docEquals(doc, normalized);
  return { doc: normalized, report: { changed, entries } };
}
