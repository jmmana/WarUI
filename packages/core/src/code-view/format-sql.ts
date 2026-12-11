import { getLanguage, resolveLanguage, tokenize } from './registry.js';
import { splitStatements, type SqlStatement } from './split.js';
import type { CodeToken } from './tokens.js';
import { formatProcedural } from './format-procedural.js';

export interface FormatSqlOptions {
  /** Indent procedural blocks (`BEGIN ... END`, `IF`, `WHILE`, `$$` bodies). Off by default (CODEV-A10-F17). */
  procedural?: boolean;
  /** `expanded` is the owner's style (default); `compact` keeps short clauses on one line. */
  style?: 'expanded' | 'compact';
  /** Spaces per level (default 4) or `'tab'`. */
  indent?: number | 'tab';
  /** Case of keywords, built-in types and constants. Default `upper`. */
  keywordCase?: 'upper' | 'lower' | 'preserve';
  /** Case of built-in function names. Default `follow` (same as `keywordCase`). */
  identifierCase?: 'upper' | 'lower' | 'preserve' | 'follow';
  /** `trailing` (default) or `leading` list commas. */
  commaPosition?: 'trailing' | 'leading';
  /** Width at which function arguments and compact clauses break. Default 100. */
  maxLineWidth?: number;
  /** SQL dialect (`tsql`, `plpgsql`, `mysql`, `sqlite`, `plsql`) when `language` is plain `sql`. */
  dialect?: string;
  language?: string;
  /** Statements larger than this are returned unchanged. Default 1 000 000 characters. */
  maxLength?: number;
}

export type FormatFailure =
  | 'empty'
  | 'too-large'
  | 'not-sql'
  | 'unbalanced-parens'
  | 'unterminated'
  | 'unsupported'
  | 'token-mismatch'
  | 'error';

export interface FormatSqlResult {
  ok: boolean;
  text: string;
  reason?: FormatFailure;
  /** Statements that were reformatted and statements returned as written. */
  formatted: number;
  skipped: number;
}

/** Presets are plain option objects that can be spread and overridden (CODEV-A11-F01). */
export const formatPresets: Record<'expanded' | 'compact', FormatSqlOptions> = {
  expanded: {
    style: 'expanded',
    indent: 4,
    keywordCase: 'upper',
    commaPosition: 'trailing',
    maxLineWidth: 100,
  },
  compact: {
    style: 'compact',
    indent: 2,
    keywordCase: 'upper',
    commaPosition: 'trailing',
    maxLineWidth: 100,
  },
};

interface Tok {
  text: string;
  cat: CodeToken['category'];
  mods: readonly string[];
  upper: string;
  nlBefore: boolean;
  unary: boolean;
}

type Opts = Required<
  Pick<
    FormatSqlOptions,
    | 'style'
    | 'keywordCase'
    | 'identifierCase'
    | 'commaPosition'
    | 'maxLineWidth'
  >
> & { unit: string };

const isKeywordish = (t: Tok): boolean =>
  t.cat.startsWith('keyword') || t.cat === 'type' || t.cat === 'constant';

function buildTokens(text: string, tokens: CodeToken[]): Tok[] {
  const out: Tok[] = [];
  let prevEnd = 0;
  for (const t of tokens) {
    const raw = text.slice(t.start, t.end);
    const prev = out[out.length - 1];
    const nl = /[\r\n]/.test(text.slice(prevEnd, t.start));
    const unary =
      t.category === 'operator' &&
      (raw === '-' || raw === '+' || raw === '~') &&
      (!prev ||
        (prev.cat === 'operator' && prev.text !== ')') ||
        prev.text === '(' ||
        prev.text === ',' ||
        (isKeywordish(prev) && prev.cat !== 'constant'));
    out.push({
      text: raw,
      cat: t.category,
      mods: t.modifiers,
      upper: raw.toUpperCase(),
      nlBefore: nl,
      unary,
    });
    prevEnd = t.end;
  }
  return out;
}

function gap(prev: Tok | undefined, cur: Tok): string {
  if (!prev) return '';
  const c = cur.text;
  const p = prev.text;
  if (
    cur.cat === 'punctuation' &&
    (c === ')' || c === ',' || c === ';' || c === ']' || c === '.' || c === '[')
  )
    return '';
  if (prev.cat === 'punctuation' && (p === '(' || p === '[' || p === '.'))
    return '';
  if (c === '::' || p === '::') return '';
  if (cur.cat === 'punctuation' && c === '(') {
    return prev.cat.startsWith('function') ||
      prev.cat === 'procedure' ||
      prev.cat === 'type'
      ? ''
      : ' ';
  }
  if (prev.unary) return '';
  return ' ';
}

