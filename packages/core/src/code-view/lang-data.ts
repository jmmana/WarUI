/** Dependency-free tokenizers for JSON (+ JSONC, JSON Lines), YAML, XML/HTML and shell (CODEV-A09, CODEV-A25). */
import type { CodeToken, TokenCategory } from './tokens.js';
import type { LineResult } from './sql-lexer.js';

type Push = (a: number, b: number, cat: TokenCategory, ...mods: string[]) => void;
function collector(): { out: CodeToken[]; push: Push } {
  const out: CodeToken[] = [];
  return {
    out,
    push: (a, b, cat, ...mods) => {
      if (b > a) out.push({ start: a, end: b, category: cat, modifiers: mods });
    },
  };
}

const JSON_NUMBER = /-?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?|[+]\d[\w.]*/y;
const JSON_NUMBER_OK = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/;

/** JSON tokenizer. `comments` allows `//` and block comments, `lines` resets the state every line. */
export function jsonLine(
  line: string,
  state: string,
  comments: boolean,
  lines = false,
): LineResult {
  const { out, push } = collector();
  const n = line.length;
  let i = 0;
  if (state === 'b' && !lines) {
    const end = line.indexOf('*/');
    if (end < 0) {
      push(0, n, 'comment');
      return { tokens: out, state: 'b' };
    }
    push(0, end + 2, 'comment');
    i = end + 2;
  }
  const keyFollows = (k: number): boolean => /^\s*:/.test(line.slice(k));
  let st = '';
  while (i < n) {
    const ch = line[i]!;
    if (ch === ' ' || ch === '\t') {
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < n && line[j] !== ch) j += line[j] === '\\' ? 2 : 1;
      const closed = j < n;
      const end = closed ? j + 1 : n;
      const key = keyFollows(end);
      const bad = ch === "'" ? ['invalid', 'single-quote'] : [];
      const open = closed ? [] : ['unterminated', 'invalid'];
      if (key) {
        push(i, end, 'identifier', 'property', ...bad, ...open);
      } else {
        push(i, i + 1, 'string', ...bad, ...open);
        let a = i + 1;
        const bodyEnd = closed ? j : n;
        for (let k = i + 1; k < bodyEnd; k++) {
          if (line[k] !== '\\') continue;
          push(a, k, 'string', ...bad, ...open);
          const m = /^\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4})/.exec(line.slice(k, bodyEnd));
          const badU = /^\\u[0-9a-fA-F]{0,3}/.exec(line.slice(k, bodyEnd));
          const len = m ? m[0].length : badU ? badU[0].length : Math.min(2, bodyEnd - k);
          push(k, k + len, 'string', ...bad, 'escape', ...(m ? [] : ['invalid']));
          a = k + len;
          k += len - 1;
        }
        push(a, bodyEnd, 'string', ...bad, ...open);
        if (closed) push(j, j + 1, 'string', ...bad);
      }
      i = end;
      continue;
    }
    if (ch === '/' && line[i + 1] === '/') {
      push(i, n, 'comment');
      break;
    }
    if (ch === '/' && line[i + 1] === '*') {
      const end = line.indexOf('*/', i + 2);
      if (end < 0) {
        push(i, n, 'comment');
        st = lines ? '' : 'b';
        break;
      }
      push(i, end + 2, 'comment');
      i = end + 2;
      continue;
    }
    if ('{}[],:'.includes(ch)) {
      push(i, i + 1, 'punctuation');
      i++;
      continue;
    }
    if (/[-+\d.]/.test(ch)) {
      JSON_NUMBER.lastIndex = i;
      const m = JSON_NUMBER.exec(line);
      if (m && m.index === i) {
        push(i, i + m[0].length, 'number', ...(JSON_NUMBER_OK.test(m[0]) ? [] : ['invalid']));
        i += m[0].length;
        continue;
      }
    }
    const wm = /^[A-Za-z_$][\w$]*/.exec(line.slice(i));
    if (wm) {
      const t = wm[0];
      const end = i + t.length;
      if (/^(?:true|false|null)$/.test(t)) push(i, end, 'constant');
      else if (keyFollows(end)) push(i, end, 'identifier', 'property', 'invalid', 'unquoted');
      else push(i, end, 'error', 'invalid');
      i = end;
      continue;
    }
    push(i, i + 1, 'error', 'invalid');
    i++;
  }
  void comments;
  return { tokens: out, state: st };
}

