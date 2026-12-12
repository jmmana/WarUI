/** Document model types and the schema (node and mark specs, content expressions). */
import { isSafeCssValue } from './rte-marks.js';
export interface RichTextMark {
  type: string;
  attrs?: Record<string, unknown>;
}
export interface RichTextNode {
  type: string;
  attrs?: Record<string, unknown>;
  content?: RichTextNode[];
  text?: string;
  marks?: RichTextMark[];
}
export interface RichTextAttrSpec {
  default?: unknown;
  required?: boolean;
  validate?: (value: unknown) => boolean;
  coerce?: (value: unknown) => unknown;
}
export interface RichTextNodeSpec {
  content?: string;
  group?: string;
  inline?: boolean;
  atom?: boolean;
  selectable?: boolean;
  draggable?: boolean;
  /** Which marks may apply to the inline content: '_' all, '' none, or names and groups. */
  marks?: string;
  attrs?: Record<string, RichTextAttrSpec>;
  code?: boolean;
  defining?: boolean;
  /** Node type created when Enter is pressed at the end of this block. */
  next?: string;
}
export interface RichTextMarkSpec {
  attrs?: Record<string, RichTextAttrSpec>;
  excludes?: string;
  inclusive?: boolean;
  group?: string;
}
export interface RichTextSchemaSpec {
  nodes: Record<string, RichTextNodeSpec>;
  marks?: Record<string, RichTextMarkSpec>;
  topNode?: string;
}

interface Edge {
  name: string | null;
  to: number;
}
type Ast =
  | { k: 'name'; name: string }
  | { k: 'seq'; items: Ast[] }
  | { k: 'alt'; items: Ast[] }
  | { k: 'rep'; item: Ast; min: number; max: number };

function parseExpression(expr: string): Ast {
  const tokens = expr.match(/\(|\)|\||\*|\+|\?|\{[^}]*\}|[\w-]+/g) ?? [];
  let i = 0;
  const alt = (): Ast => {
    const items = [seq()];
    while (tokens[i] === '|') {
      i++;
      items.push(seq());
    }
    return items.length === 1 ? items[0]! : { k: 'alt', items };
  };
  const seq = (): Ast => {
    const items: Ast[] = [];
    while (i < tokens.length && tokens[i] !== ')' && tokens[i] !== '|')
      items.push(sub());
    return { k: 'seq', items };
  };
  const sub = (): Ast => {
    let atom: Ast;
    const t = tokens[i++]!;
    if (t === '(') {
      atom = alt();
      if (tokens[i++] !== ')') throw new Error(`Unbalanced ( in "${expr}"`);
    } else if (/^[\w-]+$/.test(t)) atom = { k: 'name', name: t };
    else throw new Error(`Unexpected "${t}" in content expression "${expr}"`);
    for (;;) {
      const q = tokens[i];
      if (q === '*') atom = { k: 'rep', item: atom, min: 0, max: Infinity };
      else if (q === '+')
        atom = { k: 'rep', item: atom, min: 1, max: Infinity };
      else if (q === '?') atom = { k: 'rep', item: atom, min: 0, max: 1 };
      else if (q && q.startsWith('{')) {
        const m = /^\{(\d+)(?:,(\d*))?\}$/.exec(q);
        if (!m) throw new Error(`Bad range ${q} in "${expr}"`);
        const min = Number(m[1]);
        const max =
          m[2] === undefined ? min : m[2] === '' ? Infinity : Number(m[2]);
        atom = { k: 'rep', item: atom, min, max };
      } else break;
      i++;
    }
    return atom;
  };
  const ast = alt();
  if (i < tokens.length)
    throw new Error(`Unexpected "${tokens[i]}" in "${expr}"`);
  return ast;
}

