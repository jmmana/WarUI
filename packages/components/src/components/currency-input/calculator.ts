/** Exact decimal arithmetic for the calculator popup, on scaled integers. */

const SCALE = 18;
const ONE = 10n ** BigInt(SCALE);

export type CalculatorOperator = '+' | '-' | '×' | '÷';

export class CalculatorError extends Error {
  constructor(readonly reason: 'syntax' | 'division') {
    super(
      reason === 'division'
        ? 'Division by zero'
        : 'Not a calculable expression',
    );
  }
}

function read(text: string): bigint {
  const match = /^(\d*)(?:\.(\d*))?$/.exec(text);
  if (!match || !(match[1] || match[2])) throw new CalculatorError('syntax');
  const [, whole = '', fraction = ''] = match;
  return BigInt((whole || '0') + fraction.slice(0, SCALE).padEnd(SCALE, '0'));
}

function write(units: bigint, digits: number): string {
  const negative = units < 0n;
  let rest = negative ? -units : units;
  const shift = 10n ** BigInt(SCALE - digits);
  // Round half away from zero to the requested decimals.
  rest = (rest + shift / 2n) / shift;
  const text = String(rest).padStart(digits + 1, '0');
  const whole = text.slice(0, text.length - digits);
  const body = `${whole}${digits ? `.${text.slice(-digits)}` : ''}`;
  return negative && rest !== 0n ? `-${body}` : body;
}

function apply(a: bigint, op: CalculatorOperator, b: bigint): bigint {
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === '×') return (a * b) / ONE;
  if (b === 0n) throw new CalculatorError('division');
  return (a * ONE) / b;
}

/**
 * Evaluates `12.50 + 3 × 2` with the usual precedence and without floating
 * point. `×`, `÷`, `*`, `/` and `x` are accepted. The result keeps `digits`
 * decimals.
 */
export function evaluateExpression(expression: string, digits = 2): string {
  const text = expression
    .replace(/[×*x]/g, '×')
    .replace(/[÷/]/g, '÷')
    .replace(/[−–]/g, '-')
    .replace(/,/g, '')
    .replace(/\s+/g, '');
  const tokens = text.match(/\d*\.?\d+|\d+\.|[-+×÷]/g);
  if (!tokens || tokens.join('') !== text) throw new CalculatorError('syntax');
  const values: bigint[] = [];
  const operators: CalculatorOperator[] = [];
  let index = 0;
  const number = (): bigint => {
    let sign = 1n;
    while (tokens[index] === '-' || tokens[index] === '+') {
      if (tokens[index++] === '-') sign = -sign;
    }
    const token = tokens[index++];
    if (token === undefined) throw new CalculatorError('syntax');
    return sign * read(token);
  };
  values.push(number());
  while (index < tokens.length) {
    const op = tokens[index++] as CalculatorOperator;
    if (!['+', '-', '×', '÷'].includes(op)) throw new CalculatorError('syntax');
    const right = number();
    if (op === '×' || op === '÷') {
      values.push(apply(values.pop()!, op, right));
    } else {
      values.push(right);
      operators.push(op);
    }
  }
  let total = values[0]!;
  operators.forEach((op, i) => {
    total = apply(total, op, values[i + 1]!);
  });
  return write(total, digits);
}
