/** Dependency-free Python tokenizer (CODEV-A08): strings, f-strings, numbers, decorators, definitions, hints, REPL sessions. */
import type { CodeToken, TokenCategory } from './tokens.js';
import type { LineResult } from './sql-lexer.js';

const w = (s: string): ReadonlySet<string> =>
  new Set(s.split(/\s+/).filter(Boolean));

const control = w(
  'if elif else for while try except finally with return raise break continue pass yield await assert match case',
);
const keywords = w(
  'and as async class def del from global import in is lambda nonlocal not or type',
);
const opKeywords = w('and or not in is');
const constants = w('True False None Ellipsis NotImplemented __debug__');
const builtinFns = w(
  'abs range slice aiter all anext any ascii bin breakpoint callable chr compile delattr dir divmod enumerate eval exec filter format getattr globals hasattr hash help hex id input isinstance issubclass iter len locals map max min next oct open ord pow print repr reversed round setattr sorted sum vars zip super __import__',
);
const builtinTypes = w(
  'int str float complex bool bytes bytearray list dict set frozenset tuple object type range slice property classmethod staticmethod memoryview',
);

const NUMBER =
  /(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*\.?[\d_]*(?:[eE][+-]?[\d_]+)?|\.\d[\d_]*(?:[eE][+-]?[\d_]+)?)[jJ]?[A-Za-z0-9_]*/y;
const NUMBER_OK =
  /^(?:0[xX][0-9a-fA-F]+(?:_[0-9a-fA-F]+)*|0[bB][01]+(?:_[01]+)*|0[oO][0-7]+(?:_[0-7]+)*|(?:0+(?:_0+)*|[1-9]\d*(?:_\d+)*)(?:\.(?:\d+(?:_\d+)*)?)?(?:[eE][+-]?\d+(?:_\d+)*)?[jJ]?|\d+(?:_\d+)*\.(?:\d+(?:_\d+)*)?(?:[eE][+-]?\d+(?:_\d+)*)?[jJ]?|\.\d+(?:_\d+)*(?:[eE][+-]?\d+(?:_\d+)*)?[jJ]?)$/;
const IDENT = /[\p{L}\p{Nl}_][\p{L}\p{Nl}\p{Mn}\p{Mc}\p{Nd}\p{Pc}]*/uy;
const OPERATOR = /\*\*=?|\/\/=?|->|:=|==|!=|<=|>=|<<=?|>>=?|[+\-*/%&|^~<>=@]=?/y;
const ESCAPE =
  /\\(?:N\{[^}]*\}|u[0-9a-fA-F]{4}|U[0-9a-fA-F]{8}|x[0-9a-fA-F]{2}|[0-7]{1,3}|[\s\S])/y;
