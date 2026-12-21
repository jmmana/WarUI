import type { PivotExprLimits, PivotExprNode, PivotExprRange } from './pivot-expression-types.js';
import { DEFAULT_LIMITS, PivotExprError } from './pivot-expression-types.js';
import { type Token, parseTokens } from './pivot-expression-tokenize.js';

/** Binary operators: higher binds tighter. `^` is right associative. */
const PRECEDENCE: Record<string, number> = {
  or: 1,
  '||': 1,
  and: 2,
  '&&': 2,
  '=': 3,
  '==': 3,
  '<>': 3,
  '!=': 3,
  '<': 4,
  '<=': 4,
  '>': 4,
  '>=': 4,
  '+': 5,
  '-': 5,
  '*': 6,
  '/': 6,
  '%': 6,
  '^': 8,
};

const getRangeSpan = (a: PivotExprRange, b: PivotExprRange) => ({
  start: a.start,
  end: b.end,
});

/** Recursive descent parser over a token list. */
class ExprParser {
  #pos = 0;

  constructor(
    private readonly tokens: Token[],
    private readonly maxDepth: number,
  ) {}

  peek(): Token {
    return this.tokens[this.#pos] as Token;
  }

  next(): Token {
    return this.tokens[this.#pos++] as Token;
  }

  /** Parses binary operators at or above `minPrec`. */
  parse(minPrec: number, depth: number): PivotExprNode {
    if (depth > this.maxDepth)
      throw new PivotExprError(
        'EXPR_LIMIT_EXCEEDED',
        `Expression nested deeper than ${this.maxDepth}`,
        { start: this.peek().start, end: this.peek().end },
      );
    let left = this.unary(depth);
    for (;;) {
      const t = this.peek();
      const op = t.kind === 'id' ? t.text.toLowerCase() : t.text;
      const prec =
        t.kind === 'op' || (t.kind === 'id' && (op === 'and' || op === 'or'))
          ? PRECEDENCE[op]
          : undefined;
      if (prec === undefined || prec < minPrec) return left;
      this.next();
      const right = this.parse(op === '^' ? prec : prec + 1, depth + 1);
      left = {
        type: 'bin',
        op,
        left,
        right,
        range: getRangeSpan(left.range, right.range),
      };
    }
  }

  /** Parses prefix operators. */
  unary(depth: number): PivotExprNode {
    const t = this.peek();
    if (
      t.kind === 'op' &&
      (t.text === '-' || t.text === '+' || t.text === '!')
    ) {
      this.next();
      const arg = this.parse(7, depth + 1);
      return { type: 'unary', op: t.text, arg, range: getRangeSpan(t, arg.range) };
    }
    if (t.kind === 'id' && t.text.toLowerCase() === 'not') {
      this.next();
      const arg = this.parse(3, depth + 1);
      return { type: 'unary', op: 'not', arg, range: getRangeSpan(t, arg.range) };
    }
    return this.primary(depth);
  }

  /** Consumes the closing parenthesis or fails. */
  expectClose(): Token {
    const close = this.next();
    if (close.text !== ')')
      throw new PivotExprError('EXPR_EXPECTED_PAREN', 'Expected ")"', {
        start: close.start,
        end: close.end,
      });
    return close;
  }

  /** Parses the arguments and closing parenthesis of a call. */
  call(t: Token, depth: number): PivotExprNode {
    this.next();
    const args: PivotExprNode[] = [];
    if (!(this.peek().kind === 'op' && this.peek().text === ')'))
      for (;;) {
        args.push(this.parse(1, depth + 1));
        if (this.peek().kind === 'op' && this.peek().text === ',') this.next();
        else break;
      }
    const close = this.expectClose();
    return {
      type: 'call',
      name: t.text,
      args,
      range: { start: t.start, end: close.end },
    };
  }

  /** Parses a literal, a reference, a call or a parenthesized expression. */
  primary(depth: number): PivotExprNode {
    const t = this.next();
    const r = { start: t.start, end: t.end };
    if (t.kind === 'num') {
      const n = Number(t.text);
      if (!Number.isFinite(n))
        throw new PivotExprError('EXPR_BAD_NUMBER', `Bad number "${t.text}"`, r);
      return { type: 'num', value: n, range: r };
    }
    if (t.kind === 'str') return { type: 'str', value: t.text, range: r };
    if (t.kind === 'ref') return { type: 'ref', name: t.text, range: r };
    if (t.kind === 'id') {
      const lower = t.text.toLowerCase();
      if (lower === 'true' || lower === 'false')
        return { type: 'bool', value: lower === 'true', range: r };
      if (this.peek().kind === 'op' && this.peek().text === '(')
        return this.call(t, depth);
      return { type: 'ref', name: t.text, range: r };
    }
    if (t.kind === 'op' && t.text === '(') {
      const inner = this.parse(1, depth + 1);
      this.expectClose();
      return inner;
    }
    throw new PivotExprError(
      'EXPR_UNEXPECTED_TOKEN',
      t.kind === 'eof'
        ? 'Unexpected end of expression'
        : `Unexpected "${t.text}"`,
      r,
    );
  }
}

/** Parses an expression into a tree, within the given limits. */
export function parseExpression(
  src: string,
  limits: PivotExprLimits = {},
): PivotExprNode {
  const lim = { ...DEFAULT_LIMITS, ...limits };
  if (src.length > lim.maxLength)
    throw new PivotExprError(
      'EXPR_LIMIT_EXCEEDED',
      `Expression longer than ${lim.maxLength} characters`,
      { start: 0, end: src.length },
    );
  const parser = new ExprParser(parseTokens(src), lim.maxDepth);
  const root = parser.parse(1, 0);
  const rest = parser.peek();
  if (rest.kind !== 'eof')
    throw new PivotExprError(
      'EXPR_UNEXPECTED_TOKEN',
      `Unexpected "${rest.text}"`,
      { start: rest.start, end: rest.end },
    );
  return root;
}
