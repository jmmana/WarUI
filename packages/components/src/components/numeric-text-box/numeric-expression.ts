/** Safe arithmetic evaluator: numbers, variables, + - * / % ^, parentheses and a few functions. */
const functions: Record<string, (...args: number[]) => number> = {
  min: Math.min,
  max: Math.max,
  abs: Math.abs,
  round: Math.round,
  floor: Math.floor,
  ceil: Math.ceil,
  sqrt: Math.sqrt,
};

interface ExprState { tokens: string[]; at: number; variables: Readonly<Record<string, number>>; }

/** Parses a primary numeric literal, parenthesized expression, unary op, function call, or variable. */
function parseExprPrimary(s: ExprState): number {
  const fail = (): never => { throw new SyntaxError('Invalid expression'); };
  const expect = (token: string) => { if (s.tokens[s.at++] !== token) fail(); };
  const token = s.tokens[s.at++];
  if (token === undefined) return fail();
  if (/^[\d.]/.test(token)) return Number(token);
  if (token === '(') { const inner = parseExprSum(s); expect(')'); return inner; }
  if (token === '-') return -parseExprPower(s);
  if (token === '+') return parseExprPower(s);
  if (/^[A-Za-z_]/.test(token)) {
    if (s.tokens[s.at] === '(') {
      const fn = functions[token];
      if (!fn) return fail();
      s.at++;
      const args: number[] = [];
      if (s.tokens[s.at] !== ')') {
        args.push(parseExprSum(s));
        while (s.tokens[s.at] === ',') { s.at++; args.push(parseExprSum(s)); }
      }
      expect(')');
      return fn(...args);
    }
    const value = s.variables[token];
    return value === undefined ? fail() : value;
  }
  return fail();
}

/** Parses right-associative exponentiation (`^`). */
function parseExprPower(s: ExprState): number {
  const base = parseExprPrimary(s);
  if (s.tokens[s.at] === '^') { s.at++; return base ** parseExprPower(s); }
  return base;
}

/** Parses multiplicative (`*`, `/`, `%`) and additive (`+`, `-`) expressions. */
function parseExprSum(s: ExprState): number {
  const product = (): number => {
    let left = parseExprPower(s);
    while (s.tokens[s.at] === '*' || s.tokens[s.at] === '/' || s.tokens[s.at] === '%') {
      const op = s.tokens[s.at++];
      const right = parseExprPower(s);
      left = op === '*' ? left * right : op === '/' ? left / right : left % right;
    }
    return left;
  };
  let left = product();
  while (s.tokens[s.at] === '+' || s.tokens[s.at] === '-') {
    const op = s.tokens[s.at++];
    const right = product();
    left = op === '+' ? left + right : left - right;
  }
  return left;
}

export function evaluateExpression(source: string, variables: Readonly<Record<string, number>> = {}): number | null {
  const tokens = source.match(/\d+\.?\d*|\.\d+|[A-Za-z_][\w]*|[-+*/%^(),]|\S/g) ?? [];
  const state: ExprState = { tokens, at: 0, variables };
  try {
    const result = parseExprSum(state);
    if (state.at < tokens.length || !Number.isFinite(result)) return null;
    return Number(result.toPrecision(15));
  } catch {
    return null;
  }
}