const PREFIX = /^([rRbBuUfF]{1,2})(?=['"])/;

interface State {
  /** Open multi-line string: quote char, f and r flags. */
  str: string;
  depth: number;
  repl: boolean;
  defDepth: number;
  cont: boolean;
}

function parse(s: string): State {
  const [str = '', d = '0', r = '', dd = '0', c = ''] = s.split('|');
  return {
    str,
    depth: Number(d) || 0,
    repl: r === 'r',
    defDepth: Number(dd) || 0,
    cont: c === 'c',
  };
}
const dump = (s: State): string =>
  s.str || s.depth || s.repl || s.defDepth || s.cont
    ? `${s.str}|${s.depth}|${s.repl ? 'r' : ''}|${s.defDepth}|${s.cont ? 'c' : ''}`
    : '';

class Py {
  out: CodeToken[] = [];
  prev = '';
  prevCat: TokenCategory | '' = '';
  ann = false;
  annDepth = 0;
  pendingDef = false;
  bracket = 0;
  constructor(
    readonly line: string,
    public st: State,
  ) {
    this.bracket = st.depth;
  }

  emit(a: number, b: number, cat: TokenCategory, ...mods: string[]) {
    if (b > a) this.out.push({ start: a, end: b, category: cat, modifiers: mods });
  }
  mark(t: string, c: TokenCategory | '') {
    this.prev = t;
    this.prevCat = c;
  }

  strPart(a: number, b: number, raw: boolean, mods: string[] = []) {
    let from = a;
    let i = a;
    while (i < b) {
      if (!raw && this.line[i] === '\\') {
        this.emit(from, i, 'string', ...mods);
        ESCAPE.lastIndex = i;
        const m = ESCAPE.exec(this.line);
        const end = Math.min(b, i + (m ? m[0].length : 2));
        this.emit(i, end, 'string', ...mods, 'escape');
        from = i = end;
      } else i++;
    }
    this.emit(from, b, 'string', ...mods);
  }

  /** Index of the `}` closing the hole opened at `open`, or -1. */
  holeEnd(open: number, limit: number): number {
    let depth = 0;
    for (let i = open; i < limit; i++) {
      const ch = this.line[i]!;
      if (ch === '"' || ch === "'") {
        const q = ch;
        for (i++; i < limit && this.line[i] !== q; i++)
          if (this.line[i] === '\\') i++;
      } else if (ch === '{') depth++;
      else if (ch === '}' && --depth === 0) return i;
    }
    return -1;
  }

  fbody(a: number, b: number, raw: boolean, spec = false) {
    let from = a;
    let i = a;
    const flush = (end: number) => {
      if (spec) this.emit(from, end, 'string', 'interpolation', 'format');
      else this.strPart(from, end, raw);
    };
    while (i < b) {
      const ch = this.line[i]!;
      if (!raw && !spec && ch === '\\') {
        i += 2;
        continue;
      }
      if ((ch === '{' || ch === '}') && this.line[i + 1] === ch && !spec) {
        flush(i);
        this.emit(i, i + 2, 'string', 'escape');
        from = i = i + 2;
        continue;
      }
      if (ch === '{') {
        const close = this.holeEnd(i, b);
        if (close > 0) {
          flush(i);
          this.emit(i, i + 1, 'punctuation', 'interpolation');
          // Split expression, conversion and format spec at top level.
          let depth = 0;
          let conv = -1;
          let fmt = -1;
          for (let k = i + 1; k < close; k++) {
            const c2 = this.line[k]!;
            if ('([{'.includes(c2)) depth++;
            else if (')]}'.includes(c2)) depth--;
            else if (c2 === '"' || c2 === "'") {
              for (k++; k < close && this.line[k] !== c2; k++);
            } else if (depth === 0) {
              if (c2 === '!' && this.line[k + 1] !== '=' && conv < 0 && fmt < 0)
                conv = k;
              else if (c2 === ':' && fmt < 0) {
                fmt = k;
                break;
              }
            }
          }
          const exprEnd = conv >= 0 ? conv : fmt >= 0 ? fmt : close;
          const inner = new Py(this.line, { ...this.st, str: '', repl: false });
          inner.run(i + 1, exprEnd);
          for (const t of inner.out)
            this.out.push({ ...t, modifiers: [...t.modifiers, 'interpolation'] });
          if (conv >= 0)
            this.emit(conv, fmt >= 0 ? fmt : close, 'string', 'interpolation', 'conversion');
          if (fmt >= 0) this.fbody(fmt, close, raw, true);
          this.emit(close, close + 1, 'punctuation', 'interpolation');
          from = i = close + 1;
          continue;
        }
      }
      i++;
    }
    flush(b);
  }

  /** Scans a string literal whose prefix starts at `i`; returns the next index. */
  string(i: number, to: number): number {
    const line = this.line;
    const pm = PREFIX.exec(line.slice(i, i + 3));
    const prefix = pm ? pm[1]! : '';
    const q0 = i + prefix.length;
    const quote = line[q0]!;
    const triple = line.startsWith(quote.repeat(3), q0);
    const f = /f/i.test(prefix);
    const raw = /r/i.test(prefix);
    const open = q0 + (triple ? 3 : 1);
    const docstring =
      triple &&
      this.prev === '' &&
      this.bracket === 0 &&
      prefix === '' &&
      /^\s*$/.test(line.slice(0, i)) &&
      !this.st.repl;
    const mods = docstring ? ['doc'] : [];
    const cat: TokenCategory = docstring ? 'comment' : 'string';
    if (prefix) this.emit(i, q0, 'string', 'prefix');
    // Find the end.
    let j = open;
    let end = -1;
    while (j < to) {
      const ch = line[j]!;
      if (ch === '\\' && !(raw && false)) {
        j += 2;
        continue;
      }
      if (f && ch === '{' && line[j + 1] !== '{') {
        const close = this.holeEnd(j, to);
        if (close > 0) {
          j = close + 1;
          continue;
        }
      } else if (f && ch === '{') {
        j += 2;
        continue;
      }
      if (ch === quote && (!triple || line.startsWith(quote.repeat(3), j))) {
        end = j;
        break;
      }
      j++;
    }
    const closeLen = triple ? 3 : 1;
    const bodyEnd = end >= 0 ? end : Math.min(to, line.length);
    this.emit(q0, open, cat, ...mods);
    if (docstring) this.emit(open, bodyEnd, 'comment', 'doc');
    else if (f) this.fbody(open, bodyEnd, raw);
    else this.strPart(open, bodyEnd, raw);
    if (end >= 0) {
      this.emit(end, end + closeLen, cat, ...mods);
      this.mark('"', 'string');
      return end + closeLen;
    }
    if (triple) {
      this.st.str = quote + (f ? 'f' : '') + (raw ? 'r' : '') + (docstring ? 'd' : '');
    } else if (line.endsWith('\\')) {
      this.st.cont = true;
      this.st.str = quote + (f ? 'f' : '') + (raw ? 'r' : '') + 's';
    } else this.out.push({ start: q0, end: q0 + 1, category: 'string', modifiers: ['unterminated'] });
    this.mark('"', 'string');
    return Math.min(to, line.length);
  }

  run(from: number, to: number): void {
    const { line } = this;
    let i = from;
    const atStart = (k: number) => /^\s*$/.test(line.slice(0, k));
    const next = (k: number): string => {
      while (k < to && (line[k] === ' ' || line[k] === '\t')) k++;
      return k < to ? line[k]! : '';
    };
    while (i < to) {
      const ch = line[i]!;
      if (ch === ' ' || ch === '\t') {
        i++;
        continue;
      }
      if (ch === '#') {
        this.emit(i, to, 'comment');
        return;
      }
      if (ch === '"' || ch === "'" || (PREFIX.test(line.slice(i, i + 3)) && /[rRbBuUfF]/.test(ch))) {
        i = this.string(i, to);
        if (this.st.str) return;
        continue;
      }
      if (/\d/.test(ch) || (ch === '.' && /\d/.test(line[i + 1] ?? ''))) {
        NUMBER.lastIndex = i;
        const m = NUMBER.exec(line);
        if (m && m.index === i) {
          const t = m[0];
          this.emit(i, i + t.length, 'number', ...(NUMBER_OK.test(t) ? [] : ['invalid']));
          i += t.length;
          this.mark(t, 'number');
          continue;
        }
      }
      if (ch === '@' && atStart(i) && /[\p{L}_]/u.test(line[i + 1] ?? '')) {
        const m = /^@[\p{L}\p{Nd}_.]+/u.exec(line.slice(i, to))!;
        this.emit(i, i + m[0].length, 'function', 'decorator');
        i += m[0].length;
        this.mark(m[0], 'function');
        continue;
      }
      IDENT.lastIndex = i;
      const im = /[\p{L}_]/u.test(ch) ? IDENT.exec(line) : null;
      if (im && im.index === i) {
        const word = im[0].slice(0, to - i);
        this.word(i, i + word.length, word, next(i + word.length), to);
        i += word.length;
        continue;
      }
      if ('()[]{},:;.'.includes(ch)) {
        if (ch === '.' && line.startsWith('...', i)) {
          this.emit(i, i + 3, 'constant');
          i += 3;
          this.mark('...', 'constant');
          continue;
        }
        this.punct(ch, i);
        i++;
        continue;
      }
      OPERATOR.lastIndex = i;
      const om = OPERATOR.exec(line);
      if (om && om.index === i) {
        this.emit(i, i + om[0].length, 'operator');
        if (om[0] === '->') {
          this.ann = true;
          this.annDepth = this.bracket;
        }
        if (om[0] === '=' && this.ann && this.bracket === this.annDepth) this.ann = false;
        this.mark(om[0], 'operator');
        i += om[0].length;
        continue;
      }
      i++;
    }
  }

  punct(ch: string, i: number) {
    this.emit(i, i + 1, 'punctuation');
    if ('([{'.includes(ch)) {
      this.bracket++;
      if (ch === '(' && this.pendingDef) {
        this.st.defDepth = this.bracket;
        this.pendingDef = false;
      }
    } else if (')]}'.includes(ch)) {
      this.bracket = Math.max(0, this.bracket - 1);
      if (this.ann && this.bracket < this.annDepth) this.ann = false;
      if (this.bracket < this.st.defDepth) this.st.defDepth = 0;
    } else if (ch === ',' && this.ann && this.bracket === this.annDepth) this.ann = false;
    else if (ch === ':') {
      if (this.ann && this.bracket === 0) this.ann = false;
      else if (this.st.defDepth > 0 && this.bracket === this.st.defDepth) {
        this.ann = true;
        this.annDepth = this.bracket;
      } else if (
        this.bracket === 0 &&
        /^\s*[A-Za-z_]\w*\s*:\s*[^\s=]/.test(this.line) &&
        !/^\s*(?:if|elif|else|for|while|try|except|finally|with|def|class|match|case|lambda)\b/.test(this.line) &&
        this.prevCat === 'identifier' &&
        /^\s*[A-Za-z_]\w*\s*$/.test(this.line.slice(0, i))
      ) {
        this.ann = true;
        this.annDepth = 0;
      }
    }
    this.mark(ch, 'punctuation');
  }

  word(a: number, b: number, word: string, next: string, to: number) {
    const prev = this.prev;
    const line = this.line;
    const rest = line.slice(b, to);
    const startOfStmt = this.prev === '' || this.prev === ':' && false;
    if (prev === '.') {
      if (next === '(') this.emit(a, b, 'function', 'user', 'call');
      else if (this.ann) this.emit(a, b, 'type', 'class');
      else this.emit(a, b, 'identifier', 'member');
      this.mark(word, 'identifier');
      return;
    }
    if (constants.has(word)) {
      this.emit(a, b, this.ann && word === 'None' ? 'constant' : 'constant');
      this.mark(word, 'constant');
      return;
    }
    // Soft keywords.
    if (
      (word === 'match' || word === 'case') &&
      startOfStmt &&
      /:/.test(rest) &&
      next !== '=' &&
      next !== '.' &&
      next !== '('.repeat(0) &&
      !/^\s*[=.,)]/.test(rest)
    ) {
      this.emit(a, b, 'keyword-control');
      this.mark(word, 'keyword-control');
      return;
    }
    if (word === 'type' && startOfStmt && /^\s+[\p{L}_]\w*\s*(?:\[[^\]]*\])?\s*=/u.test(rest)) {
      this.emit(a, b, 'keyword');
      this.mark(word, 'keyword');
      return;
    }
    if (word !== 'match' && word !== 'case' && word !== 'type' && control.has(word)) {
      this.emit(a, b, 'keyword-control');
      this.mark(word, 'keyword-control');
      return;
    }
    if (word !== 'type' && keywords.has(word)) {
      this.emit(a, b, 'keyword', ...(opKeywords.has(word) ? ['operator'] : []));
      this.mark(word, 'keyword');
      return;
    }
    if (prev === 'def') {
      this.emit(a, b, 'function', 'user', 'declaration', ...(/^__\w+__$/.test(word) ? ['dunder'] : []));
      this.pendingDef = true;
      this.mark(word, 'function');
      return;
    }
    if (prev === 'class') {
      this.emit(a, b, 'type', 'class', 'declaration');
      this.mark(word, 'type');
      return;
    }
    if (word === 'self' || word === 'cls') {
      this.emit(a, b, 'variable', 'self');
      this.mark(word, 'variable');
      return;
    }
    if (/^__\w+__$/.test(word)) {
      if (next === '(') this.emit(a, b, 'function', 'builtin', 'dunder');
      else this.emit(a, b, 'variable', 'dunder');
      this.mark(word, 'variable');
      return;
    }
    if (this.ann) {
      this.emit(a, b, 'type', builtinTypes.has(word) ? 'builtin' : 'class');
      this.mark(word, 'type');
      return;
    }
    if (builtinTypes.has(word) && next !== '=' ) {
      this.emit(a, b, 'type', 'builtin');
      this.mark(word, 'type');
      return;
    }
    if (builtinFns.has(word) && next === '(') {
      this.emit(a, b, 'function', 'builtin');
      this.mark(word, 'function');
      return;
    }
    if (/^[A-Z]\w*(?:Error|Exception|Warning|Exit|Interrupt)$/.test(word) || word === 'BaseException') {
      this.emit(a, b, 'type', 'builtin', 'exception');
      this.mark(word, 'type');
      return;
    }
    if (next === '(') {
      this.emit(a, b, 'function', 'user', 'call');
      this.mark(word, 'function');
      return;
    }
    this.emit(a, b, 'identifier');
    this.mark(word, 'identifier');
  }
}

