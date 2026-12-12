/**
 * Dependency-free tokenizer for C-family languages (C#, Java, JavaScript, TypeScript, Go, Rust)
 * (CODEV-A07, CODEV-A25). One configurable line scanner produces the shared token categories; the
 * language specific part is the `CFamily` table. Strings, comments and templates resume across
 * lines through a small serializable state.
 */
import type { CodeToken, TokenCategory } from './tokens.js';
import type { LineResult } from './sql-lexer.js';

export interface CFamily {
  id: string;
  label: string;
  aliases: readonly string[];
  keywords: readonly string[];
  control: readonly string[];
  types: readonly string[];
  constants: readonly string[];
  /** Keywords after which a name is a type reference. */
  typeLead: readonly string[];
  /** Keywords after which a name is a type declaration. */
  declWords: readonly string[];
  /** Keywords after which a name is a function declaration. */
  funcWords: readonly string[];
  modifiers: readonly string[];
  doc: '///' | '/**' | '//!' | null;
  nestedBlock?: boolean;
  chars?: boolean;
  singleQuoteString?: boolean;
  verbatim?: boolean;
  interpolated?: boolean;
  raw3?: boolean;
  backtick?: 'template' | 'raw';
  regex?: boolean;
  preproc?: boolean;
  attr?: 'cs' | 'at' | 'rust';
  lifetimes?: boolean;
  macros?: boolean;
  generics?: boolean;
  csharp?: boolean;
  suffix: RegExp;
  hash?: boolean;
  rustRaw?: boolean;
}

const set = (xs: readonly string[]): ReadonlySet<string> => new Set(xs);

interface Compiled {
  cfg: CFamily;
  kw: ReadonlySet<string>;
  ctl: ReadonlySet<string>;
  ty: ReadonlySet<string>;
  co: ReadonlySet<string>;
  tl: ReadonlySet<string>;
  dw: ReadonlySet<string>;
  fw: ReadonlySet<string>;
  mod: ReadonlySet<string>;
}

const compiled = new WeakMap<CFamily, Compiled>();
function compile(cfg: CFamily): Compiled {
  let c = compiled.get(cfg);
  if (!c) {
    c = {
      cfg,
      kw: set(cfg.keywords),
      ctl: set(cfg.control),
      ty: set(cfg.types),
      co: set(cfg.constants),
      tl: set(cfg.typeLead),
      dw: set(cfg.declWords),
      fw: set(cfg.funcWords),
      mod: set(cfg.modifiers),
    };
    compiled.set(cfg, c);
  }
  return c;
}

const IDENT = /[\p{L}\p{Nl}_$][\p{L}\p{Nl}\p{Mn}\p{Mc}\p{Nd}\p{Pc}$]*/uy;
const CS_IDENT =
  /(?:[\p{L}\p{Nl}_]|\\u[0-9A-Fa-f]{4})(?:[\p{L}\p{Nl}\p{Mn}\p{Mc}\p{Nd}\p{Pc}]|\\u[0-9A-Fa-f]{4})*/uy;
const NUMBER =
  /(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?[\d_]+)?|\.\d[\d_]*(?:[eE][+-]?[\d_]+)?)[A-Za-z0-9_]*/y;
const NUMBER_CORE =
  /^(?:0[xX][0-9a-fA-F]+(?:_[0-9a-fA-F]+)*|0[bB][01]+(?:_[01]+)*|0[oO][0-7]+(?:_[0-7]+)*|(?:\d+(?:_\d+)*)?\.?\d+(?:_\d+)*(?:[eE][+-]?\d+(?:_\d+)*)?|\d+(?:_\d+)*)$/;
const OPERATOR =
  /=>|->|\?\?=?|\?\.|::|\+\+|--|&&|\|\||<<=?|>>>?=?|[<>!=+\-*/%&|^]=?|\.\.\.?=?|~|\?|:|@/y;
const ESCAPE = /\\(?:u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|U[0-9a-fA-F]{8}|x[0-9a-fA-F]{1,4}|.)/y;

const isWordStart = (ch: string | undefined): boolean =>
  !!ch && /[\p{L}_$]/u.test(ch);

/** Splits a number token into its digits and suffix and tells whether the literal is valid. */
function numberValid(text: string, suffix: RegExp): boolean {
  const m = /^((?:0[xXbBoO])?[0-9a-fA-F_.]*(?:[eE][+-]?[\d_]+)?)(.*)$/.exec(
    text,
  );
  if (!m) return false;
  let core = m[1]!;
  let rest = m[2]!;
  // Hex digits swallow suffix letters such as `f`; try progressively shorter cores.
  for (;;) {
    if (NUMBER_CORE.test(core) && (rest === '' || suffix.test(rest)))
      return true;
    if (core.length <= 1) return false;
    rest = core.slice(-1) + rest;
    core = core.slice(0, -1);
  }
}

class Scanner {
  readonly out: CodeToken[] = [];
  prevText = '';
  prevCat: TokenCategory | '' = '';
  prevTypeLike = false;
  genDepth = 0;
  query = false;
  recordParams = 0;
  constructor(
    readonly c: Compiled,
    readonly line: string,
  ) {}