function caseOf(t: Tok, o: Opts): string {
  if (isKeywordish(t)) {
    if (o.keywordCase === 'upper') return t.text.toUpperCase();
    if (o.keywordCase === 'lower') return t.text.toLowerCase();
    return t.text;
  }
  if (
    (o.identifierCase === 'upper' || o.identifierCase === 'lower') &&
    (t.cat === 'identifier' ||
      t.cat === 'qualifier' ||
      (t.cat.startsWith('function') && !t.mods.includes('builtin')) ||
      t.cat === 'procedure') &&
    !/^[@:$?]/.test(t.text)
  )
    return o.identifierCase === 'upper'
      ? t.text.toUpperCase()
      : t.text.toLowerCase();
  if (t.cat.startsWith('function') && t.mods.includes('builtin')) {
    const mode =
      o.identifierCase === 'follow' ? o.keywordCase : o.identifierCase;
    if (mode === 'upper') return t.text.toUpperCase();
    if (mode === 'lower') return t.text.toLowerCase();
  }
  return t.text;
}

class Writer {
  lines: { indent: number; text: string }[] = [];
  pending: number | null = null;
  lineComment = false;
  last: Tok | undefined;
  constructor(readonly o: Opts) {}

  private flush(): void {
    if (this.pending !== null || this.lines.length === 0) {
      this.lines.push({ indent: this.pending ?? 0, text: '' });
      this.pending = null;
      this.lineComment = false;
      this.last = undefined;
    }
  }
  get indent(): number {
    return this.pending ?? this.lines[this.lines.length - 1]?.indent ?? 0;
  }
  get length(): number {
    const l = this.lines[this.lines.length - 1];
    if (!l) return 0;
    return (
      l.indent * (this.o.unit === '\t' ? 4 : this.o.unit.length) +
      firstLine(l.text).length
    );
  }
  newline(indent: number): void {
    this.pending = indent;
  }
  write(t: Tok, forceGap?: string): void {
    const text = caseOf(t, this.o);
    if (t.text === ';' && t.cat === 'punctuation') {
      if (this.lineComment) {
        this.pending = this.lines[this.lines.length - 1]!.indent;
        this.flush();
      }
      this.pending = null;
      if (this.lines.length === 0) this.lines.push({ indent: 0, text: '' });
      this.lines[this.lines.length - 1]!.text += ';';
      this.last = t;
      return;
    }
    this.flush();
    const line = this.lines[this.lines.length - 1]!;
    line.text += (forceGap ?? gap(this.last, t)) + text;
    this.last = t;
  }
  raw(text: string): void {
    this.flush();
    this.lines[this.lines.length - 1]!.text += text;
  }
  comment(t: Tok): void {
    const isLine = t.mods.includes('line');
    if (!t.nlBefore && this.lines.length > 0 && this.last) {
      this.lines[this.lines.length - 1]!.text += ' ' + t.text;
      if (isLine) {
        this.pending =
          this.pending ?? this.lines[this.lines.length - 1]!.indent;
        this.lineComment = true;
      }
      return;
    }
    const indent =
      this.pending ?? this.lines[this.lines.length - 1]?.indent ?? 0;
    this.pending = indent;
    this.flush();
    this.lines[this.lines.length - 1]!.text = t.text;
    this.pending = indent;
    this.lineComment = isLine;
  }
}
function firstLine(s: string): string {
  const at = s.search(/[\r\n]/);
  return at < 0 ? s : s.slice(0, at);
}

const setOps = new Set(['UNION', 'INTERSECT', 'EXCEPT', 'MINUS']);
const joinWords = new Set([
  'NATURAL',
  'INNER',
  'LEFT',
  'RIGHT',
  'FULL',
  'CROSS',
  'OUTER',
  'JOIN',
  'APPLY',
  'STRAIGHT_JOIN',
]);
const selectMods = new Set(['ALL', 'DISTINCT']);

class Engine {
  w: Writer;
  match: number[] = [];
  constructor(
    private toks: Tok[],
    private o: Opts,
  ) {
    this.w = new Writer(o);
  }

  prepare(): boolean {
    const stack: number[] = [];
    this.match = new Array<number>(this.toks.length).fill(-1);
    for (let i = 0; i < this.toks.length; i++) {
      const t = this.toks[i]!;
      if (t.cat !== 'punctuation') continue;
      if (t.text === '(') stack.push(i);
      else if (t.text === ')') {
        const open = stack.pop();
        if (open === undefined) return false;
        this.match[open] = i;
        this.match[i] = open;
      }
    }
    return stack.length === 0;
  }

  private up(i: number): string {
    return this.toks[i]?.upper ?? '';
  }

  /** Flat rendering of tokens in [from, to); `null` when it holds comments or subqueries. */
  flat(from: number, to: number): string | null {
    let out = '';
    let prev: Tok | undefined;
    for (let i = from; i < to; i++) {
      const t = this.toks[i]!;
      if (t.cat === 'comment') return null;
      if (t.text === '(' && t.cat === 'punctuation') {
        const n = this.up(i + 1);
        if (n === 'SELECT' || n === 'WITH') return null;
      }
      out += gap(prev, t) + caseOf(t, this.o);
      prev = t;
    }
    return out;
  }