// ---------------------------------------------------------------- YAML

const YAML_KEY =
  /^((?:\s*-\s+)*\s*)("(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^\s#:{}[\],&*!|>'"%@`-][^:#]*?|-[^\s:][^:#]*?)(\s*:)(?=\s|$)/;

function yamlValue(line: string, a: number, to: number, push: Push, flow: boolean): string {
  let i = a;
  let state = '';
  while (i < to) {
    const ch = line[i]!;
    if (ch === ' ' || ch === '\t') {
      i++;
      continue;
    }
    if (ch === '#' && (i === 0 || /\s/.test(line[i - 1]!))) {
      push(i, to, 'comment');
      return state;
    }
    if (ch === '&' || ch === '*') {
      const m = /^[&*][^\s,[\]{}]+/.exec(line.slice(i, to));
      if (m) {
        push(i, i + m[0].length, 'variable', ch === '&' ? 'anchor' : 'alias');
        i += m[0].length;
        continue;
      }
    }
    if (ch === '!') {
      const m = /^![^\s,[\]{}]*/.exec(line.slice(i, to))!;
      push(i, i + m[0].length, 'type', 'tag');
      i += m[0].length;
      continue;
    }
    if ((ch === '|' || ch === '>') && /^[|>][+\-\d]*\s*(?:#.*)?$/.test(line.slice(i, to))) {
      const m = /^[|>][+\-\d]*/.exec(line.slice(i, to))!;
      push(i, i + m[0].length, 'operator', 'block');
      state = 'b';
      i += m[0].length;
      continue;
    }
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < to) {
        if (ch === '"' && line[j] === '\\') j += 2;
        else if (line[j] === ch) {
          if (ch === "'" && line[j + 1] === "'") j += 2;
          else break;
        } else j++;
      }
      const closed = j < to;
      push(i, Math.min(to, j + 1), 'string', ...(closed ? [] : ['unterminated']));
      i = Math.min(to, j + 1);
      continue;
    }
    if ('[]{},'.includes(ch) && (flow || ch === '[' || ch === '{')) {
      push(i, i + 1, 'punctuation');
      i++;
      flow = true;
      continue;
    }
    // Plain scalar up to a flow indicator or a trailing comment.
    const stop = flow ? /\s#|[,\]}]|:\s/ : /\s#/;
    const rest = line.slice(i, to);
    const sm = stop.exec(rest);
    const end = i + (sm ? sm.index : rest.length);
    const text = line.slice(i, end).trimEnd();
    const e2 = i + text.length;
    if (flow && /^[^\s,\]}]+\s*:\s/.test(rest) && !sm) {
      i = e2;
      continue;
    }
    if (/^(?:true|false|null|~|True|False|Null|NULL)$/.test(text)) push(i, e2, 'constant');
    else if (/^[-+]?(?:\d[\d_]*(?:\.\d*)?(?:[eE][-+]?\d+)?|\.\d+|0x[0-9a-fA-F]+|0o[0-7]+|\.inf|\.nan)$/.test(text))
      push(i, e2, 'number');
    else if (flow && sm && sm[0].trim() === ':') {
      push(i, e2, 'identifier', 'property');
      push(i + (sm.index), i + sm.index + 1, 'punctuation');
      i = i + sm.index + 1;
      continue;
    } else push(i, e2, 'string', 'plain');
    i = Math.max(e2, i + 1);
  }
  return state;
}

export function yamlLine(line: string, state: string): LineResult {
  const { out, push } = collector();
  const n = line.length;
  if (state.startsWith('b')) {
    const base = Number(state.slice(1)) || 0;
    const indent = /^\s*/.exec(line)![0].length;
    if (/^\s*$/.test(line) || indent > base) {
      push(0, n, 'string', 'block');
      return { tokens: out, state };
    }
  }
  if (/^(?:---|\.\.\.)(?:\s|$)/.test(line)) {
    push(0, 3, 'punctuation', 'document');
    const rest = yamlValue(line, 3, n, push, false);
    void rest;
    return { tokens: out, state: '' };
  }
  if (/^\s*#/.test(line)) {
    push(/^\s*/.exec(line)![0].length, n, 'comment');
    return { tokens: out, state: '' };
  }
  let i = 0;
  let baseIndent = /^\s*/.exec(line)![0].length;
  // List markers.
  for (;;) {
    const m = /^(\s*)-(?=\s|$)/.exec(line.slice(i));
    if (!m) break;
    const at = i + m[1]!.length;
    push(at, at + 1, 'punctuation', 'list');
    i = at + 1;
    baseIndent = i + 1;
    while (line[i] === ' ') i++;
    baseIndent = i;
  }
  const km = YAML_KEY.exec(line.slice(i));
  let st = '';
  if (km && !/^[[{]/.test(km[2]!.trim())) {
    const keyStart = i + km[1]!.length;
    const keyEnd = keyStart + km[2]!.length;
    push(keyStart, keyEnd, 'identifier', 'property');
    const colon = keyEnd + km[3]!.indexOf(':');
    push(colon, colon + 1, 'punctuation');
    st = yamlValue(line, colon + 1, n, push, false);
    if (st === 'b') st = 'b' + (km[1]!.length + i === baseIndent ? Math.max(0, keyStart - 0) : keyStart);
    if (st === 'b') st = 'b' + (keyStart - (i - i));
    return { tokens: out, state: st };
  }
  st = yamlValue(line, i, n, push, false);
  if (st === 'b') st = 'b' + (baseIndent > 0 ? Math.max(0, baseIndent - 2) : 0);
  return { tokens: out, state: st };
}

// ---------------------------------------------------------------- XML / HTML

const RAW_TAGS = /^(?:script|style)$/i;

export function xmlLine(line: string, state: string): LineResult {
  const { out, push } = collector();
  const n = line.length;
  let i = 0;
  let st = state;
  const entities = (a: number, b: number, cat: 'text' | 'string') => {
    const re = /&(?:#\d+|#x[0-9a-fA-F]+|[A-Za-z][\w]*);/g;
    const seg = line.slice(a, b);
    for (let m = re.exec(seg); m; m = re.exec(seg))
      push(a + m.index, a + m.index + m[0].length, 'constant', 'entity');
    void cat;
  };
  const tagBody = (): void => {
    while (i < n) {
      const ch = line[i]!;
      if (ch === ' ' || ch === '\t') {
        i++;
        continue;
      }
      if (ch === '>' || line.startsWith('/>', i) || line.startsWith('?>', i)) {
        const len = ch === '>' ? 1 : 2;
        push(i, i + len, 'punctuation', 'tag');
        i += len;
        st = st.startsWith('t:') && RAW_TAGS.test(st.slice(2)) ? 'r:' + st.slice(2) : '';
        if (line[i - 2] === '/') st = '';
        return;
      }
      if (ch === '"' || ch === "'") {
        const j = line.indexOf(ch, i + 1);
        const end = j < 0 ? n : j + 1;
        push(i, end, 'string');
        entities(i, end, 'string');
        i = end;
        continue;
      }
      if (ch === '=') {
        push(i, i + 1, 'operator');
        i++;
        continue;
      }
      const m = /^[^\s=>/"']+/.exec(line.slice(i));
      if (m) {
        const after = line.slice(i + m[0].length).trimStart();
        const afterEq = out[out.length - 1]?.category === 'operator' && line[out[out.length - 1]!.start] === '=' && out[out.length - 1]!.end === i;
        if (afterEq) push(i, i + m[0].length, 'string');
        else push(i, i + m[0].length, 'identifier', 'attribute');
        void after;
        i += m[0].length;
        continue;
      }
      i++;
    }
  };
  if (st === 'c') {
    const end = line.indexOf('-->');
    if (end < 0) {
      push(0, n, 'comment');
      return { tokens: out, state: 'c' };
    }
    push(0, end + 3, 'comment');
    i = end + 3;
    st = '';
  } else if (st === 'cd') {
    const end = line.indexOf(']]>');
    if (end < 0) {
      push(0, n, 'string', 'cdata');
      return { tokens: out, state: 'cd' };
    }
    push(0, end + 3, 'string', 'cdata');
    i = end + 3;
    st = '';
  } else if (st.startsWith('r:')) {
    const re = new RegExp(`</${st.slice(2)}\\s*>`, 'i');
    const m = re.exec(line);
    if (!m) return { tokens: out, state: st };
    i = m.index;
    st = '';
  } else if (st.startsWith('t:')) tagBody();
  while (i < n) {
    const lt = line.indexOf('<', i);
    if (lt < 0) {
      entities(i, n, 'text');
      break;
    }
    entities(i, lt, 'text');
    i = lt;
    if (line.startsWith('<!--', i)) {
      const end = line.indexOf('-->', i + 4);
      push(i, end < 0 ? n : end + 3, 'comment');
      if (end < 0) st = 'c';
      i = end < 0 ? n : end + 3;
      continue;
    }
    if (line.startsWith('<![CDATA[', i)) {
      const end = line.indexOf(']]>', i);
      push(i, end < 0 ? n : end + 3, 'string', 'cdata');
      if (end < 0) st = 'cd';
      i = end < 0 ? n : end + 3;
      continue;
    }
    if (line.startsWith('<?', i) || line.startsWith('<!', i)) {
      const end = line.indexOf('>', i);
      push(i, end < 0 ? n : end + 1, 'keyword', 'preprocessor');
      i = end < 0 ? n : end + 1;
      continue;
    }
    const m = /^<(\/?)([A-Za-z_][\w:.-]*)/.exec(line.slice(i));
    if (!m) {
      push(i, i + 1, 'error', 'invalid');
      i++;
      continue;
    }
    push(i, i + 1 + m[1]!.length, 'punctuation', 'tag');
    push(i + 1 + m[1]!.length, i + m[0].length, 'keyword', 'tag');
    i += m[0].length;
    st = m[1] ? 't:/' : 't:' + m[2]!;
    tagBody();
    if (st.startsWith('t:')) break;
  }
  return { tokens: out, state: st };
}

// ---------------------------------------------------------------- Bash

const shKeywords = new Set(
  'if then elif else fi for while until do done case esac in function select time coproc'.split(' '),
);
const shControl = new Set(
  'if then elif else fi for while until do done case esac in select'.split(' '),
);
const shBuiltins = new Set(
  'echo cd pwd export unset set shift read printf test source alias exit return eval exec trap wait kill true false local declare readonly let type command hash ulimit umask bg fg jobs'.split(' '),
);

export function bashLine(line: string, state: string): LineResult {
  const { out, push } = collector();
  const n = line.length;
  let i = 0;
  let cmd = true;
  let st = '';
  if (state.startsWith('h:')) {
    const [, delim = '', dash = ''] = state.split(':');
    const probe = dash === '-' ? line.replace(/^\t+/, '') : line;
    if (probe === delim) {
      push(0, n, 'string', 'heredoc-delimiter');
      return { tokens: out, state: '' };
    }
    push(0, n, 'string', 'heredoc');
    return { tokens: out, state };
  }
  if (state === 'q1' || state === 'q2') {
    const q = state === 'q1' ? "'" : '"';
    const end = line.indexOf(q);
    const stop = end < 0 ? n : end;
    if (q === '"') dq(0, stop);
    else push(0, stop, 'string');
    if (end < 0) return { tokens: out, state };
    push(end, end + 1, 'string');
    i = end + 1;
    cmd = false;
  }
  function dq(a: number, b: number): void {
    let from = a;
    for (let k = a; k < b; k++) {
      if (line[k] === '\\') {
        k++;
        continue;
      }
      if (line[k] === '$') {
        const m = /^\$(?:\{[^}]*\}|[A-Za-z_]\w*|[0-9@*#?$!-])/.exec(line.slice(k, b));
        if (m) {
          push(from, k, 'string');
          push(k, k + m[0].length, 'variable', 'interpolation');
          from = k + m[0].length;
          k = from - 1;
        }
      }
    }
    push(from, b, 'string');
  }
  while (i < n) {
    const ch = line[i]!;
    if (ch === ' ' || ch === '\t') {
      i++;
      continue;
    }
    if (ch === '#' && (i === 0 || /[\s;|&(]/.test(line[i - 1]!))) {
      push(i, n, 'comment');
      break;
    }
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < n && line[j] !== ch) j += ch === '"' && line[j] === '\\' ? 2 : 1;
      const closed = j < n;
      push(i, i + 1, 'string');
      if (ch === '"') dq(i + 1, closed ? j : n);
      else push(i + 1, closed ? j : n, 'string');
      if (closed) push(j, j + 1, 'string');
      else st = ch === '"' ? 'q2' : 'q1';
      i = closed ? j + 1 : n;
      cmd = false;
      continue;
    }
    if (ch === '$') {
      const m = /^\$(?:\{[^}]*\}|[A-Za-z_]\w*|[0-9@*#?$!-])/.exec(line.slice(i));
      if (m) {
        push(i, i + m[0].length, 'variable');
        i += m[0].length;
        cmd = false;
        continue;
      }
      if (line[i + 1] === '(') {
        push(i, i + 2, 'punctuation', 'subshell');
        i += 2;
        cmd = true;
        continue;
      }
    }
    const hd = /^<<(-?)\s*(["']?)([A-Za-z_]\w*)\2/.exec(line.slice(i));
    if (hd) {
      push(i, i + 2 + hd[1]!.length, 'operator');
      const ds = i + hd[0].length - hd[3]!.length - hd[2]!.length;
      push(ds - hd[2]!.length, i + hd[0].length, 'string', 'heredoc-delimiter');
      st = `h:${hd[3]}:${hd[1]}`;
      i += hd[0].length;
      continue;
    }
    const op = /^(?:&&|\|\||;;|>>|<<<|<<|[0-9]?>&[0-9]|[0-9]?[<>]|[|&;!])/.exec(line.slice(i));
    if (op) {
      push(i, i + op[0].length, 'operator');
      cmd = /^(?:&&|\|\||;;|[|&;])$/.test(op[0]) || cmd && op[0] === '!';
      i += op[0].length;
      continue;
    }
    if ('()[]{}'.includes(ch)) {
      const dbl = line.startsWith('[[', i) || line.startsWith(']]', i) || line.startsWith('((', i) || line.startsWith('))', i);
      push(i, i + (dbl ? 2 : 1), 'punctuation');
      i += dbl ? 2 : 1;
      cmd = ch === '(' || ch === '{';
      continue;
    }
    if (ch === '`') {
      push(i, i + 1, 'punctuation', 'subshell');
      i++;
      cmd = true;
      continue;
    }
    const wm = /^[^\s"'$|&;<>()[\]{}`#]+/.exec(line.slice(i)) ?? /^[#]/.exec(line.slice(i));
    if (!wm) {
      i++;
      continue;
    }
    const word = wm[0];
    const end = i + word.length;
    const asg = /^([A-Za-z_]\w*)(\+?=)/.exec(word);
    if (asg && cmd) {
      push(i, i + asg[1]!.length, 'variable', 'declaration');
      push(i + asg[1]!.length, i + asg[0].length, 'operator');
      i += asg[0].length;
      continue;
    }
    if (cmd && /^[A-Za-z_][\w-]*$/.test(word) && /^\s*\(\)/.test(line.slice(end))) {
      push(i, end, 'function', 'user', 'declaration');
    } else if (cmd && word === 'function') push(i, end, 'keyword');
    else if (cmd && shControl.has(word)) push(i, end, 'keyword-control');
    else if (cmd && shKeywords.has(word)) push(i, end, 'keyword');
    else if (!cmd && shControl.has(word) && /^(?:then|do|in|done|fi|esac|else)$/.test(word)) push(i, end, 'keyword-control');
    else if (cmd && shBuiltins.has(word)) push(i, end, 'function', 'builtin');
    else if (cmd && /^[\w./~-][^\s]*$/.test(word)) push(i, end, 'function', 'user', 'command');
    else if (/^--?[A-Za-z][\w-]*(?:=.*)?$/.test(word)) push(i, end, 'parameter', 'option');
    else if (/^\d+$/.test(word)) push(i, end, 'number');
    const wasFunc = /^(?:function)$/.test(word);
    cmd = wasFunc || (cmd && shKeywords.has(word) && /^(?:if|then|elif|else|do|while|until|time)$/.test(word));
    i = end;
  }
  return { tokens: out, state: st };
}