  emit(start: number, end: number, cat: TokenCategory, ...mods: string[]) {
    if (end > start)
      this.out.push({ start, end, category: cat, modifiers: mods });
  }

  mark(text: string, cat: TokenCategory | '', typeLike = false) {
    this.prevText = text;
    this.prevCat = cat;
    this.prevTypeLike = typeLike;
  }

  /** Emits string text between `from` and `to`, splitting out escapes. */
  stringPart(
    from: number,
    to: number,
    opts: { escapes: boolean; doubled?: boolean; braces?: boolean; mods?: string[] },
  ) {
    const mods = opts.mods ?? [];
    let a = from;
    let i = from;
    const flush = (end: number) => {
      this.emit(a, end, 'string', ...mods);
    };
    while (i < to) {
      const ch = this.line[i]!;
      if (opts.escapes && ch === '\\' && i + 1 < to) {
        flush(i);
        ESCAPE.lastIndex = i;
        const m = ESCAPE.exec(this.line);
        const end = Math.min(to, i + (m ? m[0].length : 2));
        this.emit(i, end, 'string', ...mods, 'escape');
        a = i = end;
        continue;
      }
      if (
        opts.doubled &&
        ch === '"' &&
        this.line[i + 1] === '"' &&
        i + 1 < to
      ) {
        flush(i);
        this.emit(i, i + 2, 'string', ...mods, 'escape');
        a = i = i + 2;
        continue;
      }
      if (
        opts.braces &&
        (ch === '{' || ch === '}') &&
        this.line[i + 1] === ch
      ) {
        flush(i);
        this.emit(i, i + 2, 'string', ...mods, 'escape');
        a = i = i + 2;
        continue;
      }
      i++;
    }
    flush(to);
  }

  /** Finds the end of a `{ ... }` hole starting at `open`; returns index of the closing brace or -1. */
  holeEnd(open: number, limit: number): number {
    let depth = 0;
    for (let i = open; i < limit; i++) {
      const ch = this.line[i]!;
      if (ch === '"' || ch === "'") {
        for (i++; i < limit && this.line[i] !== ch; i++)
          if (this.line[i] === '\\') i++;
      } else if (ch === '{') depth++;
      else if (ch === '}' && --depth === 0) return i;
    }
    return -1;
  }

  /** Scans the body of a string with holes (`{expr}` for C#, `${expr}` for templates). */
  interpolated(
    from: number,
    to: number,
    opts: { escapes: boolean; doubled?: boolean; dollar?: boolean },
  ) {
    let a = from;
    let i = from;
    const textTo = (end: number) =>
      this.stringPart(a, end, {
        escapes: opts.escapes,
        ...(opts.doubled ? { doubled: true } : {}),
        braces: !opts.dollar,
      });
    while (i < to) {
      const ch = this.line[i]!;
      if (opts.escapes && ch === '\\') {
        i += 2;
        continue;
      }
      const open = opts.dollar ? ch === '$' && this.line[i + 1] === '{' : ch === '{';
      if (open && !(!opts.dollar && this.line[i + 1] === '{')) {
        const b = opts.dollar ? i + 1 : i;
        const close = this.holeEnd(b, to);
        if (close > 0) {
          textTo(i);
          this.emit(i, b + 1, 'punctuation', 'interpolation');
          // The format specifier of a C# hole starts at a top level colon.
          let codeEnd = close;
          let fmt = -1;
          if (!opts.dollar) {
            let depth = 0;
            for (let k = b + 1; k < close; k++) {
              const c2 = this.line[k]!;
              if ('([{'.includes(c2)) depth++;
              else if (')]}'.includes(c2)) depth--;
              else if (c2 === '"') {
                for (k++; k < close && this.line[k] !== '"'; k++);
              } else if (
                c2 === ':' &&
                depth === 0 &&
                this.line[k + 1] !== ':' &&
                this.line[k - 1] !== ':'
              ) {
                fmt = k;
                break;
              }
            }
            if (fmt >= 0) codeEnd = fmt;
          }
          const inner = new Scanner(this.c, this.line);
          inner.run(b + 1, codeEnd);
          for (const t of inner.out)
            this.out.push({
              ...t,
              modifiers: [...t.modifiers, 'interpolation'],
            });
          if (fmt >= 0) this.emit(fmt, close, 'string', 'interpolation', 'format');
          this.emit(close, close + 1, 'punctuation', 'interpolation');
          a = i = close + 1;
          continue;
        }
      }
      if (!opts.dollar && ch === '{' && this.line[i + 1] === '{') {
        i += 2;
        continue;
      }
      i++;
    }
    textTo(to);
  }