  /** Where the clause that starts at `k` ends (next clause keyword at depth 0). */
  private clauseEnd(from: number, end: number, start: number): number {
    for (let k = from; k < end; k++) {
      const t = this.toks[k]!;
      if (t.text === '(' && t.cat === 'punctuation') {
        k = this.match[k]!;
        continue;
      }
      if (this.clauseAt(k, start, end, null)) return k;
    }
    return end;
  }

  /** Recognizes a clause phrase at `k`; returns its kind and the number of tokens it spans. */
  private clauseAt(
    k: number,
    start: number,
    end: number,
    clause: string | null,
  ): { kind: string; len: number } | null {
    const u = this.up(k);
    const t = this.toks[k]!;
    if (
      t.cat === 'comment' ||
      t.cat === 'string' ||
      t.cat === 'identifier-quoted'
    )
      return null;
    const n1 = this.up(k + 1);
    const prev = this.up(k - 1);
    const atStart = k === start;
    switch (u) {
      case 'WITH':
        return atStart
          ? { kind: 'with', len: n1 === 'RECURSIVE' ? 2 : 1 }
          : null;
      case 'SELECT':
        return { kind: 'select', len: 1 };
      case 'FROM':
        return prev === 'DISTINCT' || clause === 'delete-pending'
          ? null
          : { kind: 'from', len: 1 };
      case 'WHERE':
        return { kind: 'where', len: 1 };
      case 'HAVING':
        return { kind: 'having', len: 1 };
      case 'GROUP':
        return n1 === 'BY' ? { kind: 'groupby', len: 2 } : null;
      case 'ORDER':
        return n1 === 'BY' ? { kind: 'orderby', len: 2 } : null;
      case 'LIMIT':
      case 'OFFSET':
        return { kind: 'limit', len: 1 };
      case 'FETCH':
        return n1 === 'FIRST' || n1 === 'NEXT'
          ? { kind: 'limit', len: 1 }
          : null;
      case 'RETURNING':
      case 'OUTPUT':
        return { kind: 'returning', len: 1 };
      case 'VALUES':
        return clause === 'insert' || atStart
          ? { kind: 'values', len: 1 }
          : null;
      case 'INSERT':
        return atStart || prev === 'THEN'
          ? { kind: 'insert', len: n1 === 'INTO' ? 2 : 1 }
          : null;
      case 'UPDATE':
        return atStart || prev === 'THEN' ? { kind: 'update', len: 1 } : null;
      case 'DELETE':
        return atStart || prev === 'THEN'
          ? { kind: 'delete', len: n1 === 'FROM' ? 2 : 1 }
          : null;
      case 'MERGE':
        return atStart ? { kind: 'merge', len: n1 === 'INTO' ? 2 : 1 } : null;
      case 'SET':
        return clause === 'update' || clause === 'onconflict'
          ? { kind: 'set', len: 1 }
          : null;
      case 'USING':
        return clause === 'join'
          ? { kind: 'on', len: 1 }
          : { kind: 'using', len: 1 };
      case 'ON':
        if (n1 === 'CONFLICT') return { kind: 'onconflict', len: 2 };
        if (n1 === 'DUPLICATE') return { kind: 'set', len: 4 };
        return clause === 'join' || clause === 'using'
          ? { kind: 'on', len: 1 }
          : null;
      case 'WHEN':
        return clause &&
          /^(?:merge|using|on|when|update|insert|delete|set|values)$/.test(
            clause,
          )
          ? { kind: 'when', len: 1 }
          : null;
      default:
        break;
    }
    if (setOps.has(u) && t.cat !== 'identifier') {
      const all = n1 === 'ALL' || n1 === 'DISTINCT';
      return { kind: 'setop', len: all ? 2 : 1 };
    }
    if (joinWords.has(u) && t.cat !== 'identifier' && !(prev === 'DISTINCT')) {
      // Find the JOIN or APPLY that ends the phrase within three words.
      let j = k;
      while (j < end && j < k + 4 && joinWords.has(this.up(j))) {
        if (this.up(j) === 'JOIN' || this.up(j) === 'APPLY')
          return { kind: 'join', len: j - k + 1 };
        j++;
      }
    }
    return null;
  }

  run(): void {
    const first = this.toks.find((t) => t.cat !== 'comment');
    if (first && (first.upper === 'CREATE' || first.upper === 'ALTER')) {
      if (!this.ddl()) throw new Error('unsupported');
      return;
    }
    this.query(0, this.toks.length, 0);
  }

