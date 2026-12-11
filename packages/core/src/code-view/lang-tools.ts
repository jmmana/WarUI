/**
 * Tools around the non-SQL languages: JSON formatting, parsing and paths, Python/C#/JSON checks,
 * embedded SQL overlays, folding ranges, the language conformance kit and the language pack policy
 * (CODEV-A07-F13, A08-F11, A09, A16-F09, A17-F13..F15, A25-F09, A25-F10).
 */
import type { CodeDiagnostic } from './diagnostics.js';
import type { TokenOverlay } from './extras.js';
import {
  getLanguage,
  registerLanguage,
  splitLines,
  tokenize,
  tokenizeLines,
  type LanguageDefinition,
} from './registry.js';
import { splitStatements } from './split.js';
import { tokenCategories, isTokenCategory } from './tokens.js';

class Positions {
  private starts: number[] = [0];
  constructor(text: string) {
    const re = /\r\n|\r|\n/g;
    for (let m = re.exec(text); m; m = re.exec(text))
      this.starts.push(m.index + m[0].length);
  }
  at(offset: number): { line: number; column: number } {
    let lo = 0;
    let hi = this.starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.starts[mid]! <= offset) lo = mid;
      else hi = mid - 1;
    }
    return { line: lo + 1, column: offset - this.starts[lo]! + 1 };
  }
}

type Adder = (
  start: number,
  end: number,
  message: string,
  code: string,
  severity?: CodeDiagnostic['severity'],
) => void;

function collector(text: string, source: string, max: number) {
  const pos = new Positions(text);
  const out: CodeDiagnostic[] = [];
  const add: Adder = (start, end, message, code, severity = 'error') => {
    if (out.length >= max) return;
    const a = pos.at(start);
    const b = pos.at(Math.max(start + 1, end));
    out.push({
      line: a.line,
      column: a.column,
      endLine: b.line,
      endColumn: b.column,
      severity,
      message,
      code,
      source,
    });
  };
  return { out, add };
}

// ------------------------------------------------------------------ JSON

class Stop extends Error {}

