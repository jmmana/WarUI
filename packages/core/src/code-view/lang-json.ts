/** JSON tokenizer (+ JSONC, JSON Lines), apart from the other data languages so the built-in JSON stays out of the lazy chunk. */
import type { CodeToken, TokenCategory } from './tokens.js';
import type { LineResult } from './sql-lexer.js';

export type Push = (a: number, b: number, cat: TokenCategory, ...mods: string[]) => void;
export function collector(): { out: CodeToken[]; push: Push } {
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