  /**
   * DDL layout (CODEV-A10-F14): CREATE TABLE with one column or constraint per line, CREATE VIEW with
   * the query on its own lines, ALTER TABLE with one action per line. Anything else is left as written.
   */
  private ddl(): boolean {
    const n = this.toks.length;
    if (this.toks.some((t) => t.cat === 'comment')) return false;
    let end = n;
    const semi = this.toks[n - 1];
    if (semi && semi.text === ';' && semi.cat === 'punctuation') end = n - 1;
    const words: string[] = [];
    for (let i = 0; i < Math.min(end, 8); i++) words.push(this.up(i));
    const w = this.w;
    const leading = this.o.commaPosition === 'leading';
    const finish = (): boolean => {
      if (end < n) w.write(this.toks[n - 1]!, '');
      return true;
    };
    const items = (open: number, close: number): void => {
      const commas = this.topLevelCommas(open + 1, close);
      const parts = [open, ...commas, close];
      for (let a = 0; a < parts.length - 1; a++) {
        w.newline(1);
        const text = this.flat(parts[a]! + 1, parts[a + 1]!) ?? '';
        w.raw(
          (leading && a > 0 ? ', ' : '') +
            text +
            (!leading && a < parts.length - 2 ? ',' : ''),
        );
      }
    };
    const head = (from: number, to: number): void => {
      for (let i = from; i < to; i++) {
        const t = this.toks[i]!;
        if (t.text === '(' && t.cat === 'punctuation') {
          const flat = this.flat(i + 1, this.match[i]!);
          if (flat === null) throw new Error('unsupported');
          w.write(t);
          w.raw(flat + ')');
          w.last = this.toks[this.match[i]!];
          i = this.match[i]!;
        } else w.write(t);
      }
    };
    const tableAt = words.indexOf('TABLE');
    if (words[0] === 'CREATE' && tableAt > 0) {
      let open = -1;
      for (let i = tableAt; i < end; i++) {
        if (this.toks[i]!.text === '(' && this.toks[i]!.cat === 'punctuation') {
          open = i;
          break;
        }
        if (this.up(i) === 'AS') return false;
      }
      if (open < 0) return false;
      const close = this.match[open]!;
      head(0, open);
      w.write(this.toks[open]!);
      items(open, close);
      w.newline(0);
      w.write(this.toks[close]!, '');
      for (let i = close + 1; i < end; i++) this.writeTok(i);
      return finish();
    }
    const viewAt = words.indexOf('VIEW');
    if (words[0] === 'CREATE' && viewAt > 0) {
      let as = -1;
      for (let i = viewAt; i < end; i++) {
        const t = this.toks[i]!;
        if (t.text === '(' && t.cat === 'punctuation') i = this.match[i]!;
        else if (t.upper === 'AS' && t.cat !== 'identifier') {
          as = i;
          break;
        }
      }
      if (as < 0) return false;
      head(0, as + 1);
      const q = this.toks[as + 1];
      if (!q || (q.upper !== 'SELECT' && q.upper !== 'WITH')) return false;
      w.newline(0);
      this.query(as + 1, end, 0);
      return finish();
    }
    if (words[0] === 'CREATE' && words.includes('INDEX')) {
      head(0, end);
      return finish();
    }
    if (words[0] === 'ALTER' && words[1] === 'TABLE') {
      let at = 2;
      while (
        at < end &&
        at < 6 &&
        !/^(?:ADD|DROP|ALTER|RENAME|SET|OWNER|ENABLE|DISABLE|WITH)$/.test(
          this.up(at),
        )
      )
        at++;
      if (at >= end) return false;
      head(0, at);
      const commas = this.topLevelCommas(at, end);
      const parts = [at - 1, ...commas, end];
      for (let a = 0; a < parts.length - 1; a++) {
        const text = this.flat(parts[a]! + 1, parts[a + 1]!);
        if (text === null) return false;
        if (commas.length) w.newline(1);
        w.raw(
          (commas.length ? '' : ' ') +
            (leading && a > 0 ? ', ' : '') +
            text +
            (!leading && a < parts.length - 2 ? ',' : ''),
        );
      }
      return finish();
    }
    return false;
  }

  private writeTok(k: number): void {
    const t = this.toks[k]!;
    if (t.cat === 'comment') this.w.comment(t);
    else this.w.write(t);
  }

