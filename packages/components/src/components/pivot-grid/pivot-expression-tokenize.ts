import { PivotExprError } from './pivot-expression-types.js';

export interface Token {
  kind: 'num' | 'str' | 'ref' | 'id' | 'op' | 'eof';
  text: string;
  start: number;
  end: number;
}

/** Reads a number literal starting at `start`; returns the token and the next index. */
function parseNumberToken(src: string, start: number): [Token, number] {
  let i = start;
  while (i < src.length && /[0-9.eE]/.test(src.charAt(i))) {
    if (/[eE]/.test(src.charAt(i)) && /[+-]/.test(src.charAt(i + 1))) i += 1;
    i += 1;
  }
  return [{ kind: 'num', text: src.slice(start, i), start, end: i }, i];
}

/** Reads a quoted string starting at the quote; returns the token and the next index. */
function parseStringToken(src: string, start: number): [Token, number] {
  const quote = src.charAt(start);
  let i = start + 1;
  let text = '';
  while (i < src.length && src.charAt(i) !== quote) {
    if (src.charAt(i) === '\\') i += 1;
    text += src.charAt(i);
    i += 1;
  }
  if (i >= src.length)
    throw new PivotExprError('EXPR_UNTERMINATED_STRING', 'Unterminated string', {
      start,
      end: i,
    });
  i += 1;
  return [{ kind: 'str', text, start, end: i }, i];
}

/** Reads a [reference] starting at the bracket; returns the token and the next index. */
function parseReferenceToken(src: string, start: number): [Token, number] {
  const close = src.indexOf(']', start);
  if (close < 0)
    throw new PivotExprError(
      'EXPR_UNTERMINATED_REFERENCE',
      'Unterminated [reference]',
      { start, end: src.length },
    );
  const token: Token = {
    kind: 'ref',
    text: src.slice(start + 1, close),
    start,
    end: close + 1,
  };
  return [token, close + 1];
}

/** Reads an operator or punctuation character; returns the token and the next index. */
function parseOperatorToken(src: string, start: number): [Token, number] {
  const c = src.charAt(start);
  const two = src.slice(start, start + 2);
  const op = ['<=', '>=', '<>', '!=', '==', '&&', '||'].includes(two) ? two : c;
  if (!'+-*/%^()<>=,!'.includes(op.charAt(0)))
    throw new PivotExprError(
      'EXPR_UNEXPECTED_CHARACTER',
      `Unexpected character "${c}"`,
      { start, end: start + 1 },
    );
  const end = start + op.length;
  return [{ kind: 'op', text: op, start, end }, end];
}

/** Splits an expression into tokens. */
export function parseTokens(src: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src.charAt(i);
    if (/\s/.test(c)) {
      i += 1;
      continue;
    }
    let token: Token;
    if (/[0-9.]/.test(c)) [token, i] = parseNumberToken(src, i);
    else if (c === '"' || c === "'") [token, i] = parseStringToken(src, i);
    else if (c === '[') [token, i] = parseReferenceToken(src, i);
    else if (/[A-Za-z_]/.test(c)) {
      const start = i;
      while (i < src.length && /[A-Za-z0-9_]/.test(src.charAt(i))) i += 1;
      token = { kind: 'id', text: src.slice(start, i), start, end: i };
    } else [token, i] = parseOperatorToken(src, i);
    out.push(token);
  }
  out.push({ kind: 'eof', text: '', start: src.length, end: src.length });
  return out;
}
