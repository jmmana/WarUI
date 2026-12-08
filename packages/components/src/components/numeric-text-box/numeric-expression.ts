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

export function evaluateExpression(
  source: string,
  variables: Readonly<Record<string, number>> = {},
): number | null {
  const tokens =
    source.match(/\d+\.?\d*|\.\d+|[A-Za-z_][\w]*|[-+*/%^(),]|\S/g) ?? [];
  let at = 0;
  const peek = () => tokens[at];
  const fail = (): never => {
    throw new SyntaxError('Invalid expression');
  };
  const expect = (token: string) => {
    if (tokens[at++] !== token) fail();
  };
  function primary(): number {
    const token = tokens[at++];
    if (token === undefined) return fail();
    if (/^[\d.]/.test(token)) return Number(token);
    if (token === '(') {
      const inner = sum();
      expect(')');
      return inner;
    }
    if (token === '-') return -power();
    if (token === '+') return power();
    if (/^[A-Za-z_]/.test(token)) {
      if (peek() === '(') {
        const fn = functions[token];
        if (!fn) return fail();
        at++;
        const args: number[] = [];
        if (peek() !== ')') {
          args.push(sum());
          while (peek() === ',') {
            at++;
            args.push(sum());
          }
        }
        expect(')');
        return fn(...args);
      }
      const value = variables[token];
      return value === undefined ? fail() : value;
    }
    return fail();
  }
  function power(): number {
    const base = primary();
    if (peek() === '^') {
      at++;
      return base ** power();
    }
    return base;
  }
  function product(): number {
    let left = power();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = tokens[at++];
      const right = power();
      left =
        op === '*' ? left * right : op === '/' ? left / right : left % right;
    }
    return left;
  }
  function sum(): number {
    let left = product();
    while (peek() === '+' || peek() === '-') {
      const op = tokens[at++];
      const right = product();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }
  try {
    const result = sum();
    if (at < tokens.length || !Number.isFinite(result)) return null;
    return Number(result.toPrecision(15));
  } catch {
    return null;
  }
}