/** A compiled content expression: a set of NFA states that can be advanced by node types. */
export class ContentMatch {
  constructor(
    private readonly nfa: Edge[][],
    private readonly states: readonly number[],
    private readonly end: number,
    private readonly groups: ReadonlyMap<string, readonly string[]>,
    private readonly cache: Map<string, ContentMatch>,
  ) {}
  get validEnd(): boolean {
    return this.states.includes(this.end);
  }
  /** The match after consuming one node of the given type, or null. */
  matchType(name: string): ContentMatch | null {
    const key = `${this.states.join(',')}>${name}`;
    const hit = this.cache.get(key);
    if (hit !== undefined) return hit;
    const next = new Set<number>();
    for (const s of this.states)
      for (const e of this.nfa[s]!)
        if (
          e.name === name ||
          (e.name && this.groups.get(e.name)?.includes(name))
        )
          for (const c of closure(this.nfa, e.to)) next.add(c);
    const result = next.size
      ? new ContentMatch(
          this.nfa,
          [...next].sort((a, b) => a - b),
          this.end,
          this.groups,
          this.cache,
        )
      : null;
    this.cache.set(key, result as ContentMatch);
    return result;
  }
  /** Node type names that can come next. */
  get next(): string[] {
    const out = new Set<string>();
    for (const s of this.states)
      for (const e of this.nfa[s]!)
        if (e.name)
          for (const n of this.groups.get(e.name) ?? [e.name]) out.add(n);
    return [...out];
  }
  /** Shortest sequence of type names that completes this match, or null. */
  fill(allowed: (name: string) => boolean): string[] | null {
    const seen = new Set<string>();
    const queue: { m: ContentMatch; path: string[] }[] = [
      { m: this, path: [] },
    ];
    while (queue.length) {
      const { m, path } = queue.shift()!;
      if (m.validEnd) return path;
      const key = m.states.join(',');
      if (seen.has(key)) continue;
      seen.add(key);
      for (const n of m.next) {
        if (!allowed(n)) continue;
        const nm = m.matchType(n);
        if (nm) queue.push({ m: nm, path: [...path, n] });
      }
    }
    return null;
  }
}
function closure(nfa: Edge[][], start: number): number[] {
  const out = new Set<number>([start]);
  const stack = [start];
  while (stack.length) {
    const s = stack.pop()!;
    for (const e of nfa[s]!)
      if (e.name === null && !out.has(e.to)) {
        out.add(e.to);
        stack.push(e.to);
      }
  }
  return [...out];
}
function compileAst(ast: Ast): { nfa: Edge[][]; start: number; end: number } {
  const nfa: Edge[][] = [];
  const state = (): number => nfa.push([]) - 1;
  const build = (a: Ast, from: number): number => {
    switch (a.k) {
      case 'name': {
        const to = state();
        nfa[from]!.push({ name: a.name, to });
        return to;
      }
      case 'seq': {
        let cur = from;
        for (const item of a.items) cur = build(item, cur);
        return cur;
      }
      case 'alt': {
        const to = state();
        for (const item of a.items) {
          const s = state();
          nfa[from]!.push({ name: null, to: s });
          nfa[build(item, s)]!.push({ name: null, to });
        }
        return to;
      }
      case 'rep': {
        let cur = from;
        for (let n = 0; n < a.min; n++) cur = build(a.item, cur);
        if (a.max === Infinity) {
          const loop = state();
          nfa[cur]!.push({ name: null, to: loop });
          const body = build(a.item, loop);
          nfa[body]!.push({ name: null, to: loop });
          return loop;
        }
        const to = state();
        nfa[cur]!.push({ name: null, to });
        for (let n = a.min; n < a.max; n++) {
          cur = build(a.item, cur);
          nfa[cur]!.push({ name: null, to });
        }
        return to;
      }
    }
  };
  const start = state();
  const end = build(ast, start);
  return { nfa, start, end };
}

export interface RichTextNodeType {
  name: string;
  spec: RichTextNodeSpec;
  isText: boolean;
  isInline: boolean;
  isLeaf: boolean;
  isAtom: boolean;
  isTextblock: boolean;
  isBlock: boolean;
  groups: string[];
  match: ContentMatch;
}
export interface RichTextMarkType {
  name: string;
  spec: RichTextMarkSpec;
  rank: number;
  excludes: string[];
}