  /** Formats a query-like token range at the given indentation level. */
  private query(start: number, end: number, indent: number): void {
    const o = this.o;
    const item = indent + 1;
    let clause: string | null = null;
    let shift = 0;
    let between = false;
    let k = start;
    const leading = o.commaPosition === 'leading';
    const compact = o.style === 'compact';

    const comma = (to: number): void => {
      if (leading) {
        this.w.newline(to);
        this.w.write(this.toks[k]!, '');
      } else {
        this.w.write(this.toks[k]!, '');
        this.w.newline(to);
      }
    };

    while (k < end) {
      const t = this.toks[k]!;
      if (t.cat === 'comment') {
        this.w.comment(t);
        k++;
        continue;
      }
      const ci = clause === 'when' || shift ? indent + shift : indent;
      const c = this.clauseAt(k, start, end, clause);
      if (c) {
        const kind = c.kind;
        const base =
          kind === 'setop' || kind === 'when' ? indent : indent + shift;
        const lineIndent =
          kind === 'update' || kind === 'insert' || kind === 'delete'
            ? indent + shift
            : base;
        if (kind === 'when') shift = 0;
        const cur =
          kind === 'when'
            ? indent
            : kind === 'on'
              ? indent + shift + 1
              : lineIndent;
        const isFirst = this.w.lines.length === 0 && k === start;
        if (!isFirst || this.w.pending !== null) this.w.newline(cur);
        else this.w.newline(cur);
        // Compact style: try a single line for short item clauses.
        const itemClause =
          kind === 'select' ||
          kind === 'where' ||
          kind === 'having' ||
          kind === 'groupby' ||
          kind === 'orderby' ||
          kind === 'set' ||
          kind === 'returning';
        let kk = k;
        for (let n = 0; n < c.len; n++, kk++) this.writeTok(kk);
        if (kind === 'select' || kind === 'returning') {
          for (;;) {
            const u = this.up(kk);
            if (
              kind === 'select' &&
              selectMods.has(u) &&
              this.toks[kk]!.cat !== 'identifier'
            ) {
              this.writeTok(kk++);
            } else if (kind === 'select' && u === 'TOP') {
              this.writeTok(kk++);
              if (this.toks[kk]?.text === '(') {
                const close = this.match[kk]!;
                for (let z = kk; z <= close; z++) this.writeTok(z);
                kk = close + 1;
              } else if (kk < end) this.writeTok(kk++);
              if (this.up(kk) === 'PERCENT') this.writeTok(kk++);
              if (this.up(kk) === 'WITH' && this.up(kk + 1) === 'TIES') {
                this.writeTok(kk++);
                this.writeTok(kk++);
              }
            } else break;
          }
        }
        clause = kind;
        if (kind === 'onconflict') clause = 'onconflict';
        if (kind === 'when' || kind === 'merge') {
          // WHEN ... THEN stays on one line; the action goes one level below.
          if (kind === 'when') {
            while (kk < end && this.up(kk) !== 'THEN') this.writeTok(kk++);
            if (kk < end) this.writeTok(kk++);
            shift = 1;
          }
        }
        if (itemClause) {
          const to = this.clauseEnd(kk, end, start);
          const flat = compact ? this.flat(kk, to) : null;
          if (
            flat !== null &&
            flat.length > 0 &&
            this.w.length + 1 + flat.length <= o.maxLineWidth &&
            !(kind === 'where' && false)
          ) {
            this.w.raw(' ' + flat);
            k = to;
            continue;
          }
          this.w.newline(lineIndent + 1);
        }
        k = kk;
        between = false;
        continue;
      }

      // Items and conditions inside the current clause.
      const text = t.text;
      if (t.cat === 'punctuation' && text === '(') {
        const close = this.match[k]!;
        const first = this.up(k + 1);
        // INSERT column list: one column per line.
        if (clause === 'insert' && first !== 'SELECT' && first !== 'WITH') {
          this.columnList(k, close, indent + shift);
        } else if (clause === 'values') {
          this.valuesRow(k, close, item + shift);
        } else {
          this.paren(k, close, this.w.indent);
        }
        k = close + 1;
        continue;
      }
      const listClause =
        clause === 'select' ||
        clause === 'groupby' ||
        clause === 'orderby' ||
        clause === 'set' ||
        clause === 'returning' ||
        clause === 'from' ||
        clause === 'values' ||
        clause === 'with' ||
        clause === 'insert' ||
        clause === 'update';
      if (t.cat === 'punctuation' && text === ',' && listClause) {
        if (clause === 'with') {
          // `),` before the next CTE at statement level.
          this.w.write(t, '');
          this.w.newline(indent + shift);
        } else if (
          clause === 'insert' ||
          clause === 'update' ||
          clause === 'values'
        ) {
          this.w.write(t, '');
        } else comma(clause === 'from' ? item + shift : item + shift);
        k++;
        continue;
      }
      if (
        (clause === 'where' || clause === 'having' || clause === 'on') &&
        (t.upper === 'AND' || t.upper === 'OR') &&
        t.cat !== 'identifier'
      ) {
        if (t.upper === 'AND' && between) {
          between = false;
          this.w.write(t);
        } else {
          this.w.newline(item + shift);
          this.w.write(t);
        }
        k++;
        continue;
      }
      if (t.upper === 'BETWEEN' && t.cat !== 'identifier') between = true;
      void ci;
      if (t.upper === 'CASE' && t.cat !== 'identifier') {
        const stop = this.caseEnd(k, end);
        if (stop > k) {
          k = this.caseExpr(k, stop, this.w.indent) + 1;
          continue;
        }
      }
      this.w.write(t);
      k++;
    }
  }

  /** Index of the END that closes the CASE at `k`, or -1. */
  private caseEnd(k: number, end: number): number {
    let depth = 0;
    for (let i = k; i < end; i++) {
      const t = this.toks[i]!;
      if (t.cat === 'identifier' || t.cat === 'string' || t.cat === 'comment')
        continue;
      if (t.upper === 'CASE') depth++;
      else if (t.upper === 'END' && --depth === 0) return i;
    }
    return -1;
  }

