import { ContentMatch, closure, compileAst, parseExpression, type RichTextAttrSpec, type RichTextMark, type RichTextMarkSpec, type RichTextNode, type RichTextNodeSpec, type RichTextSchemaSpec } from './rte-content-match.js';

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

/** Compiles mark specs and exclusion groups into ranked RichTextMarkType entries. */
function compileSchemaMarks(spec: RichTextSchemaSpec, marks: Record<string, RichTextMarkType>): void {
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
      marks[name] = { name, spec: m, rank: rank++, excludes: ex };
    }
}

/** Compiles node content expressions into NFA ContentMatch automata and RichTextNodeType entries. */
function compileSchemaNodes(nodeSpecs: Record<string, RichTextNodeSpec>, groups: Map<string, string[]>, nodes: Record<string, RichTextNodeType>): void {
    const cache = new Map<string, ContentMatch>();
    for (const [name, s] of Object.entries(nodeSpecs)) {
      const expr = s.content ?? '';
      const ast = parseExpression(expr);
      const { nfa, start, end } = compileAst(ast);
      for (const edges of nfa)
        for (const e of edges)
          if (e.name && !nodeSpecs[e.name] && !groups.has(e.name))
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
        groups,
        cache,
      );
      nodes[name] = {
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
    compileSchemaMarks(spec, this.marks);
    compileSchemaNodes(nodeSpecs, this.groups, this.nodes);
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

/** Executes createSchema. */
export function createSchema(spec: RichTextSchemaSpec): RichTextSchema {
  return new RichTextSchema(spec);
}

export const SAFE_PROTOCOLS = ['http:', 'https:', 'mailto:', 'tel:'];
/** Whether a URL is safe to keep in a link or image. */