export class RichTextSchema {
  readonly nodes: Record<string, RichTextNodeType> = {};
  readonly marks: Record<string, RichTextMarkType> = {};
  readonly top: string;
  readonly groups = new Map<string, string[]>();
  constructor(readonly spec: RichTextSchemaSpec) {
    const nodeSpecs: Record<string, RichTextNodeSpec> = {
      ...spec.nodes,
      text: { group: 'inline', inline: true, ...(spec.nodes['text'] ?? {}) },
    };
    this.top = spec.topNode ?? 'doc';
    if (!nodeSpecs[this.top])
      throw new Error(`Schema is missing the top node "${this.top}"`);
    for (const [name, s] of Object.entries(nodeSpecs))
      for (const g of (s.group ?? '').split(/\s+/).filter(Boolean)) {
        const list = this.groups.get(g) ?? [];
        list.push(name);
        this.groups.set(g, list);
      }
    const markSpecs = spec.marks ?? {};
    const markGroups = new Map<string, string[]>();
    for (const [name, m] of Object.entries(markSpecs))
      for (const g of (m.group ?? '').split(/\s+/).filter(Boolean))
        markGroups.set(g, [...(markGroups.get(g) ?? []), name]);
    let rank = 0;
    for (const [name, m] of Object.entries(markSpecs)) {
      const ex =
        m.excludes === undefined
          ? [name]
          : m.excludes === '_'
            ? Object.keys(markSpecs)
            : m.excludes
                .split(/\s+/)
                .filter(Boolean)
                .flatMap((x) => markGroups.get(x) ?? [x]);
      for (const e of ex)
        if (!markSpecs[e])
          throw new Error(`Mark "${name}" excludes unknown mark "${e}"`);
      this.marks[name] = { name, spec: m, rank: rank++, excludes: ex };
    }
    const cache = new Map<string, ContentMatch>();
    for (const [name, s] of Object.entries(nodeSpecs)) {
      const expr = s.content ?? '';
      const ast = parseExpression(expr);
      const { nfa, start, end } = compileAst(ast);
      for (const edges of nfa)
        for (const e of edges)
          if (e.name && !nodeSpecs[e.name] && !this.groups.has(e.name))
            throw new Error(
              `Node "${name}" content references unknown type "${e.name}"`,
            );
      const isText = name === 'text';
      const isLeaf = expr === '' && !isText;
      const inline =
        s.inline ?? (s.group ?? '').split(/\s+/).includes('inline');
      const match = new ContentMatch(
        nfa,
        closure(nfa, start),
        end,
        this.groups,
        cache,
      );
      this.nodes[name] = {
        name,
        spec: s,
        isText,
        isInline: isText || inline,
        isLeaf: isLeaf || isText,
        isAtom: isText ? false : (s.atom ?? isLeaf),
        isTextblock: false,
        isBlock: !(isText || inline),
        groups: (s.group ?? '').split(/\s+/).filter(Boolean),
        match,
      };
    }
    for (const t of Object.values(this.nodes)) {
      const kids = t.match.next;
      t.isTextblock =
        !t.isLeaf &&
        !t.isText &&
        kids.length > 0 &&
        kids.every((k) => this.nodes[k]!.isInline);
    }
    const topType = this.nodes[this.top]!;
    if (topType.isInline) throw new Error('The top node cannot be inline');
  }
  nodeType(name: string): RichTextNodeType {
    const t = this.nodes[name];
    if (!t) throw new Error(`Unknown node type "${name}"`);
    return t;
  }
  hasNode(name: string): boolean {
    return name in this.nodes;
  }
  hasMark(name: string): boolean {
    return name in this.marks;
  }
  /** Whether marks of this type may apply inside a parent. */
  allowsMark(parent: string, mark: string): boolean {
    if (!this.marks[mark]) return false;
    const rule = this.nodes[parent]?.spec.marks;
    if (rule === undefined || rule === '_') return true;
    return rule
      .split(/\s+/)
      .filter(Boolean)
      .some(
        (n) =>
          n === mark || this.marks[mark]!.spec.group?.split(/\s+/).includes(n),
      );
  }
  /** The default node of a type (with required content filled in). */
  createDefault(name: string): RichTextNode | null {
    const t = this.nodes[name];
    if (!t || t.isText) return null;
    const attrs = this.defaultAttrs(name);
    if (attrs === null) return null;
    const fill = t.match.fill((n) => !this.nodes[n]!.isText);
    if (!fill) return null;
    const content: RichTextNode[] = [];
    for (const n of fill) {
      const c = this.createDefault(n);
      if (!c) return null;
      content.push(c);
    }
    const node: RichTextNode = { type: name };
    if (Object.keys(attrs).length) node.attrs = attrs;
    if (!t.isLeaf) node.content = content;
    return node;
  }
  /** Default attrs, or null when a required attr has no default. */
  defaultAttrs(name: string): Record<string, unknown> | null {
    const out: Record<string, unknown> = {};
    for (const [k, a] of Object.entries(this.nodes[name]?.spec.attrs ?? {})) {
      if (a.default === undefined) {
        if (a.required) return null;
        continue;
      }
      out[k] = a.default;
    }
    return out;
  }
  /** The first block type the top node accepts that holds inline content. */
  get defaultBlock(): string {
    const fill = this.nodes[this.top]!.match.next.find(
      (n) => this.nodes[n]!.isTextblock,
    );
    return fill ?? 'paragraph';
  }
  /** Returns every structural problem of a document (empty when valid). */
  validate(doc: RichTextNode): string[] {
    const errors: string[] = [];
    const walk = (node: RichTextNode, path: string): void => {
      const t = this.nodes[node.type];
      if (!t)
        return void errors.push(`${path}: unknown node type "${node.type}"`);
      if (t.isText) {
        if (!node.text) errors.push(`${path}: empty text node`);
        for (const m of node.marks ?? [])
          if (!this.marks[m.type])
            errors.push(`${path}: unknown mark "${m.type}"`);
        return;
      }
      let m: ContentMatch | null = t.match;
      (node.content ?? []).forEach((c, i) => {
        if (m) m = m.matchType(c.type);
        if (!m)
          errors.push(
            `${path}/${i}: "${c.type}" is not allowed in "${node.type}"`,
          );
        walk(c, `${path}/${i}`);
      });
      if (m && !m.validEnd)
        errors.push(`${path}: "${node.type}" is missing required content`);
      for (const [k, a] of Object.entries(t.spec.attrs ?? {})) {
        const v = node.attrs?.[k] ?? a.default;
        if (v === undefined && a.required)
          errors.push(`${path}: missing attr "${k}"`);
        else if (v !== undefined && a.validate && !a.validate(v))
          errors.push(`${path}: invalid attr "${k}"`);
      }
    };
    walk(doc, '');
    return errors;
  }
}