  /**
   * A CASE expression from `k` to its END at `stop` (CODEV-A10-F09). It stays inline while it fits
   * within the maximum line width; otherwise each WHEN and the ELSE start a line one level deeper
   * and END is aligned with the line that holds CASE. Returns the index of END.
   */
  private caseExpr(k: number, stop: number, lineIndent: number): number {
    const w = this.w;
    const flat = this.flat(k, stop + 1);
    if (flat !== null && w.length + 1 + flat.length <= this.o.maxLineWidth) {
      for (let i = k; i <= stop; i++) {
        if (this.toks[i]!.text === '(' && this.toks[i]!.cat === 'punctuation') {
          this.paren(i, this.match[i]!, w.indent);
          i = this.match[i]!;
        } else this.writeTok(i);
      }
      return stop;
    }
    w.write(this.toks[k]!);
    let i = k + 1;
    const walk = (to: number): void => {
      while (i < to) {
        const t = this.toks[i]!;
        if (t.upper === 'CASE' && t.cat !== 'identifier') {
          const inner = this.caseEnd(i, to);
          if (inner > i) {
            i = this.caseExpr(i, inner, w.indent) + 1;
            continue;
          }
        }
        if (t.text === '(' && t.cat === 'punctuation') {
          this.paren(i, this.match[i]!, w.indent);
          i = this.match[i]! + 1;
          continue;
        }
        this.writeTok(i++);
      }
    };
    const isBranch = (j: number): boolean => {
      const t = this.toks[j]!;
      return (
        t.cat !== 'identifier' &&
        t.cat !== 'string' &&
        (t.upper === 'WHEN' || t.upper === 'ELSE')
      );
    };
    let j = i;
    while (j < stop && !isBranch(j)) {
      if (this.toks[j]!.text === '(' && this.toks[j]!.cat === 'punctuation')
        j = this.match[j]!;
      j++;
    }
    walk(j);
    while (i < stop) {
      w.newline(lineIndent + 1);
      let n = i + 1;
      let depth = 0;
      while (n < stop) {
        const t = this.toks[n]!;
        if (t.text === '(' && t.cat === 'punctuation') n = this.match[n]!;
        else if (t.upper === 'CASE' && t.cat !== 'identifier') depth++;
        else if (t.upper === 'END' && t.cat !== 'identifier') depth--;
        else if (depth === 0 && isBranch(n)) break;
        n++;
      }
      walk(n);
    }
    w.newline(lineIndent);
    w.write(this.toks[stop]!);
    return stop;
  }

  /** A parenthesized group: subquery, function call, list or grouping. */
  private paren(open: number, close: number, lineIndent: number): void {
    const first = this.up(open + 1);
    const w = this.w;
    if (
      (first === 'SELECT' || first === 'WITH') &&
      this.toks[open + 1]!.cat !== 'identifier'
    ) {
      w.write(this.toks[open]!);
      this.query(open + 1, close, lineIndent + 1);
      w.newline(lineIndent);
      w.write(this.toks[close]!, '');
      return;
    }
    const flat = this.flat(open + 1, close);
    const openTok = this.toks[open]!;
    if (flat !== null) {
      const gapBefore = gap(w.last, openTok);
      const total = w.length + gapBefore.length + flat.length + 2;
      const args = this.topLevelCommas(open + 1, close);
      if (this.up(open - 1) === 'OVER' && total > this.o.maxLineWidth) {
        // OVER (...) breaks by sub-clause (CODEV-A10-F16).
        const cuts: number[] = [];
        for (let k = open + 1; k < close; k++) {
          const t = this.toks[k]!;
          if (t.text === '(' && t.cat === 'punctuation') k = this.match[k]!;
          else if (
            t.cat !== 'identifier' &&
            (((t.upper === 'PARTITION' || t.upper === 'ORDER') &&
              this.up(k + 1) === 'BY') ||
              t.upper === 'ROWS' ||
              t.upper === 'RANGE' ||
              t.upper === 'GROUPS')
          )
            cuts.push(k);
        }
        if (cuts.length > 0) {
          w.write(openTok);
          const bounds = [...cuts, close];
          if (cuts[0]! > open + 1) bounds.unshift(open + 1);
          for (let a = 0; a < bounds.length - 1; a++) {
            w.newline(lineIndent + 1);
            w.raw(this.flat(bounds[a]!, bounds[a + 1]!) ?? '');
          }
          w.newline(lineIndent);
          w.raw(')');
          w.last = this.toks[close];
          return;
        }
      }
      if (total <= this.o.maxLineWidth || args.length === 0) {
        w.write(openTok);
        if (flat) w.raw(flat);
        w.raw(')');
        w.last = this.toks[close];
        return;
      }
      // Too long: one argument per line.
      w.write(openTok);
      const parts = [open, ...args, close];
      for (let a = 0; a < parts.length - 1; a++) {
        const from = parts[a]! + 1;
        const to = parts[a + 1]!;
        if (this.o.commaPosition === 'leading') {
          w.newline(lineIndent + 1);
          if (a > 0) w.raw(', ');
          else w.raw('');
        } else w.newline(lineIndent + 1);
        const s = this.flat(from, to) ?? '';
        w.raw(s);
        if (this.o.commaPosition !== 'leading' && a < parts.length - 2)
          w.raw(',');
      }
      w.newline(lineIndent);
      w.raw(')');
      w.last = this.toks[close];
      return;
    }
    // Contains comments or subqueries: walk tokens inline.
    w.write(openTok);
    let k = open + 1;
    while (k < close) {
      const t = this.toks[k]!;
      if (t.text === '(' && t.cat === 'punctuation') {
        this.paren(k, this.match[k]!, w.indent);
        k = this.match[k]! + 1;
        continue;
      }
      this.writeTok(k);
      k++;
    }
    w.write(this.toks[close]!, '');
  }