/** Removes REPL prompts and output, keeping only the typed code (CODEV-A08-F12). */
export function stripReplPrompts(text: string): string {
  const lines = text.split(/\r\n|\r|\n/);
  if (!lines.some((l) => /^>>>(?: |$)/.test(l))) return text;
  const out: string[] = [];
  for (const l of lines) {
    const m = /^(?:>>>|\.\.\.)(?: (.*)|$)/.exec(l);
    if (m) out.push(m[1] ?? '');
  }
  return out.join('\n');
}

export function pythonLine(line: string, state: string): LineResult {
  const st = parse(state);
  const py = new Py(line, st);
  let i = 0;
  // REPL transcript: prompts, continuation prompts and output lines.
  const pm = /^(>>>|\.\.\.)(?: |$)/.exec(line);
  if (pm && (st.repl || pm[1] === '>>>') && !st.str) {
    st.repl = true;
    py.emit(0, pm[0].length, 'comment', 'prompt');
    i = pm[0].length;
    py.st.str = '';
  } else if (st.repl && !st.str) {
    py.emit(0, line.length, 'comment', 'output');
    return { tokens: py.out, state: dump(st) };
  }
  if (st.str) {
    const quote = st.str[0]!;
    const f = st.str.includes('f');
    const raw = st.str.includes('r');
    const doc = st.str.endsWith('d');
    const single = st.str.endsWith('s');
    let end = -1;
    for (let j = 0; j < line.length; j++) {
      if (line[j] === '\\') j++;
      else if (single ? line[j] === quote : line.startsWith(quote.repeat(3), j)) {
        end = j;
        break;
      }
    }
    const bodyEnd = end < 0 ? line.length : end;
    if (doc) py.emit(0, bodyEnd, 'comment', 'doc');
    else if (f) py.fbody(0, bodyEnd, raw);
    else py.strPart(0, bodyEnd, raw);
    if (end < 0) {
      if (single && !line.endsWith('\\')) st.str = '';
      return { tokens: py.out, state: dump(st) };
    }
    const len = single ? 1 : 3;
    py.emit(end, end + len, doc ? 'comment' : 'string', ...(doc ? ['doc'] : []));
    st.str = '';
    i = end + len;
    py.mark('"', 'string');
  }
  py.run(i, line.length);
  st.depth = py.bracket;
  st.cont = false;
  return { tokens: py.out, state: dump(st) };
}