/** Tolerant JSON parser: reports every mistake it can recover from, with exact positions. */
function parseJson(
  text: string,
  base: number,
  jsonc: boolean,
  add: Adder,
): void {
  let i = 0;
  const n = text.length;
  const at = (k: number) => base + k;
  const ws = (): void => {
    for (;;) {
      while (i < n && /\s/.test(text[i]!)) i++;
      if (text.startsWith('//', i)) {
        const e = text.indexOf('\n', i);
        if (!jsonc)
          add(at(i), at(e < 0 ? n : e), 'Comments are not allowed in JSON', 'JSON006', 'error');
        i = e < 0 ? n : e;
      } else if (text.startsWith('/*', i)) {
        const e = text.indexOf('*/', i + 2);
        if (!jsonc)
          add(at(i), at(e < 0 ? n : e + 2), 'Comments are not allowed in JSON', 'JSON006', 'error');
        if (e < 0) {
          add(at(i), at(n), 'Unterminated comment', 'JSON003');
          i = n;
        } else i = e + 2;
      } else return;
    }
  };
  const fail = (a: number, b: number, msg: string, code: string): never => {
    add(at(a), at(b), msg, code);
    throw new Stop();
  };
  const string = (): void => {
    const q = text[i]!;
    const start = i;
    if (q === "'") add(at(i), at(i + 1), 'Strings must use double quotes', 'JSON007');
    i++;
    while (i < n && text[i] !== q && text[i] !== '\n') {
      if (text[i] === '\\') {
        const m = /^\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4})/.exec(text.slice(i, i + 6));
        if (!m) add(at(i), at(Math.min(n, i + 2)), 'Invalid escape sequence', 'JSON004');
        i += m ? m[0].length : 2;
      } else i++;
    }
    if (text[i] !== q) {
      add(at(start), at(i), 'Unterminated string', 'JSON003');
      return;
    }
    i++;
  };
  const value = (depth: number): void => {
    ws();
    if (i >= n) fail(Math.max(0, n - 1), n, 'Unexpected end of input, a value is missing', 'JSON010');
    if (depth > 200) fail(i, i + 1, 'Nesting is too deep', 'JSON015');
    const ch = text[i]!;
    if (ch === '{') return container('}', depth);
    if (ch === '[') return container(']', depth);
    if (ch === '"' || ch === "'") return string();
    const num = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(text.slice(i));
    if (num && /[-+\d.]/.test(ch)) {
      if (!/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(num[0]))
        add(at(i), at(i + num[0].length), 'Invalid number', 'JSON005');
      i += num[0].length;
      return;
    }
    const w = /^[A-Za-z_$][\w$]*/.exec(text.slice(i));
    if (w) {
      if (!/^(?:true|false|null)$/.test(w[0]))
        add(at(i), at(i + w[0].length), `Unexpected token "${w[0]}"`, 'JSON001');
      i += w[0].length;
      return;
    }
    fail(i, i + 1, `Unexpected character "${ch}"`, 'JSON001');
  };
  const container = (close: string, depth: number): void => {
    const openAt = i;
    const isObj = close === '}';
    i++;
    const seen = new Set<string>();
    let commaAt = -1;
    for (;;) {
      ws();
      if (i >= n) {
        add(at(openAt), at(openAt + 1), isObj ? 'Unclosed object, "}" is missing' : 'Unclosed array, "]" is missing', 'JSON010');
        throw new Stop();
      }
      if (text[i] === close) {
        if (commaAt >= 0 && !jsonc)
          add(at(commaAt), at(commaAt + 1), 'Trailing comma is not allowed in JSON', 'JSON002');
        i++;
        return;
      }
      if (text[i] === ',' ) fail(i, i + 1, 'Unexpected comma', 'JSON001');
      if (isObj) {
        const ks = i;
        if (text[i] === '"' || text[i] === "'") {
          string();
          const key = text.slice(ks + 1, i - 1);
          if (seen.has(key)) add(at(ks), at(i), `Duplicate key "${key}"`, 'JSON014', 'warning');
          seen.add(key);
        } else {
          const w = /^[A-Za-z_$][\w$]*/.exec(text.slice(i));
          if (!w) fail(i, i + 1, 'Expected a property name in double quotes', 'JSON001');
          add(at(i), at(i + w![0].length), 'Property names must be in double quotes', 'JSON008');
          i += w![0].length;
        }
        ws();
        if (text[i] !== ':') fail(i, i + 1, 'Expected ":" after the property name', 'JSON001');
        i++;
      }
      value(depth + 1);
      ws();
      if (text[i] === ',') {
        commaAt = i;
        i++;
        continue;
      }
      commaAt = -1;
      if (text[i] === close) continue;
      if (i >= n) continue;
      // Anything else that starts a member or value means the comma is missing.
      if (/["'\w{[\-]/.test(text[i]!)) {
        add(at(i), at(i + 1), 'Missing comma between items', 'JSON009');
        continue;
      }
      fail(i, i + 1, `Unexpected character "${text[i]}", expected "," or "${close}"`, 'JSON001');
    }
  };
  try {
    ws();
    if (i >= n) return;
    value(0);
    ws();
    if (i < n) add(at(i), at(n), 'Unexpected content after the JSON value', 'JSON012');
  } catch (e) {
    if (!(e instanceof Stop)) throw e;
  }
}

/** Checks JSON, JSONC or JSON Lines text. Never throws. */
export function validateJson(
  text: string,
  options: { jsonc?: boolean; lines?: boolean; max?: number } = {},
): CodeDiagnostic[] {
  const { out, add } = collector(text, 'json', options.max ?? 200);
  try {
    if (options.lines) {
      let offset = 0;
      for (const line of text.split('\n')) {
        if (line.trim() !== '') parseJson(line, offset, options.jsonc === true, add);
        offset += line.length + 1;
      }
    } else parseJson(text, 0, options.jsonc === true, add);
  } catch {
    /* never throw */
  }
  return out;
}

export interface FormatJsonOptions {
  indent?: number | 'tab';
}
export type FormatJsonResult =
  | { ok: true; text: string }
  | { ok: false; error: CodeDiagnostic };

/**
 * Lossless pretty-print and minify (CODEV-A09-F03). Numbers and strings are copied as written, so
 * 19-digit identifiers and long decimals never change. `indent: 0` minifies.
 */