  private topLevelCommas(from: number, to: number): number[] {
    const out: number[] = [];
    for (let k = from; k < to; k++) {
      const t = this.toks[k]!;
      if (t.text === '(' && t.cat === 'punctuation') k = this.match[k]!;
      else if (t.text === ',' && t.cat === 'punctuation') out.push(k);
    }
    return out;
  }

  private columnList(open: number, close: number, indent: number): void {
    const w = this.w;
    w.write(this.toks[open]!);
    const commas = this.topLevelCommas(open + 1, close);
    const parts = [open, ...commas, close];
    const leading = this.o.commaPosition === 'leading';
    for (let a = 0; a < parts.length - 1; a++) {
      w.newline(indent + 1);
      const s = this.flat(parts[a]! + 1, parts[a + 1]!) ?? '';
      w.raw(
        (leading && a > 0 ? ', ' : '') +
          s +
          (!leading && a < parts.length - 2 ? ',' : ''),
      );
    }
    w.newline(indent);
    w.raw(')');
    w.last = this.toks[close];
  }

  private valuesRow(open: number, close: number, indent: number): void {
    const w = this.w;
    w.newline(indent);
    const flat = this.flat(open + 1, close);
    const next = this.toks[close + 1];
    const trailing = next?.text === ',' && next.cat === 'punctuation';
    if (
      flat !== null &&
      w.length + flat.length + 2 + indent * 4 <=
        this.o.maxLineWidth + indent * 4
    ) {
      w.write(this.toks[open]!, '');
      w.raw(flat + ')');
      w.last = this.toks[close];
      void trailing;
      return;
    }
    this.paren(open, close, indent);
  }
}

function resolveOptions(options: FormatSqlOptions): Opts {
  const preset = formatPresets[options.style ?? 'expanded'];
  const indent = options.indent ?? preset.indent ?? 4;
  return {
    style: options.style ?? 'expanded',
    keywordCase: options.keywordCase ?? preset.keywordCase ?? 'upper',
    identifierCase: options.identifierCase ?? 'follow',
    commaPosition: options.commaPosition ?? preset.commaPosition ?? 'trailing',
    maxLineWidth: Math.max(
      20,
      options.maxLineWidth ?? preset.maxLineWidth ?? 100,
    ),
    unit:
      indent === 'tab'
        ? '\t'
        : ' '.repeat(
            Math.max(0, Math.min(16, Math.floor(Number(indent) || 0))),
          ),
  };
}

const starters = new Set([
  'CREATE',
  'ALTER',
  'SELECT',
  'WITH',
  'INSERT',
  'UPDATE',
  'DELETE',
  'MERGE',
  'VALUES',
]);

function tokensEqual(a: Tok[], b: Tok[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const x = a[i]!;
    const y = b[i]!;
    if (x.text === y.text) continue;
    if (
      (isKeywordish(x) ||
        x.cat.startsWith('function') ||
        x.cat === 'identifier' ||
        x.cat === 'qualifier') &&
      x.text.toLowerCase() === y.text.toLowerCase()
    )
      continue;
    return false;
  }
  return true;
}

interface One {
  text: string;
  reason?: FormatFailure;
}

function formatOne(
  stmt: string,
  def: ReturnType<typeof resolveLanguage>,
  o: Opts,
  eol: string,
): One {
  const options = { language: def.id };
  const toks = buildTokens(stmt, tokenize(stmt, options));
  if (toks.length === 0) return { text: stmt, reason: 'empty' };
  if (toks.some((t) => t.mods.includes('unterminated')))
    return { text: stmt, reason: 'unterminated' };
  const firstReal = toks.find((t) => t.cat !== 'comment');
  if (!firstReal) return { text: stmt, reason: 'empty' };
  if (
    !starters.has(firstReal.upper) &&
    !(firstReal.text === '(' && firstReal.cat === 'punctuation')
  ) {
    return { text: stmt, reason: 'unsupported' };
  }
  if (firstReal.cat === 'identifier')
    return { text: stmt, reason: 'unsupported' };
  const engine = new Engine(toks, o);
  if (!engine.prepare()) return { text: stmt, reason: 'unbalanced-parens' };
  try {
    engine.run();
  } catch {
    return { text: stmt, reason: 'error' };
  }
  const unit = o.unit;
  const body = engine.w.lines
    .map((l) => (l.text ? unit.repeat(l.indent) + l.text : ''))
    .join(eol);
  const check = buildTokens(body, tokenize(body, options));
  if (!tokensEqual(toks, check))
    return { text: stmt, reason: 'token-mismatch' };
  return { text: body };
}

