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

/** Executes parseExpression. */
export function parseExpression(expr: string): Ast {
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
/** Executes closure. */
export function closure(nfa: Edge[][], start: number): number[] {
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
/** Executes compileAst. */
export function compileAst(ast: Ast): { nfa: Edge[][]; start: number; end: number } {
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