export function formatJson(
  text: string,
  options: FormatJsonOptions = {},
): FormatJsonResult {
  const errors = validateJson(text, { jsonc: true }).filter((d) => d.severity === 'error');
  if (errors.length) return { ok: false, error: errors[0]! };
  const unit = options.indent === 'tab' ? '\t' : ' '.repeat(Math.max(0, Math.min(8, options.indent ?? 2)));
  const compact = options.indent === 0;
  type T = { t: string; k: 'open' | 'close' | 'comma' | 'colon' | 'val' | 'lc' | 'bc' };
  const toks: T[] = [];
  const re = /\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|[{}[\],:]|[^\s{}[\],:"']+/g;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    const s = m[0];
    if (/^\s/.test(s)) continue;
    if (s.startsWith('//')) toks.push({ t: s, k: 'lc' });
    else if (s.startsWith('/*')) toks.push({ t: s, k: 'bc' });
    else if (s === '{' || s === '[') toks.push({ t: s, k: 'open' });
    else if (s === '}' || s === ']') toks.push({ t: s, k: 'close' });
    else if (s === ',') toks.push({ t: s, k: 'comma' });
    else if (s === ':') toks.push({ t: s, k: 'colon' });
    else toks.push({ t: s, k: 'val' });
  }
  let out = '';
  let depth = 0;
  const nl = () => (compact ? '' : '\n' + unit.repeat(depth));
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i]!;
    const next = toks[i + 1];
    if (t.k === 'open') {
      if (next && next.k === 'close') {
        out += t.t + next.t;
        i++;
        continue;
      }
      out += t.t;
      depth++;
      out += nl();
    } else if (t.k === 'close') {
      depth--;
      // A trailing comma is dropped from a minified result only.
      out += nl() + t.t;
    } else if (t.k === 'comma') {
      if (compact && next && next.k === 'close') continue;
      out += t.t;
      if (next && next.k === 'lc') out += compact ? '' : ' ';
      else out += nl();
    } else if (t.k === 'colon') out += compact ? ':' : ': ';
    else if (t.k === 'lc') {
      out += compact ? `/*${t.t.slice(2)}*/` : t.t;
      if (next && !compact) out += nl();
    } else if (t.k === 'bc') out += t.t + (compact ? '' : ' ');
    else out += t.t;
  }
  return { ok: true, text: out };
}

export type JsonPathSyntax = 'jsonpath' | 'js';