/** Like {@link formatSql} but reports whether anything was formatted and why not. */
function tryFormatSqlCore(
  text: string,
  options: FormatSqlOptions = {},
): FormatSqlResult {
  const fail = (reason: FormatFailure): FormatSqlResult => ({
    ok: false,
    text,
    reason,
    formatted: 0,
    skipped: 0,
  });
  try {
    if (typeof text !== 'string' || !/\S/.test(text)) return fail('empty');
    if (text.length > (options.maxLength ?? 1_000_000))
      return fail('too-large');
    const o = resolveOptions(options);
    const lang = getLanguage(options.language ?? 'sql');
    if (lang && lang.family !== 'sql') return fail('not-sql');
    const def = resolveLanguage(options.language ?? 'sql', options.dialect);
    const eol = text.includes('\r\n') ? '\r\n' : '\n';
    const statements: SqlStatement[] = splitStatements(text, {
      language: def.id,
    });
    let formatted = 0;
    let skipped = 0;
    let firstReason: FormatFailure | undefined;
    const parts: { text: string; terminator: SqlStatement['terminator'] }[] =
      [];
    for (const s of statements) {
      if (s.terminator === 'batch') {
        parts.push({ text: s.text, terminator: 'batch' });
        continue;
      }
      const r = formatOne(s.text, def, o, eol);
      if (r.reason) {
        skipped++;
        firstReason ??= r.reason;
      } else formatted++;
      parts.push({ text: r.text, terminator: s.terminator });
    }
    let out = '';
    parts.forEach((p, i) => {
      if (i > 0)
        out +=
          p.terminator === 'batch'
            ? eol
            : parts[i - 1]!.terminator === 'batch'
              ? eol + eol
              : eol + eol;
      out += p.text;
    });
    if (/\n$/.test(text)) out += eol;
    if (formatted === 0)
      return {
        ok: false,
        text,
        reason: firstReason ?? 'unsupported',
        formatted: 0,
        skipped,
      };
    return { ok: true, text: out, formatted, skipped };
  } catch {
    return fail('error');
  }
}

/** Formats SQL in the owner's style. Never throws; returns the input unchanged when it cannot format safely. */
const offMarker =
  /^[ \t]*(?:--[ \t]*warfmt:off|\/\*[ \t]*warfmt:off[ \t]*\*\/)[ \t]*$/i;
const onMarker =
  /^[ \t]*(?:--[ \t]*warfmt:on|\/\*[ \t]*warfmt:on[ \t]*\*\/)[ \t]*$/i;

/**
 * Formats SQL; regions between `-- warfmt:off` and `-- warfmt:on` (also as block comments, on their own
 * line) are kept exactly as written, markers included (CODEV-A11-F14).
 */
export function tryFormatSql(
  text: string,
  options: FormatSqlOptions = {},
): FormatSqlResult {
  if (options.procedural && typeof text === 'string') {
    const { procedural: _p, ...rest } = options;
    void _p;
    return formatProcedural(text, rest, (t) => tryFormatSql(t, rest));
  }
  if (typeof text !== 'string' || !/warfmt:off/i.test(text))
    return tryFormatSqlCore(text, options);
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const lines = text.split(/\r?\n/);
  const chunks: { keep: boolean; lines: string[] }[] = [];
  let cur: { keep: boolean; lines: string[] } = { keep: false, lines: [] };
  for (const line of lines) {
    if (!cur.keep && offMarker.test(line)) {
      chunks.push(cur);
      cur = { keep: true, lines: [line] };
    } else if (cur.keep && onMarker.test(line)) {
      cur.lines.push(line);
      chunks.push(cur);
      cur = { keep: false, lines: [] };
    } else cur.lines.push(line);
  }
  chunks.push(cur);
  let formatted = 0;
  let skipped = 0;
  let reason: FormatFailure | undefined;
  const parts: string[] = [];
  for (const c of chunks) {
    const raw = c.lines.join(eol);
    if (c.keep || !/\S/.test(raw)) {
      if (c.keep || parts.length) parts.push(raw);
      continue;
    }
    const r = tryFormatSqlCore(raw, options);
    formatted += r.formatted;
    skipped += r.skipped;
    if (!r.ok) {
      reason ??= r.reason;
      parts.push(raw);
    } else parts.push(r.text.replace(/\s+$/, ''));
  }
  const out = parts.join(eol);
  return {
    ok: !reason,
    text: out,
    ...(reason ? { reason } : {}),
    formatted,
    skipped,
  };
}

export function formatSql(
  text: string,
  options: FormatSqlOptions = {},
): string {
  return tryFormatSql(text, options).text;
}