  /** Ordinary quoted string; returns the index after it. `unterminated` strings run to the line end. */
  quoted(i: number, quote: string, opts: { interp?: boolean; verbatim?: boolean; mods?: string[] }): number {
    const n = this.line.length;
    let j = i + 1;
    while (j < n) {
      const ch = this.line[j]!;
      if (opts.verbatim) {
        if (ch === '"') {
          if (this.line[j + 1] === '"') {
            j += 2;
            continue;
          }
          break;
        }
      } else if (ch === '\\') {
        j += 2;
        continue;
      } else if (ch === quote) break;
      if (opts.interp && ch === '{' && this.line[j + 1] !== '{') {
        const close = this.holeEnd(j, n);
        if (close > 0) {
          j = close + 1;
          continue;
        }
      } else if (opts.interp && ch === '{') {
        j += 2;
        continue;
      }
      j++;
    }
    const closed = j < n && this.line[j] === quote;
    const end = closed ? j + 1 : n;
    const bodyEnd = closed ? j : n;
    const mods = [...(opts.mods ?? []), ...(closed ? [] : ['unterminated'])];
    this.emit(i, i + 1 + (opts.mods?.includes('prefix') ? 0 : 0), 'string', ...mods);
    if (opts.interp)
      this.interpolated(i + 1, bodyEnd, {
        escapes: !opts.verbatim,
        doubled: !!opts.verbatim,
      });
    else
      this.stringPart(i + 1, bodyEnd, {
        escapes: !opts.verbatim,
        doubled: !!opts.verbatim,
        mods,
      });
    if (closed) this.emit(j, j + 1, 'string');
    return end;
  }

  /** Continues a multi-line string whose state says it is still open. Returns the next index. */
  continueString(
    kind: string,
    arg: number,
  ): number {
    const n = this.line.length;
    const cfg = this.c.cfg;
    let end = -1;
    let closeLen = 1;
    if (kind === 'v' || kind === 'V') {
      for (let j = 0; j < n; j++)
        if (this.line[j] === '"') {
          if (this.line[j + 1] === '"') j++;
          else {
            end = j;
            break;
          }
        }
    } else if (kind === 'r' || kind === 'R') {
      const q = '"'.repeat(arg);
      end = this.line.indexOf(q);
      closeLen = arg;
      if (end >= 0) while (this.line[end + closeLen] === '"') closeLen++;
    } else if (kind === 'G') {
      end = this.line.indexOf('`');
    } else if (kind === 'T') {
      for (let j = 0; j < n; j++) {
        if (this.line[j] === '\\') j++;
        else if (this.line[j] === '`') {
          end = j;
          break;
        }
      }
    } else if (kind === 'X') {
      const q = '"' + '#'.repeat(arg);
      end = this.line.indexOf(q);
      closeLen = q.length;
    }
    const bodyEnd = end < 0 ? n : end;
    if (kind === 'V')
      this.interpolated(0, bodyEnd, { escapes: false, doubled: true });
    else if (kind === 'T')
      this.interpolated(0, bodyEnd, { escapes: true, dollar: true });
    else
      this.stringPart(0, bodyEnd, {
        escapes: kind === 'r' && !!cfg.raw3 && !cfg.csharp,
        doubled: kind === 'v',
      });
    if (end < 0) return -1;
    this.emit(end, end + closeLen, 'string');
    return end + closeLen;
  }

  state = '';