/** Path of the value (or key) at `offset`, for example `$.rows[0].total` or `rows[0].total`. */
export function jsonPathAt(
  text: string,
  offset: number,
  syntax: JsonPathSyntax = 'jsonpath',
): string | null {
  type Frame = { kind: 'o' | 'a'; key: string; index: number; expectKey: boolean };
  const stack: Frame[] = [];
  const path = (): string => {
    let s = syntax === 'jsonpath' ? '$' : '';
    for (const f of stack) {
      if (f.kind === 'a') s += `[${f.index}]`;
      else if (/^[A-Za-z_$][\w$]*$/.test(f.key))
        s += (s === '' ? '' : '.') + f.key;
      else s += `[${JSON.stringify(f.key)}]`;
    }
    return s === '' ? '$' : s;
  };
  const re = /\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|[{}[\],:]|[^\s{}[\],:"']+/g;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    const s = m[0];
    const a = m.index;
    const b = a + s.length;
    if (/^\s/.test(s) || s.startsWith('//') || s.startsWith('/*')) continue;
    const top = stack[stack.length - 1];
    if (s === '{' || s === '[') {
      if (offset >= a && offset < b) return path();
      stack.push({ kind: s === '{' ? 'o' : 'a', key: '', index: 0, expectKey: s === '{' });
      continue;
    }
    if (s === '}' || s === ']') {
      stack.pop();
      if (offset >= a && offset < b) return path();
      continue;
    }
    if (s === ',') {
      if (top) {
        if (top.kind === 'a') top.index++;
        else top.expectKey = true;
      }
      continue;
    }
    if (s === ':') {
      if (top) top.expectKey = false;
      continue;
    }
    if (top && top.kind === 'o' && top.expectKey) {
      top.key = /^["']/.test(s) ? s.slice(1, -1) : s;
      if (offset >= a && offset < b) return path();
      continue;
    }
    if (offset >= a && offset < b) return path();
  }
  return null;
}

// ------------------------------------------------------------------ code-only view

function codeOnly(text: string, language: string): string[] {
  const def = getLanguage(language);
  const lines = splitLines(text);
  if (!def) return lines;
  const lt = tokenizeLines(lines, def);
  return lines.map((line, i) => {
    let out = line;
    for (const t of lt.lines[i] ?? []) {
      if (t.category === 'comment' || (t.category === 'string' && t.end - t.start < 2))
        out =
          out.slice(0, t.start) + ' '.repeat(t.end - t.start) + out.slice(t.end);
      else if (t.category === 'string')
        out =
          out.slice(0, t.start) + 'x'.repeat(t.end - t.start) + out.slice(t.end);
    }
    return out;
  });
}

const closers: Record<string, string> = { ')': '(', ']': '[', '}': '{' };

function checkBrackets(
  code: readonly string[],
  add: Adder,
  lineStart: (n: number) => number,
  codePrefix: string,
): void {
  const stack: { ch: string; line: number; col: number }[] = [];
  for (let l = 0; l < code.length; l++) {
    const s = code[l]!;
    for (let c = 0; c < s.length; c++) {
      const ch = s[c]!;
      if ('([{'.includes(ch)) stack.push({ ch, line: l, col: c });
      else if (closers[ch]) {
        const top = stack.pop();
        if (!top)
          add(lineStart(l) + c, lineStart(l) + c + 1, `Unmatched "${ch}"`, codePrefix);
        else if (top.ch !== closers[ch])
          add(
            lineStart(l) + c,
            lineStart(l) + c + 1,
            `"${ch}" does not match the "${top.ch}" opened on line ${top.line + 1}`,
            codePrefix,
          );
      }
    }
  }
  for (const o of stack)
    add(
      lineStart(o.line) + o.col,
      lineStart(o.line) + o.col + 1,
      `"${o.ch}" is never closed`,
      codePrefix,
    );
}

function lineStarts(text: string): number[] {
  const out = [0];
  const re = /\r\n|\r|\n/g;
  for (let m = re.exec(text); m; m = re.exec(text)) out.push(m.index + m[0].length);
  return out;
}

/** Basic Python checks (PY001..PY006): missing colon, brackets, indentation, unterminated strings. */
export function validatePython(text: string, max = 200): CodeDiagnostic[] {
  const { out, add } = collector(text, 'python', max);
  const code = codeOnly(text, 'python');
  const starts = lineStarts(text);
  const ls = (n: number) => starts[n] ?? 0;
  const raw = splitLines(text);
  // Unterminated strings.
  const def = getLanguage('python')!;
  const lt = tokenizeLines(raw, def);
  lt.lines.forEach((toks, l) => {
    for (const t of toks)
      if (t.modifiers.includes('unterminated'))
        add(ls(l) + t.start, ls(l) + (raw[l]?.length ?? t.end), 'Unterminated string literal', 'PY005');
  });
  const finalState = lt.states[lt.states.length - 1] ?? '';
  if (/^["']/.test(finalState)) {
    const openLine = lt.states.findIndex((s, i) => i > 0 && s === finalState && lt.states[i - 1] !== finalState);
    const li = Math.max(0, (openLine < 0 ? raw.length : openLine) - 1);
    add(ls(li), ls(li) + (raw[li]?.length ?? 1), 'Triple-quoted string is never closed', 'PY006');
  }
  checkBrackets(code, add, ls, 'PY002');
  // Logical lines.
  const indents: number[] = [0];
  let depth = 0;
  let expectBlock: number | null = null;
  let cont = false;
  for (let l = 0; l < code.length; l++) {
    const s = code[l]!;
    const startDepth = depth;
    for (const ch of s) {
      if ('([{'.includes(ch)) depth++;
      else if (')]}'.includes(ch)) depth = Math.max(0, depth - 1);
    }
    if (startDepth > 0 || cont) {
      cont = /\\\s*$/.test(raw[l] ?? '');
      continue;
    }
    cont = /\\\s*$/.test(raw[l] ?? '');
    if (/^\s*$/.test(s) && !/^\s*$/.test(raw[l] ?? '')) continue; // comment or string only
    if (/^\s*$/.test(s)) continue;
    const ind = /^[ \t]*/.exec(s)![0];
    if (/ \t|\t /.test(ind) && /\t/.test(ind) && / /.test(ind))
      add(ls(l), ls(l) + ind.length, 'Tabs and spaces are mixed in the indentation', 'PY004', 'warning');
    const width = ind.replace(/\t/g, '    ').length;
    if (expectBlock !== null) {
      if (width <= expectBlock)
        add(ls(l), ls(l) + Math.max(1, s.trim().length + ind.length), 'Expected an indented block', 'PY003');
      else indents.push(width);
      expectBlock = null;
    } else if (width > indents[indents.length - 1]!) {
      add(ls(l), ls(l) + ind.length, 'Unexpected indent', 'PY003');
      indents.push(width);
    }
    while (indents.length > 1 && width < indents[indents.length - 1]!) indents.pop();
    if (width !== indents[indents.length - 1]! && width > 0 && !s.includes('"""'))
      add(ls(l), ls(l) + ind.length, 'Unindent does not match any outer indentation level', 'PY003');
    const stmt = s.trim();
    const header = /^(?:async\s+)?(?:if|elif|else|for|while|def|class|try|except|finally|with|match|case)\b/.exec(stmt);
    if (header) {
      const bare = /^(?:else|try|finally)\b/.test(stmt);
      const ends = /:\s*$/.test(stmt);
      const oneLine = /:\s*\S/.test(stmt.replace(/\[[^\]]*\]|\([^)]*\)|\{[^}]*\}/g, ''));
      if (!ends && !oneLine && !/^(?:match|case)\b/.test(stmt) || (!ends && bare)) {
        const col = ls(l) + s.replace(/\s+$/, '').length;
        add(col, col + 1, `Expected ":" at the end of the "${header[0].replace(/^async\s+/, '')}" statement`, 'PY001');
      } else if (ends) expectBlock = width;
      if (!ends && !oneLine && !/^(?:match|case)\b/.test(stmt)) expectBlock = width;
    }
  }
  if (expectBlock !== null && raw.some((r) => r.trim()))
    add(ls(raw.length - 1), ls(raw.length - 1) + Math.max(1, raw[raw.length - 1]!.length), 'Expected an indented block', 'PY003');
  return out;
}

