// Removes comments and needless whitespace from the chunks of one css`` template.
// It works on the raw source text and keeps strings, url(), custom property
// values and escapes as written. When unsure, one space stays.

/** Marks an interpolation between two chunks; raw source never holds a NUL. */
const HOLE = '\u0000';
const PUNCT = new Set(['{', '}', ';', ',', '(', ')', ':']);
const SEPARATORS = new Set(['{', '}', ';', ',']);
const STOP = /[\s{};,():"'\u0000]/;

/** Returns the end of the quoted string that starts at `start`. */
function findStringEnd(css, start) {
  for (let at = start + 1; at < css.length; at++) {
    if (css[at] === '\\') at++;
    else if (css[at] === css[start]) return at + 1;
    else if (css[at] === '\n') break;
  }
  throw new Error(`unterminated string: ${css.slice(start, start + 40)}`);
}

/** Returns the end of the word (ident, number, escape) that starts at `start`. */
function findWordEnd(css, start) {
  let at = start;
  while (at < css.length) {
    if (css[at] === '\\') at += 2;
    else if (STOP.test(css[at]) || css.startsWith('/*', at)) break;
    else at++;
  }
  return at;
}

/** Returns the end of an unquoted url( body starting at its paren, or 0. */
function findUrlEnd(css, paren) {
  if (css[paren] !== '(' || /^\(\s*["'\u0000]/.test(css.slice(paren))) return 0;
  const close = css.indexOf(')', paren);
  if (close < 0) throw new Error('unterminated url(');
  return close + 1;
}

/** Reads the token that starts at `at`. */
function readToken(css, at) {
  const char = css[at];
  const take = (type, end) => ({ type, text: css.slice(at, end) });
  if (/\s/.test(char)) {
    let end = at + 1;
    while (end < css.length && /\s/.test(css[end])) end++;
    return take('space', end);
  }
  if (css.startsWith('/*', at)) {
    const close = css.indexOf('*/', at + 2);
    if (close < 0) throw new Error('unterminated comment');
    const comment = take('comment', close + 2);
    // A comment holding an interpolation stays, so the expression count holds.
    return comment.text.includes(HOLE) ? { ...comment, type: 'word' } : comment;
  }
  if (char === '"' || char === "'")
    return take('string', findStringEnd(css, at));
  if (char === HOLE) return take('hole', at + 1);
  if (PUNCT.has(char)) return take(char, at + 1);
  const end = findWordEnd(css, at);
  const url = /^url$/i.test(css.slice(at, end)) ? findUrlEnd(css, end) : 0;
  return url ? take('word', url) : take('word', end);
}

/** Splits css into tokens. */
function readTokens(css) {
  const tokens = [];
  for (let at = 0; at < css.length;) {
    const token = readToken(css, at);
    tokens.push(token);
    at += token.text.length;
  }
  return tokens;
}

const isBlank = (token) => token.type === 'space' || token.type === 'comment';

/** Returns the index of the first token from `at` that is not blank. */
function findSignificant(tokens, at) {
  while (at < tokens.length && isBlank(tokens[at])) at++;
  return at;
}

/** True when the word at `at` names a custom property being declared. */
function isCustomDeclaration(tokens, at, previous) {
  if (!tokens[at].text.startsWith('--')) return false;
  if (previous && !['{', '}', ';', 'hole'].includes(previous.type))
    return false;
  return tokens[findSignificant(tokens, at + 1)]?.type === ':';
}

/** Returns the index of the `;` or `}` that ends the value starting at `at`. */
function findValueEnd(tokens, at) {
  let depth = 0;
  for (; at < tokens.length; at++) {
    const { type } = tokens[at];
    if (type === '(' || type === '{') depth++;
    else if (depth && (type === ')' || type === '}')) depth--;
    else if (!depth && (type === ';' || type === '}')) break;
  }
  return at;
}

/** Writes a custom property value: ends trimmed, the inside as written. */
function formatCustomValue(tokens) {
  const value = tokens.map((token) => token.text).join('');
  // An empty value keeps one space: `--a: ;` is what every engine accepts.
  return value.trim() || (value ? ' ' : '');
}

/** True when a gap between two significant tokens can go away entirely. */
function isRemovableGap(previous, next, complete) {
  if (previous && /\\[\\0-9a-fA-F]*$/.test(previous.text)) return false;
  if (!previous) return complete || !next || SEPARATORS.has(next.type);
  if (!next) return SEPARATORS.has(previous.type);
  if (SEPARATORS.has(previous.type) || SEPARATORS.has(next.type)) return true;
  if (previous.type === '(' || next.type === ')') return true;
  return previous.type === ':' && !previous.custom;
}

/** Returns what replaces the blank run between two significant tokens. */
function formatGap(gap, previous, next, complete) {
  if (!gap.length) return '';
  if (isRemovableGap(previous, next, complete)) return '';
  if (gap.some((token) => token.type === 'space')) return ' ';
  return '/**/';
}

/** Rebuilds the css from its tokens. */
function formatTokens(tokens) {
  const last = tokens.findLast((token) => !isBlank(token));
  const complete = last?.type === '}' || last?.type === ';';
  let out = '';
  let previous;
  let word;
  for (let at = 0; at < tokens.length;) {
    const start = at;
    at = findSignificant(tokens, at);
    const next = tokens[at];
    out += formatGap(tokens.slice(start, at), previous, next, complete);
    if (!next) break;
    const custom =
      next.type === 'word' && isCustomDeclaration(tokens, at, previous);
    out += next.text;
    if (next.type === ':') next.custom = word?.startsWith('--');
    if (next.type === 'word') word = next.text;
    previous = next;
    at++;
    if (!custom) continue;
    const colon = findSignificant(tokens, at);
    const end = findValueEnd(tokens, colon + 1);
    out += `:${formatCustomValue(tokens.slice(colon + 1, end))}`;
    previous = { type: 'word', text: tokens[end - 1].text };
    at = end;
  }
  return out;
}

/**
 * Minifies the raw chunks of one template; `chunks.length - 1` expressions sit
 * between them. Returns as many chunks.
 */
export function minifyCssChunks(chunks) {
  const result = formatTokens(readTokens(chunks.join(HOLE))).split(HOLE);
  if (result.length !== chunks.length)
    throw new Error('an interpolation was lost while minifying');
  return result;
}