  run(from: number, to: number): void {
    const { c, line } = this;
    const cfg = c.cfg;
    let i = from;
    const nextNonSpace = (k: number): string => {
      while (k < to && (line[k] === ' ' || line[k] === '\t')) k++;
      return k < to ? line[k]! : '';
    };
    const atLineStart = (k: number) => /^\s*$/.test(line.slice(0, k));
    while (i < to) {
      const ch = line[i]!;
      if (ch === ' ' || ch === '\t') {
        i++;
        continue;
      }
      const two = line.substr(i, 2);

      // Comments.
      if (two === '//') {
        const doc =
          cfg.doc === '///'
            ? line.startsWith('///', i) && line[i + 3] !== '/'
            : cfg.doc === '//!'
              ? line.startsWith('///', i) || line.startsWith('//!', i)
              : false;
        if (doc && cfg.csharp) this.docComment(i, to);
        else this.emit(i, to, 'comment', ...(doc ? ['doc'] : []));
        i = to;
        continue;
      }
      if (cfg.hash && ch === '#' && !cfg.attr) {
        this.emit(i, to, 'comment');
        i = to;
        continue;
      }
      if (two === '/*') {
        const doc =
          cfg.doc === '/**' && line[i + 2] === '*' && line[i + 3] !== '/';
        i = this.blockComment(i + 2, to, i, doc, 1);
        continue;
      }
      if (ch === '#' && cfg.preproc && atLineStart(i)) {
        this.directive(i, to);
        i = to;
        continue;
      }
      if (ch === '#' && cfg.attr === 'rust' && /^#!?\[/.test(line.slice(i))) {
        const close = line.indexOf(']', i);
        const end = close < 0 ? to : close + 1;
        this.emit(i, line.indexOf('[', i) + 1, 'punctuation');
        const m = /^[\w:]+/.exec(line.slice(line.indexOf('[', i) + 1));
        const s = line.indexOf('[', i) + 1;
        if (m) this.emit(s, s + m[0].length, 'type', 'attribute');
        const inner = new Scanner(c, line);
        inner.run(s + (m ? m[0].length : 0), Math.max(s, end - 1));
        this.out.push(...inner.out);
        if (close >= 0) this.emit(close, close + 1, 'punctuation');
        i = end;
        this.mark(']', 'punctuation');
        continue;
      }

      // Strings.
      if (ch === '"' || (ch === '$' || ch === '@') && /^[$@]{1,2}"/.test(line.slice(i, i + 3)) && cfg.csharp) {
        i = this.stringStart(i, to);
        continue;
      }
      if (cfg.singleQuoteString && ch === "'") {
        i = this.quoted(i, "'", {});
        this.mark('"', 'string');
        continue;
      }
      if (ch === '`' && cfg.backtick) {
        const close = this.findBacktick(i + 1);
        if (cfg.backtick === 'raw') {
          const end = close < 0 ? to : close;
          this.emit(i, i + 1, 'string');
          this.stringPart(i + 1, end, { escapes: false });
          if (close >= 0) this.emit(close, close + 1, 'string');
          else this.state = 'G';
          i = close < 0 ? to : close + 1;
        } else {
          const end = close < 0 ? to : close;
          this.emit(i, i + 1, 'string');
          this.interpolated(i + 1, end, { escapes: true, dollar: true });
          if (close >= 0) this.emit(close, close + 1, 'string');
          else this.state = 'T';
          i = close < 0 ? to : close + 1;
        }
        this.mark('"', 'string');
        continue;
      }
      if (ch === "'" && cfg.lifetimes) {
        const m = /^'[A-Za-z_]\w*(?!')/.exec(line.slice(i, to));
        if (m && !/^'.'/.test(line.slice(i, i + 3)) && !/^'\\/.test(line.slice(i, i + 2))) {
          this.emit(i, i + m[0].length, 'qualifier', 'lifetime');
          i += m[0].length;
          continue;
        }
      }
      if (ch === "'" && cfg.chars) {
        i = this.charLiteral(i, to);
        this.mark("'", 'string');
        continue;
      }
      if (cfg.rustRaw && /^b?r#*"/.test(line.slice(i, i + 12))) {
        i = this.rustRaw(i, to);
        continue;
      }

      // Regex literal (JavaScript, TypeScript).
      if (
        ch === '/' &&
        cfg.regex &&
        (this.prevText === '' ||
          /^[(,=:[!&|?{};+\-*%<>~^]$/.test(this.prevText) ||
          (this.prevCat === 'keyword-control' || this.prevCat === 'keyword') &&
            /^(return|typeof|case|in|of|delete|void|throw|new|else|do)$/.test(
              this.prevText,
            ))
      ) {
        const end = this.regexEnd(i + 1, to);
        if (end > 0) {
          this.emit(i, end, 'string', 'regex');
          this.mark('"', 'string');
          i = end;
          continue;
        }
      }

      // Numbers.
      if (/\d/.test(ch) || (ch === '.' && /\d/.test(line[i + 1] ?? ''))) {
        NUMBER.lastIndex = i;
        const m = NUMBER.exec(line);
        if (m && m.index === i) {
          const text = m[0].slice(0, Math.min(m[0].length, to - i));
          const valid = numberValid(text, cfg.suffix);
          this.emit(i, i + text.length, 'number', ...(valid ? [] : ['invalid']));
          i += text.length;
          this.mark(text, 'number');
          continue;
        }
      }

      // Attributes and decorators.
      if (
        cfg.attr === 'cs' &&
        ch === '[' &&
        (this.prevText === '' || this.prevText === ']' || this.prevText === '(' || this.prevText === ',')
      ) {
        const m = /^\[\s*(?:[A-Za-z_]\w*\s*:\s*)?([A-Za-z_][\w.]*)(?=\s*[(\],])/.exec(
          line.slice(i, to),
        );
        if (m) {
          const nameAt = i + m[0].length - m[1]!.length;
          this.emit(i, nameAt, 'punctuation');
          this.emit(nameAt, nameAt + m[1]!.length, 'type', 'attribute');
          i = nameAt + m[1]!.length;
          this.mark(m[1]!, 'type');
          continue;
        }
      }
      if (cfg.attr === 'at' && ch === '@' && isWordStart(line[i + 1])) {
        const m = /^@[\p{L}_$][\w$.]*/u.exec(line.slice(i, to))!;
        this.emit(i, i + m[0].length, 'type', 'attribute');
        i += m[0].length;
        this.mark(m[0], 'type');
        continue;
      }

      // Identifiers and keywords.
      const idRe = cfg.csharp ? CS_IDENT : IDENT;
      if (
        isWordStart(ch) ||
        (cfg.csharp && (ch === '\\' || ch === '@') && /[\p{L}_\\]/u.test(line[i + 1] ?? ''))
      ) {
        let start = i;
        let verbatim = false;
        if (ch === '@') {
          verbatim = true;
          start = i + 1;
        }
        idRe.lastIndex = start;
        const m = idRe.exec(line);
        if (m && m.index === start) {
          const word = m[0];
          const end = Math.min(to, start + word.length);
          i = this.word(verbatim ? i : start, end, line.slice(start, end), verbatim, nextNonSpace(end), to);
          continue;
        }
      }

      // Operators and punctuation.
      if (ch === '<' && cfg.generics && this.genericOpen(i, to)) {
        this.emit(i, i + 1, 'punctuation', 'generic');
        this.genDepth++;
        i++;
        this.mark('<', 'punctuation');
        continue;
      }
      if (ch === '>' && this.genDepth > 0) {
        this.emit(i, i + 1, 'punctuation', 'generic');
        this.genDepth--;
        i++;
        this.mark('>', 'punctuation', true);
        continue;
      }
      if (ch === '?' && this.prevTypeLike && /[\s,>\])[=;{]|^$/.test(line[i + 1] ?? '')) {
        this.emit(i, i + 1, 'operator', 'nullable');
        i++;
        this.mark('?', 'operator', true);
        continue;
      }
      if (/[{}()[\];,.]/.test(ch)) {
        if (ch === '.' && line.startsWith('...', i)) {
          this.emit(i, i + 3, 'operator');
          i += 3;
          this.mark('...', 'operator');
          continue;
        }
        if (ch === '.' && line.startsWith('..', i)) {
          this.emit(i, i + 2, 'operator');
          i += 2;
          this.mark('..', 'operator');
          continue;
        }
        this.emit(i, i + 1, 'punctuation');
        if (ch === ';') this.query = false;
        if (ch === ')' && this.recordParams > 0) this.recordParams--;
        const wasType = (ch === ']' || ch === ')') && this.prevTypeLike;
        this.mark(ch, 'punctuation', ch === ']' && wasType);
        i++;
        continue;
      }
      OPERATOR.lastIndex = i;
      const om = OPERATOR.exec(line);
      if (om && om.index === i) {
        const len = Math.min(om[0].length, to - i);
        this.emit(i, i + len, 'operator');
        this.mark(om[0], 'operator');
        i += len;
        continue;
      }
      // Unknown character: leave as text.
      i++;
    }
  }

  private docComment(i: number, to: number) {
    const body = this.line.slice(i, to);
    let a = 0;
    const re = /<\/?[A-Za-z][^<>]*>/g;
    for (let m = re.exec(body); m; m = re.exec(body)) {
      this.emit(i + a, i + m.index, 'comment', 'doc');
      this.emit(i + m.index, i + m.index + m[0].length, 'comment', 'doc', 'tag');
      a = m.index + m[0].length;
    }
    this.emit(i + a, to, 'comment', 'doc');
  }

  private blockComment(from: number, to: number, start: number, doc: boolean, depth: number): number {
    const nested = this.c.cfg.nestedBlock === true;
    let j = from;
    let d = depth;
    while (j < to) {
      if (nested && this.line.startsWith('/*', j)) {
        d++;
        j += 2;
      } else if (this.line.startsWith('*/', j)) {
        d--;
        j += 2;
        if (d === 0) {
          this.emit(start, j, 'comment', ...(doc ? ['doc'] : []));
          return j;
        }
      } else j++;
    }
    this.emit(start, to, 'comment', ...(doc ? ['doc'] : []));
    this.state = (doc ? 'B' : 'b') + (nested ? String(d) : '');
    return to;
  }

  private directive(i: number, to: number) {
    const m = /^#\s*([A-Za-z]+)/.exec(this.line.slice(i, to));
    if (!m) {
      this.emit(i, i + 1, 'keyword', 'preprocessor');
      return;
    }
    const end = i + m[0].length;
    this.emit(i, end, 'keyword', 'preprocessor');
    const word = m[1]!;
    if (/^(?:region|endregion|error|warning|line)$/.test(word)) {
      this.emit(end, to, 'comment', 'preprocessor');
      return;
    }
    const inner = new Scanner(this.c, this.line);
    const rest = this.line.slice(end, to);
    if (/^(?:if|elif|else|define|undef)$/.test(word)) {
      const re = /[A-Za-z_]\w*/g;
      for (let k = re.exec(rest); k; k = re.exec(rest)) {
        const cat = /^(true|false)$/.test(k[0]) ? 'keyword' : 'constant';
        this.emit(end + k.index, end + k.index + k[0].length, cat, 'preprocessor');
      }
      return;
    }
    inner.run(end, to);
    this.out.push(...inner.out);
  }

  private findBacktick(from: number): number {
    const raw = this.c.cfg.backtick === 'raw';
    for (let j = from; j < this.line.length; j++) {
      if (!raw && this.line[j] === '\\') j++;
      else if (this.line[j] === '`') return j;
    }
    return -1;
  }

  private regexEnd(from: number, to: number): number {
    let inClass = false;
    for (let j = from; j < to; j++) {
      const ch = this.line[j]!;
      if (ch === '\\') j++;
      else if (ch === '[') inClass = true;
      else if (ch === ']') inClass = false;
      else if (ch === '/' && !inClass) {
        let k = j + 1;
        while (k < to && /[a-z]/i.test(this.line[k]!)) k++;
        return j === from ? -1 : k;
      }
    }
    return -1;
  }

  private charLiteral(i: number, to: number): number {
    const m = /^'(?:\\(?:u[0-9a-fA-F]{4}|x[0-9a-fA-F]{1,4}|u\{[0-9a-fA-F]+\}|.)|[^'\\])'/.exec(
      this.line.slice(i, to),
    );
    if (m) {
      this.emit(i, i + 1, 'string', 'char');
      if (m[0][1] === '\\') {
        this.emit(i + 1, i + m[0].length - 1, 'string', 'char', 'escape');
      } else this.emit(i + 1, i + m[0].length - 1, 'string', 'char');
      this.emit(i + m[0].length - 1, i + m[0].length, 'string', 'char');
      return i + m[0].length;
    }
    // Unterminated or malformed: mark the quote and one character.
    this.emit(i, Math.min(to, i + 2), 'string', 'char', 'invalid');
    return Math.min(to, i + 2);
  }

  private rustRaw(i: number, to: number): number {
    const m = /^(b?r)(#*)"/.exec(this.line.slice(i, to))!;
    const open = i + m[0].length;
    const q = '"' + m[2];
    const close = this.line.indexOf(q, open);
    this.emit(i, open, 'string');
    if (close < 0) {
      this.stringPart(open, to, { escapes: false });
      this.state = 'X' + m[2]!.length;
      return to;
    }
    this.stringPart(open, close, { escapes: false });
    this.emit(close, close + q.length, 'string');
    return close + q.length;
  }

  private stringStart(i: number, to: number): number {
    const cfg = this.c.cfg;
    const line = this.line;
    let j = i;
    let interp = false;
    let verb = false;
    let dollars = 0;
    while (j < to && (line[j] === '$' || line[j] === '@')) {
      if (line[j] === '$') {
        interp = true;
        dollars++;
      } else verb = true;
      j++;
    }
    if (line[j] !== '"') {
      this.emit(i, j, 'operator');
      return j;
    }
    const prefix = j - i;
    // Raw string literal: three or more quotes.
    let q = 0;
    while (line[j + q] === '"') q++;
    if (cfg.raw3 && q >= 3) {
      const quotes = '"'.repeat(q);
      const open = j + q;
      const close = line.indexOf(quotes, open);
      this.emit(i, open, 'string', 'raw');
      if (close < 0) {
        this.stringPart(open, to, { escapes: !cfg.csharp, mods: ['raw'] });
        this.state = (interp ? 'R' : 'r') + q;
        return to;
      }
      let end = close + q;
      while (line[end] === '"') end++;
      this.stringPart(open, close, { escapes: !cfg.csharp, mods: ['raw'] });
      this.emit(close, end, 'string', 'raw');
      return end;
    }
    if (prefix > 0) this.emit(i, j, 'string', 'prefix');
    const n = to;
    let k = j + 1;
    let closed = false;
    while (k < n) {
      const ch = line[k]!;
      if (verb) {
        if (ch === '"') {
          if (line[k + 1] === '"') {
            k += 2;
            continue;
          }
          closed = true;
          break;
        }
      } else if (ch === '\\') {
        k += 2;
        continue;
      } else if (ch === '"') {
        closed = true;
        break;
      }
      if (interp && ch === '{') {
        if (line[k + 1] === '{') {
          k += 2;
          continue;
        }
        const close = this.holeEnd(k, n);
        if (close > 0) {
          k = close + 1;
          continue;
        }
      }
      k++;
    }
    const bodyEnd = closed ? k : n;
    this.emit(j, j + 1, 'string', ...(closed || verb ? [] : ['unterminated']));
    if (interp)
      this.interpolated(j + 1, bodyEnd, {
        escapes: !verb,
        doubled: verb,
      });
    else
      this.stringPart(j + 1, bodyEnd, {
        escapes: !verb,
        doubled: verb,
        mods: closed || verb ? [] : ['unterminated'],
      });
    if (closed) this.emit(k, k + 1, 'string');
    else if (verb) this.state = interp ? 'V' : 'v';
    this.mark('"', 'string');
    void dollars;
    return closed ? k + 1 : n;
  }

  private genericOpen(i: number, to: number): boolean {
    if (!(this.prevCat === 'type' || this.prevCat === 'identifier' || this.prevCat === 'function' || this.prevText === '>')) return false;
    if (this.line[i - 1] === ' ' ) return false;
    let depth = 0;
    for (let j = i; j < to; j++) {
      const ch = this.line[j]!;
      if (ch === '<') depth++;
      else if (ch === '>') {
        depth--;
        if (depth === 0) return true;
      } else if (!/[\w\s,.?[\]()*&:$']/.test(ch)) return false;
    }
    return false;
  }

  private word(
    start: number,
    end: number,
    word: string,
    verbatim: boolean,
    next: string,
    to: number,
  ): number {
    this.wordInner(start, end, word, verbatim, next, to);
    return this.cfg2end ?? end;
  }

  private cfg2end: number | undefined;

  private wordInner(
    start: number,
    end: number,
    word: string,
    verbatim: boolean,
    next: string,
    to: number,
  ) {
    this.cfg2end = undefined;
    const { c, line } = this;
    const cfg = c.cfg;
    const prev = this.prevText;
    const afterDot = prev === '.' || prev === '?.' || prev === '::';
    const code = line.slice(0, start);
    const rest = line.slice(end, to);
    const nextWord = /^\s*([\p{L}_@$][\p{L}\p{Nd}_$]*)/u.exec(rest)?.[1] ?? '';
    const isCall = next === '(' || (cfg.generics && /^<[\w\s,.?[\]()*&:]*>\s*\(/.test(rest));

    if (verbatim) {
      this.emit(start, end, 'identifier', 'verbatim');
      this.mark(word, 'identifier');
      return;
    }
    if (afterDot && /\b(?:namespace|using)\s+[\w.]*$/.test(code)) {
      this.emit(start, end, 'qualifier', 'namespace');
      this.mark(word, 'qualifier');
      return;
    }
    if (afterDot) {
      if (isCall) this.emit(start, end, 'function', 'user', 'call');
      else this.emit(start, end, 'identifier', 'member');
      this.mark(word, isCall ? 'function' : 'identifier');
      return;
    }
    if (cfg.macros && next === '!' && line[end] === '!') {
      this.emit(start, end + 1, 'function', 'macro');
      this.cfg2end = end + 1;
      this.mark(word, 'function');
      return;
    }
    // Contextual keywords.
    if (cfg.csharp) {
      const ctx = this.csContextual(word, start, end, next, nextWord, code);
      if (ctx) {
        this.emit(start, end, ctx.cat, ...ctx.mods);
        this.mark(word, ctx.cat);
        return;
      }
    }
    if (c.ctl.has(word)) {
      this.emit(start, end, 'keyword-control');
      this.mark(word, 'keyword-control');
      return;
    }
    if (c.kw.has(word)) {
      if (cfg.csharp && /^(?:new)$/.test(word)) {
        this.emit(start, end, 'keyword');
        this.mark(word, 'keyword');
        return;
      }
      this.emit(start, end, 'keyword');
      this.mark(word, 'keyword');
      return;
    }
    if (c.ty.has(word)) {
      this.emit(start, end, 'type', 'builtin');
      this.mark(word, 'type', true);
      return;
    }
    if (c.co.has(word)) {
      this.emit(start, end, 'constant');
      this.mark(word, 'constant');
      return;
    }
    if (word === '_' && cfg.csharp) {
      this.emit(start, end, 'constant', 'discard');
      this.mark(word, 'constant');
      return;
    }
    if (c.dw.has(prev) && this.prevCat.startsWith('keyword')) {
      const cat = /^(?:namespace|package|module|mod)$/.test(prev)
        ? 'qualifier'
        : 'type';
      // Dotted namespace names are one run of tokens.
      this.emit(start, end, cat, cat === 'type' ? 'class' : 'namespace', 'declaration');
      this.mark(word, cat);
      if (/^(?:record)$/.test(prev) || /^record\b/.test(code.trim()) || /\brecord\b/.test(code)) {
        if (next === '(') this.recordParams = 1;
      }
      if (next === '(' && /\b(?:record|struct|class)\b/.test(code)) this.recordParams = 1;
      return;
    }
    if (c.fw.has(prev) && this.prevCat.startsWith('keyword')) {
      this.emit(start, end, 'function', 'user', 'declaration');
      this.mark(word, 'function');
      return;
    }
    if (prev === 'new' && this.prevCat === 'keyword') {
      this.emit(start, end, 'type', 'class');
      this.mark(word, 'type', true);
      return;
    }
    if (this.recordParams > 0 && this.prevTypeLike && (next === ',' || next === ')')) {
      this.emit(start, end, 'identifier', 'declaration', 'property');
      this.mark(word, 'identifier');
      return;
    }
    if (isCall) {
      const decl =
        (this.prevTypeLike && prev !== 'new') ||
        (c.mod.has(prev) && /^[A-Z]/.test(word));
      this.emit(start, end, 'function', 'user', decl ? 'declaration' : 'call');
      this.mark(word, 'function');
      return;
    }
    // Property names inside patterns: `{ Status: "x" }`.
    if (
      next === ':' &&
      line[line.indexOf(':', end) + 1] !== ':' &&
      (prev === '{' || prev === ',') &&
      / (?:is|and|or|not|case) |=>/.test(line)
    ) {
      this.emit(start, end, 'identifier', 'property');
      this.mark(word, 'identifier');
      return;
    }
    const pascal = /^[A-Z]/.test(word);
    const typeLead =
      c.tl.has(prev) ||
      this.genDepth > 0 ||
      (prev === ':' && /\b(?:class|struct|interface|record)\b/.test(code)) ||
      (prev === ':' && cfg.id === 'typescript') ||
      (prev === ',' && /\b(?:class|struct|interface|record|where)\b/.test(code) && !/[(=]/.test(code)) ||
      (c.mod.has(prev) && this.prevCat.startsWith('keyword')) ||
      (this.prevTypeLike && /^</.test(rest)) ||
      (prev === '(' && /(?:\(|,)\s*$/.test(code) && /^\s+[\p{L}_@]/u.test(rest) && nextWord !== 'in' && !c.kw.has(nextWord) && !c.ctl.has(nextWord));
    const nextIsIdent =
      /^\s+[\p{L}_@$]/u.test(rest) &&
      !c.kw.has(nextWord) &&
      !c.ctl.has(nextWord) &&
      !/^(?:is|as|in|and|or|not|when|with)$/.test(nextWord);
    if (pascal && (typeLead || nextIsIdent || /^<[\w\s,.?[\]()*&:]*>/.test(rest) && cfg.generics)) {
      this.emit(start, end, 'type', 'class');
      this.mark(word, 'type', true);
      return;
    }
    if (pascal && next === '.' && cfg.csharp && /^[A-Z]/.test(word) && /^\.[A-Z]\w*\(/.test(rest)) {
      // Static class access such as `Console.WriteLine(`.
      this.emit(start, end, 'type', 'class');
      this.mark(word, 'type');
      return;
    }
    this.emit(start, end, 'identifier');
    this.mark(word, 'identifier', this.prevTypeLike && false);
  }

  private csContextual(
    word: string,
    start: number,
    end: number,
    next: string,
    nextWord: string,
    code: string,
  ): { cat: TokenCategory; mods: string[] } | null {
    const prev = this.prevText;
    const line = this.line;
    const prevOk = prev !== '.' && prev !== '?.';
    switch (word) {
      case 'var':
      case 'await':
      case 'async':
      case 'yield':
      case 'dynamic':
      case 'partial':
      case 'global':
      case 'required':
        if (word === 'partial' && !/^(?:class|struct|interface|record|void|static|public|private)/.test(nextWord)) return null;
        if (word === 'global' && next !== ':') return null;
        if (word === 'dynamic' || word === 'var')
          return { cat: 'keyword', mods: [] };
        return { cat: word === 'await' || word === 'yield' ? 'keyword-control' : 'keyword', mods: [] };
      case 'record':
        return prevOk && (/^(?:class|struct)$/.test(nextWord) || /^[A-Z]/.test(nextWord) || (this.c.mod.has(prev) && nextWord !== ''))
          ? { cat: 'keyword', mods: [] }
          : null;
      case 'get':
      case 'set':
      case 'init':
      case 'add':
      case 'remove':
        return (prev === '{' || prev === ';' || prev === '}' || this.c.mod.has(prev)) &&
          (next === ';' || next === '{' || line.startsWith('=>', end + (line.slice(end).search(/\S/) === -1 ? 0 : line.slice(end).search(/\S/))))
          ? { cat: 'keyword', mods: ['accessor'] }
          : null;
      case 'value':
        return null;
      case 'nameof':
        return next === '(' ? { cat: 'function', mods: ['builtin'] } : null;
      case 'when':
        return /\b(?:case|catch)\b|=>/.test(code) || / is /.test(code)
          ? { cat: 'keyword-control', mods: [] }
          : null;
      case 'and':
      case 'or':
      case 'not':
        return /\b(?:is|case|when|switch)\b|=>/.test(line)
          ? { cat: 'keyword', mods: ['operator'] }
          : null;
      case 'with':
        return next === '{' ? { cat: 'keyword', mods: ['operator'] } : null;
      case 'switch':
        return { cat: 'keyword-control', mods: [] };
      default:
        break;
    }
    if (
      /^(?:from|where|select|group|by|into|orderby|join|on|equals|let|ascending|descending)$/.test(word)
    ) {
      if (word === 'from' && /^\s*[\w<>?,.[\]]*\s*\w+\s+in\b/.test(line.slice(end))) {
        this.query = true;
        return { cat: 'keyword', mods: ['linq'] };
      }
      if (this.query && prevOk) return { cat: 'keyword', mods: ['linq'] };
    }
    return null;
  }
}

/** Builds the line tokenizer of a C-family language. */
export function cFamilyTokenizer(cfg: CFamily) {
  const c = compile(cfg);
  return (line: string, state: string): LineResult => {
    const sc = new Scanner(c, line);
    let q = false;
    let st = state;
    if (st.endsWith('~q')) {
      q = true;
      st = st.slice(0, -2);
    }
    sc.query = q;
    let i = 0;
    if (st) {
      const kind = st[0]!;
      const arg = Number(st.slice(1)) || 1;
      if (kind === 'b' || kind === 'B') {
        let depth = Number(st.slice(1)) || 1;
        const doc = kind === 'B';
        const nested = cfg.nestedBlock === true;
        let j = 0;
        let end = -1;
        while (j < line.length) {
          if (nested && line.startsWith('/*', j)) {
            depth++;
            j += 2;
          } else if (line.startsWith('*/', j)) {
            depth--;
            j += 2;
            if (depth === 0) {
              end = j;
              break;
            }
          } else j++;
        }
        if (end < 0) {
          sc.emit(0, line.length, 'comment', ...(doc ? ['doc'] : []));
          return { tokens: sc.out, state: (doc ? 'B' : 'b') + (nested ? depth : '') + (sc.query ? '~q' : '') };
        }
        sc.emit(0, end, 'comment', ...(doc ? ['doc'] : []));
        i = end;
      } else {
        const next = sc.continueString(kind, arg);
        if (next < 0) return { tokens: sc.out, state: st };
        i = next;
      }
    }
    sc.state = '';
    sc.run(i, line.length);
    return { tokens: sc.out, state: sc.state + (sc.query && !sc.state ? '~q' : '') };
  };
}