export function createSchema(spec: RichTextSchemaSpec): RichTextSchema {
  return new RichTextSchema(spec);
}

const SAFE_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:'];
/** Whether a URL is safe to keep in a link or image. */
export function isSafeUrl(
  value: unknown,
  protocols: readonly string[] = SAFE_PROTOCOLS,
): boolean {
  if (typeof value !== 'string') return false;
  const v = value.replace(/[\u0000- ]+/g, '').toLowerCase();
  const m = /^([a-z][a-z0-9+.-]*:)/.exec(v);
  return !m || protocols.includes(m[1]!);
}

const clamp = (v: unknown, lo: number, hi: number): number => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
};

export const richTextFullSpec: RichTextSchemaSpec = {
  nodes: {
    doc: { content: 'block+' },
    paragraph: { content: 'inline*', group: 'block' },
    heading: {
      content: 'inline*',
      group: 'block',
      defining: true,
      next: 'paragraph',
      attrs: {
        level: {
          default: 1,
          validate: (v) =>
            Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 6,
          coerce: (v) => clamp(v, 1, 6),
        },
      },
    },
    blockquote: { content: 'block+', group: 'block', defining: true },
    code_block: {
      content: 'text*',
      group: 'block',
      marks: '',
      code: true,
      defining: true,
      attrs: { language: { default: '' } },
    },
    horizontal_rule: { group: 'block' },
    bullet_list: { content: 'list_item+', group: 'block' },
    ordered_list: {
      content: 'list_item+',
      group: 'block',
      attrs: { start: { default: 1, coerce: (v) => clamp(v, 1, 1e9) } },
    },
    list_item: { content: 'paragraph block*', defining: true },
    hard_break: { group: 'inline', inline: true },
    image: {
      group: 'inline',
      inline: true,
      draggable: true,
      attrs: {
        src: { required: true, validate: (v) => isSafeUrl(v) },
        alt: { default: '' },
        title: { default: '' },
      },
    },
    mention: {
      group: 'inline',
      inline: true,
      atom: true,
      attrs: { id: { required: true }, label: { default: '' } },
    },
  },
  marks: {
    bold: { group: 'format' },
    italic: { group: 'format' },
    underline: { group: 'format' },
    strike: { group: 'format' },
    textColor: {
      attrs: { color: { required: true, validate: (v) => isSafeCssValue(v) } },
    },
    backgroundColor: {
      attrs: { color: { required: true, validate: (v) => isSafeCssValue(v) } },
    },
    fontFamily: {
      attrs: { family: { required: true, validate: (v) => isSafeCssValue(v) } },
    },
    fontSize: {
      attrs: { size: { required: true, validate: (v) => isSafeCssValue(v) } },
    },
    highlight: {
      attrs: {
        color: { default: '', validate: (v) => isSafeCssValue(v) },
      },
    },
    subscript: { excludes: 'superscript' },
    superscript: { excludes: 'subscript' },
    code: { excludes: '_' },
    link: {
      inclusive: false,
      attrs: {
        href: { required: true, validate: (v) => isSafeUrl(v) },
        title: { default: '' },
      },
    },
  },
};
export const richTextMinimalSpec: RichTextSchemaSpec = {
  nodes: { doc: { content: 'paragraph+' }, paragraph: { content: 'inline*' } },
  marks: { bold: {}, italic: {} },
};
export const richTextHeadlineSpec: RichTextSchemaSpec = {
  nodes: {
    doc: { content: 'heading' },
    heading: { content: 'inline*', attrs: { level: { default: 1 } } },
    hard_break: { inline: true, group: 'inline' },
  },
  marks: { bold: {} },
};
export const richTextSchema = createSchema(richTextFullSpec);

/** Stringify an attribute value without the `[object Object]` trap. */
export function attrStr(v: unknown): string {
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'bigint')
    return String(v);
  return '';
}