/** Basic C# checks (CS001..CS003): brackets, unterminated strings and a probable missing semicolon. */
export function validateCSharp(text: string, max = 200): CodeDiagnostic[] {
  const { out, add } = collector(text, 'csharp', max);
  const code = codeOnly(text, 'csharp');
  const starts = lineStarts(text);
  const ls = (n: number) => starts[n] ?? 0;
  const raw = splitLines(text);
  const def = getLanguage('csharp')!;
  const lt = tokenizeLines(raw, def);
  lt.lines.forEach((toks, l) => {
    for (const t of toks)
      if (t.modifiers.includes('unterminated'))
        add(ls(l) + t.start, ls(l) + (raw[l]?.length ?? t.end), 'Unterminated string literal', 'CS003');
  });
  checkBrackets(code, add, ls, 'CS001');
  let parens = 0;
  const nextCode = (from: number): string => {
    for (let k = from; k < code.length; k++) if (code[k]!.trim()) return code[k]!.trim();
    return '';
  };
  for (let l = 0; l < code.length; l++) {
    const s = code[l]!.replace(/\s+$/, '');
    const t = s.trim();
    const startParens = parens;
    for (const ch of s) {
      if (ch === '(' || ch === '[') parens++;
      else if (ch === ')' || ch === ']') parens = Math.max(0, parens - 1);
    }
    if (!t || startParens > 0 || parens > 0 || /^#/.test(t) || /^\[/.test(t)) continue;
    if (!/[\w"')\]>+\-]$/.test(t) || /[;{},]$/.test(t)) continue;
    if (/^(?:if|else|for|foreach|while|do|try|finally|using|lock|switch|namespace|class|struct|interface|enum|record|case|default|catch|public|private|protected|internal|static|abstract|partial|sealed|override|async|get|set|init)\b/.test(t) && !/[=]/.test(t)) continue;
    if (/=>\s*$|=\s*$|[+\-*/%&|^<>?:.]$/.test(t) && !/\+\+$|--$/.test(t)) continue;
    const nx = nextCode(l + 1);
    if (/^[{.?:&|+\-*/=<>)]/.test(nx) || nx === '') {
      if (nx === '' || nx.startsWith('}')) {
        // Last statement of a block: a missing semicolon is still likely.
      } else continue;
    }
    if (!/(?:=|\breturn\b|\bthrow\b|\bawait\b|\bvar\b|\w\s*\(.*\)$|\+\+$|--$|\bbreak\b|\bcontinue\b)/.test(t)) continue;
    add(
      ls(l) + s.length,
      ls(l) + s.length + 1,
      'A semicolon is probably missing at the end of this statement',
      'CS002',
      'warning',
    );
  }
  return out;
}

/** Checks for a non-SQL language, or `null` when it has none. */
export function validateOther(
  text: string,
  language: string,
  max = 200,
): CodeDiagnostic[] | null {
  switch (language) {
    case 'json':
      return validateJson(text, { max });
    case 'jsonc':
      return validateJson(text, { jsonc: true, max });
    case 'jsonl':
      return validateJson(text, { lines: true, max });
    case 'python':
      return validatePython(text, max);
    case 'csharp':
      return validateCSharp(text, max);
    default:
      return null;
  }
}

// ------------------------------------------------------------------ embedded SQL

const SQL_START = /^\s*(?:select|insert|update|delete|with|create|alter|drop|merge|truncate|exec|declare)\b/i;
const SQL_PARAM = /%\([A-Za-z_]\w*\)s|%s|\$\d+/g;

export interface EmbeddedSqlOptions {
  dialect?: string;
}

/**
 * Finds SQL inside string literals of C# and Python source and returns overlays for the SQL colours.
 * The text never changes; strings that do not start like a statement stay plain strings.
 */
export function embeddedSqlOverlays(
  text: string,
  host: 'csharp' | 'python',
  options: EmbeddedSqlOptions = {},
): TokenOverlay[] {
  const out: TokenOverlay[] = [];
  const re =
    host === 'csharp'
      ? /\$?@\$?"((?:[^"]|"")*)"|\$?"""([\s\S]*?)"""|\$?"((?:[^"\\\n]|\\.)*)"/g
      : /[rRbBuUfF]{0,2}(?:"""([\s\S]*?)"""|'''([\s\S]*?)'''|"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)')/g;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    const bodyIdx = m.findIndex((g, k) => k > 0 && g !== undefined);
    if (bodyIdx < 0) continue;
    const body = m[bodyIdx]!;
    if (!SQL_START.test(body) || body.length > 20_000) continue;
    const bodyStart = m.index + m[0].indexOf(body, m[0].indexOf(host === 'csharp' ? '"' : m[0][/[rRbBuUfF]/.test(m[0][0]!) ? 1 : 0]!));
    // Doubled quotes in verbatim strings keep their length; the SQL lexer treats them as text.
    const inner = body.replace(/""/g, '" ');
    for (const t of tokenize(inner, {
      language: 'sql',
      dialect: options.dialect ?? (host === 'csharp' ? 'tsql' : 'sql'),
    })) {
      if (t.category === 'text') continue;
      out.push({
        start: bodyStart + t.start,
        end: bodyStart + t.end,
        category: t.category,
        modifiers: [...t.modifiers, 'meta'],
      });
    }
    if (host === 'python')
      for (const p of body.matchAll(SQL_PARAM))
        out.push({
          start: bodyStart + p.index,
          end: bodyStart + p.index + p[0].length,
          category: 'parameter',
          modifiers: ['meta'],
        });
  }
  return out;
}

// ------------------------------------------------------------------ folding

export interface FoldRange {
  /** 1-based first line; it stays visible. */
  start: number;
  /** 1-based last hidden line. */
  end: number;
}
export type FoldMode = 'statement' | 'block' | 'indent';

/** Computes foldable ranges (CODEV-A16-F09). Strings and comments are ignored when matching blocks. */
export function computeFolds(
  text: string,
  language: string,
  mode: FoldMode = 'block',
): FoldRange[] {
  const lines = splitLines(text);
  const out: FoldRange[] = [];
  if (mode === 'statement') {
    const starts = lineStarts(text);
    const lineOf = (o: number): number => {
      let lo = 0;
      let hi = starts.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (starts[mid]! <= o) lo = mid;
        else hi = mid - 1;
      }
      return lo + 1;
    };
    for (const s of splitStatements(text, { language }))
      {
        const a = lineOf(s.start);
        const b = lineOf(Math.max(s.start, s.end - 1));
        if (b > a) out.push({ start: a, end: b });
      }
    return out;
  }
  if (mode === 'indent') {
    const w = (s: string) => /^[ \t]*/.exec(s)![0].replace(/\t/g, '    ').length;
    for (let i = 0; i < lines.length; i++) {
      if (!lines[i]!.trim()) continue;
      const base = w(lines[i]!);
      let j = i + 1;
      let last = -1;
      while (j < lines.length && (!lines[j]!.trim() || w(lines[j]!) > base)) {
        if (lines[j]!.trim()) last = j;
        j++;
      }
      if (last > i) out.push({ start: i + 1, end: last + 1 });
    }
    return out;
  }
  const def = getLanguage(language);
  const lt = def ? tokenizeLines(lines, def) : { lines: lines.map(() => []), states: [] as string[] };
  const stack: { ch: string; line: number }[] = [];
  const sql = def?.family === 'sql';
  lines.forEach((line, l) => {
    for (const t of lt.lines[l] ?? []) {
      const s = line.slice(t.start, t.end);
      if (t.category === 'punctuation' && s.length === 1) {
        if ('{[('.includes(s)) stack.push({ ch: s, line: l });
        else if ('}])'.includes(s)) {
          let k = stack.length - 1;
          while (k >= 0 && stack[k]!.ch !== closers[s]) k--;
          if (k < 0) continue;
          const open = stack[k]!;
          stack.length = k;
          if (l > open.line) {
            const onlyClosers = /^[\s}\])\],;]*$/.test(line.slice(0, t.start)) && /^\s*$/.test(line.slice(0, t.start));
            out.push({ start: open.line + 1, end: onlyClosers ? l : l + 1 });
          }
        }
      } else if (sql && t.category.startsWith('keyword')) {
        const up = s.toUpperCase();
        const after = line.slice(t.end).trim().toUpperCase();
        if (up === 'BEGIN' || up === 'CASE') stack.push({ ch: up, line: l });
        else if (up === 'END' && !/^(?:IF|LOOP|WHILE|REPEAT|FOR)\b/.test(after)) {
          let k = stack.length - 1;
          while (k >= 0 && stack[k]!.ch !== 'BEGIN' && stack[k]!.ch !== 'CASE') k--;
          if (k >= 0) {
            const open = stack[k]!;
            stack.length = k;
            if (l > open.line) out.push({ start: open.line + 1, end: l + 1 });
          }
        }
      }
    }
  });
  return out
    .filter((r) => r.end > r.start)
    .sort((a, b) => a.start - b.start || b.end - a.end)
    .filter((r, i, all) => i === 0 || r.start !== all[i - 1]!.start);
}

// ------------------------------------------------------------------ conformance kit and packs

export interface ConformanceCase {
  /** Source text. */
  code: string;
  /** Tokens that must be present: `[text, category]`. */
  expect?: ReadonlyArray<readonly [string, string]>;
}
export interface ConformanceCheck {
  name: string;
  ok: boolean;
  reason?: string;
}
export interface ConformanceReport {
  id: string;
  passed: number;
  failed: number;
  checks: ConformanceCheck[];
}

/** Runs the checks every language definition has to pass (CODEV-A25-F09). Never throws. */
export function runLanguageConformance(
  def: LanguageDefinition,
  corpus: readonly ConformanceCase[] = [],
): ConformanceReport {
  const checks: ConformanceCheck[] = [];
  const check = (name: string, fn: () => string | undefined): void => {
    try {
      const reason = fn();
      checks.push(reason ? { name, ok: false, reason } : { name, ok: true });
    } catch (e) {
      checks.push({ name, ok: false, reason: `threw ${(e as Error).message}` });
    }
  };
  check('metadata', () =>
    !def.id || !def.label || !Array.isArray(def.aliases) || typeof def.tokenizeLine !== 'function'
      ? 'id, label, aliases and tokenizeLine are required'
      : undefined,
  );
  const sample = corpus.map((c) => c.code).join('\n') || 'a b 1 "x" // c\n/* d\n e */ f';
  const lines = splitLines(sample);
  check('terminates and returns ranges inside the line', () => {
    let state = '';
    for (const line of lines) {
      const r = def.tokenizeLine(line, state);
      state = r.state;
      let end = 0;
      for (const t of r.tokens) {
        if (!(t.start >= end && t.end > t.start && t.end <= line.length))
          return `token ${t.start}-${t.end} is out of order or outside "${line}"`;
        if (!isTokenCategory(t.category))
          return `unknown category "${String(t.category)}"`;
        end = t.end;
      }
    }
    return undefined;
  });
  check('empty line keeps working', () => {
    const r = def.tokenizeLine('', '');
    return Array.isArray(r.tokens) && typeof r.state === 'string' ? undefined : 'empty line must return tokens and a string state';
  });
  check('is deterministic', () => {
    const a = JSON.stringify(lines.map((l) => def.tokenizeLine(l, '')));
    const b = JSON.stringify(lines.map((l) => def.tokenizeLine(l, '')));
    return a === b ? undefined : 'same input produced different tokens';
  });
  check('resumes from the state it returned', () => {
    let state = '';
    const full: string[] = [];
    for (const l of lines) {
      const r = def.tokenizeLine(l, state);
      full.push(JSON.stringify(r.tokens));
      state = r.state;
    }
    let s2 = '';
    for (let k = 0; k < lines.length; k++) {
      const r = def.tokenizeLine(lines[k]!, s2);
      if (JSON.stringify(r.tokens) !== full[k]) return `line ${k + 1} differs on the second pass`;
      s2 = r.state;
    }
    return undefined;
  });
  check('handles very long lines', () => {
    const long = 'a'.repeat(50_000) + ' "' + 'b'.repeat(50_000);
    const t0 = Date.now();
    def.tokenizeLine(long, '');
    return Date.now() - t0 > 2000 ? 'a 100,000 character line took more than 2 seconds' : undefined;
  });
  corpus.forEach((c, k) => {
    if (!c.expect?.length) return;
    check(`corpus ${k + 1}`, () => {
      const lns = splitLines(c.code);
      let state = '';
      const seen: string[] = [];
      lns.forEach((l) => {
        const r = def.tokenizeLine(l, state);
        state = r.state;
        for (const t of r.tokens) seen.push(`${l.slice(t.start, t.end)}\u0000${t.category}`);
      });
      for (const [text, cat] of c.expect!)
        if (!seen.includes(`${text}\u0000${cat}`)) return `expected "${text}" as ${cat}`;
      return undefined;
    });
  });
  const failed = checks.filter((c) => !c.ok).length;
  return { id: def.id, passed: checks.length - failed, failed, checks };
}

export interface LanguagePack {
  definition: LanguageDefinition;
  /** Package name and version of the pack, shown to users that inspect the registry. */
  pack?: { name: string; version: string; license?: string };
}

export interface PackResult {
  ok: boolean;
  errors: string[];
}

const builtinIds = new Set([
  'text', 'sql', 'tsql', 'plpgsql', 'mysql', 'mysql-ansi', 'sqlite', 'plsql',
  'csharp', 'python', 'json', 'jsonc', 'jsonl', 'javascript', 'typescript',
  'bash', 'yaml', 'xml', 'java', 'go', 'rust',
]);

/**
 * Registers a third-party language pack after checking it (CODEV-A25-F10): well formed ids, no
 * replacement of a built-in language and a definition that passes the conformance kit. A pack only
 * contributes a tokenizer; the viewer renders its tokens as text and never runs pack code on the page.
 */
export function registerLanguagePack(pack: LanguagePack): PackResult {
  const errors: string[] = [];
  const def = pack?.definition;
  if (!def || typeof def !== 'object') return { ok: false, errors: ['definition is missing'] };
  const id = String(def.id ?? '').toLowerCase();
  if (!/^[a-z][a-z0-9+#.-]{0,31}$/.test(id)) errors.push(`id "${def.id}" is not a valid language id`);
  if (builtinIds.has(id)) errors.push(`"${id}" is a built-in language and cannot be replaced`);
  for (const a of def.aliases ?? [])
    if (builtinIds.has(String(a).toLowerCase()))
      errors.push(`alias "${a}" belongs to a built-in language`);
  if (pack.pack && !/^\d+\.\d+\.\d+/.test(pack.pack.version))
    errors.push('pack.version must be a semantic version');
  if (!errors.length) {
    const report = runLanguageConformance(def);
    for (const c of report.checks) if (!c.ok) errors.push(`${c.name}: ${c.reason ?? 'failed'}`);
  }
  if (errors.length) return { ok: false, errors };
  registerLanguage({ ...def, id, family: def.family === 'sql' ? 'other' : def.family });
  return { ok: true, errors: [] };
}

void tokenCategories;
