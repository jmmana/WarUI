// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { createGrid, GridConfigError } from './create-grid.js';
import {
  createExpressionColumns,
  createExpressionEngine,
  gridExpressionHardLimits,
  isForbiddenExpressionName,
  isGridExpressionError,
  parseExpression,
  type GridExpressionParseOptions,
  type GridExpressionValue,
} from './expression-engine.js';

const fields = ['price', 'qty', 'stock', 'name', 'Unit price', 'customer.city'];
const opts = (extra: Partial<GridExpressionParseOptions> = {}) => ({
  fields,
  ...extra,
});
const row = {
  price: 2.5,
  qty: 4,
  stock: 3,
  name: 'Ada',
  'Unit price': 10,
  customer: { city: 'Bogotá' },
  secret: 'do-not-read',
};

const run = (
  text: string,
  data: object = row,
  extra = {},
): GridExpressionValue => {
  const parsed = parseExpression(text, opts(extra));
  if (!parsed.ok)
    throw new Error(`${parsed.error.code}: ${parsed.error.message}`);
  return parsed.expression.evaluate(data);
};
const failure = (text: string, extra = {}) => {
  const parsed = parseExpression(text, opts(extra));
  if (parsed.ok) throw new Error(`expected "${text}" to be rejected`);
  return parsed.error;
};

describe('evaluation', () => {
  it('evaluates the issue scenarios', () => {
    expect(run('price * qty')).toBe(10);
    expect(run('IF(stock < 5, "low", "ok")')).toBe('low');
    expect(run('IF(stock < 5, "low", "ok")', { ...row, stock: 9 })).toBe('ok');
  });

  it('follows operator precedence and associativity', () => {
    expect(run('1 + 2 * 3')).toBe(7);
    expect(run('(1 + 2) * 3')).toBe(9);
    expect(run('2 ^ 3 ^ 2')).toBe(512);
    expect(run('-2 ^ 2')).toBe(-4);
    expect(run('10 - 4 - 3')).toBe(3);
    expect(run('"a" & 1 + 1')).toBe('a2');
    expect(run('NOT stock > 5 AND qty = 4')).toBe(true);
    expect(run('stock > 5 || qty == 4')).toBe(true);
    expect(run('!(qty != 4)')).toBe(true);
  });

  it('short-circuits IF, AND and OR', () => {
    expect(run('IF(TRUE, 1, 1 / 0)')).toBe(1);
    expect(run('FALSE AND 1 / 0 > 1')).toBe(false);
    expect(run('OR(TRUE, "x" * 2)')).toBe(true);
  });

  it('applies built-in functions', () => {
    expect(run('SUM(price, qty, NULL)')).toBe(6.5);
    expect(run('AVERAGE(2, 4)')).toBe(3);
    expect(run('MIN(3, 1, 2) & MAX(3, 1, 2)')).toBe('13');
    expect(run('ROUND(2.345, 2)')).toBe(2.35);
    expect(run('ROUND(-2.5)')).toBe(-3);
    expect(run('MOD(-7, 3)')).toBe(2);
    expect(run('LEN("año👍")')).toBe(4);
    expect(
      run('UPPER(LEFT(name, 2)) & RIGHT("xyz", 1) & MID("abcdef", 2, 3)'),
    ).toBe('ADzbcd');
    expect(run('TRIM("  a   b ")')).toBe('a b');
    expect(run('COALESCE(NULL, "", "x")')).toBe('x');
    expect(run('CONCAT(name, " ", qty, " ", TRUE)')).toBe('Ada 4 TRUE');
    expect(run('ISBLANK(NULL) AND ISNUMBER(qty) AND ISTEXT(name)')).toBe(true);
  });

  it('coerces only predictable types', () => {
    expect(run('"3" * 2')).toBe(6);
    expect(run('TRUE + 1')).toBe(2);
    expect(String(run('"abc" * 2'))).toBe('#VALUE!');
    expect(run('qty = "4"')).toBe(false);
    expect(String(run('qty < "4"'))).toBe('#VALUE!');
    expect(run('NULL = ""')).toBe(true);
    expect(String(run('IF(name, 1, 2)'))).toBe('#VALUE!');
  });

  it('never calls functions or objects found in rows', () => {
    const spy = vi.fn(() => 1);
    const value = run('price', { price: spy });
    expect(spy).not.toHaveBeenCalled();
    expect(String(value)).toBe('#VALUE!');
    expect(String(run('price', { price: { valueOf: spy } }))).toBe('#VALUE!');
    expect(spy).not.toHaveBeenCalled();
    expect(run('price', { price: new Date(5) })).toBe(5);
    expect(run('price', { price: 7n })).toBe(7);
  });
});

describe('AC1: identifiers resolve only to declared fields', () => {
  it('rejects undeclared names at parse time even when the row has them', () => {
    for (const name of [
      'secret',
      'window',
      'globalThis',
      'document',
      'this',
      'toString',
    ]) {
      const error = failure(`${name} & "x"`);
      expect(error.code).toBe('unknown-field');
      expect(error.message).toContain('declared fields');
    }
  });

  it('reads declared fields from own properties only', () => {
    class Model {
      get price() {
        return 99;
      }
    }
    expect(run('price', new Model())).toBeNull();
    const inherited = Object.create({ price: 5 }) as object;
    expect(run('price', inherited)).toBeNull();
    expect(run('[customer.city]')).toBe('Bogotá');
    expect(run('customer.city')).toBe('Bogotá');
  });

  it('lets an app resolver read declared names only', () => {
    const seen: string[] = [];
    const parsed = parseExpression('price * qty', opts());
    if (!parsed.ok) throw new Error('parse');
    expect(parsed.expression.fields).toEqual(['price', 'qty']);
    parsed.expression.evaluate(row, (_r, field) => {
      seen.push(field);
      return 1;
    });
    expect(seen).toEqual(['price', 'qty']);
  });
});

describe('AC2: __proto__, constructor and prototype are rejected at parse time', () => {
  const escapes = [
    'constructor.constructor("return globalThis")()',
    'price.constructor',
    'price.__proto__',
    'customer.prototype',
    '[__proto__]',
    '[constructor]',
    '[customer.__proto__]',
    'IF(TRUE, constructor, 1)',
    'Constructor',
    'PROTOTYPE',
    '__defineGetter__',
    'ｃｏｎｓｔｒｕｃｔｏｒ',
    'price.ｐｒｏｔｏｔｙｐｅ',
  ];
  it.each(escapes)('rejects %s with forbidden-name', (text) => {
    const error = failure(text);
    expect(error.code).toBe('forbidden-name');
    expect(error.end).toBeGreaterThan(error.start);
  });

  it('rejects them even when declared as fields', () => {
    const error = parseExpression('constructor', {
      fields: ['constructor', '__proto__'],
    });
    expect(!error.ok && error.error.code).toBe('forbidden-name');
    expect(isForbiddenExpressionName('a.__proto__')).toBe(true);
    expect(isForbiddenExpressionName('price')).toBe(false);
  });

  const otherEscapes = [
    'window',
    'globalThis.alert(1)',
    'eval("1")',
    'Function("return 1")',
    'import("x")',
    'new Date()',
    'price["constructor"]',
    '(1).constructor',
    '"".constructor',
    'SUM.call(1)',
    'price()',
    '[price]()',
    'IF(TRUE, 1, 2)()',
    'toString()',
    'a => a',
    '`${1}`',
    'price; alert(1)',
    '\\u0063onstructor',
    'pro­totype',
    'constructor​',
    'price = 1, qty = 2',
  ];
  it.each(otherEscapes)('rejects the escape attempt %s', (text) => {
    (globalThis as Record<string, unknown>).pwned = undefined;
    const parsed = parseExpression(text, opts());
    expect(parsed.ok).toBe(false);
    expect((globalThis as Record<string, unknown>).pwned).toBeUndefined();
  });

  it('produces a frozen AST of plain data', () => {
    const parsed = parseExpression(
      'IF(stock < 5, "low", [Unit price] * 2)',
      opts(),
    );
    if (!parsed.ok) throw new Error('parse');
    expect(Object.isFrozen(parsed.expression.ast)).toBe(true);
    expect(JSON.parse(JSON.stringify(parsed.expression.ast))).toEqual(
      parsed.expression.ast,
    );
  });
});

describe('AC3: evaluation halts at maxSteps with an error value', () => {
  it('returns #STEPS! instead of finishing over budget', () => {
    const text = `SUM(${Array.from({ length: 200 }, () => 'price * qty').join(', ')})`;
    const parsed = parseExpression(
      text,
      opts({ maxSteps: 50, maxLength: 5000 }),
    );
    if (!parsed.ok) throw new Error('parse');
    const value = parsed.expression.evaluate(row);
    expect(isGridExpressionError(value)).toBe(true);
    expect(isGridExpressionError(value) && value.diagnostic).toMatchObject({
      code: 'max-steps',
      limit: 'maxSteps',
      start: 0,
    });
    expect(String(value)).toBe('#STEPS!');
  });

  it('is not swallowed by IFERROR or ISERROR', () => {
    const value = run('IFERROR(SUM(1, 2, 3, 4, 5, 6), 0)', row, {
      maxSteps: 4,
    });
    expect(String(value)).toBe('#STEPS!');
    expect(String(run('ISERROR(1 + 2 + 3)', row, { maxSteps: 3 }))).toBe(
      '#STEPS!',
    );
  });

  it('counts each evaluation separately', () => {
    const parsed = parseExpression('price * qty', opts({ maxSteps: 3 }));
    if (!parsed.ok) throw new Error('parse');
    expect(parsed.expression.evaluate(row)).toBe(10);
    expect(parsed.expression.evaluate(row)).toBe(10);
  });
});

describe('AC4: works under a strict CSP (no eval, no Function)', () => {
  it('parses and evaluates with eval and Function trapped', () => {
    const g = globalThis as Record<string, unknown>;
    const originalEval = g.eval;
    const originalFunction = g.Function;
    const blocked = vi.fn(() => {
      throw new EvalError('blocked by CSP');
    });
    g.eval = blocked;
    g.Function = new Proxy(originalFunction as object, {
      apply: blocked,
      construct: blocked,
    });
    try {
      const engine = createExpressionEngine({ maxSteps: 100 });
      const parsed = engine.parse(
        'IF(stock < 5, "low", "ok") & ROUND(price * qty, 1)',
        fields,
      );
      if (!parsed.ok) throw new Error('parse');
      expect(parsed.expression.evaluate(row)).toBe('low10');
    } finally {
      g.eval = originalEval;
      g.Function = originalFunction;
    }
    expect(blocked).not.toHaveBeenCalled();
  });

  it('contains no dynamic code evaluation in its source', () => {
    const source = readFileSync(
      new URL('./expression-engine.ts', import.meta.url),
      'utf8',
    )
      .replace(/\/\*[\s\S]*?\*\//gu, '')
      .replace(/\/\/.*$/gmu, '');
    for (const pattern of [
      /\beval\s*\(/u,
      /\bFunction\s*\(/u,
      /new\s+Function\b/u,
      /\bimport\s*\(/u,
      /\bset(?:Timeout|Interval)\s*\(/u,
      /\.constructor\b/u,
      /\bwith\s*\(/u,
      /Reflect\./u,
    ])
      expect(source).not.toMatch(pattern);
  });
});

describe('AC5: errors include position info', () => {
  it('points at an unknown field', () => {
    const error = failure('price * qyt');
    expect(error).toMatchObject({
      code: 'unknown-field',
      start: 8,
      end: 11,
      line: 1,
      column: 9,
    });
  });

  it('reports line and column on later lines', () => {
    const error = failure('price *\n  (qty + )');
    expect(error).toMatchObject({
      code: 'syntax',
      start: 17,
      line: 2,
      column: 10,
    });
  });

  it('covers syntax, functions, arity and limits', () => {
    expect(failure('"open')).toMatchObject({
      code: 'syntax',
      start: 0,
      end: 5,
    });
    expect(failure('')).toMatchObject({ code: 'syntax' });
    expect(failure('1 < 2 < 3')).toMatchObject({ code: 'syntax', start: 6 });
    expect(failure('FOO(1)')).toMatchObject({
      code: 'unknown-function',
      start: 0,
      end: 3,
    });
    expect(failure('IF(1)')).toMatchObject({ code: 'arity', start: 0, end: 5 });
    expect(
      failure('qty + IF(TRUE, 1, 2)', { allowedFunctions: ['SUM'] }),
    ).toMatchObject({
      code: 'function-not-allowed',
      start: 6,
      end: 8,
    });
    expect(failure('qty + 1', { maxLength: 5 })).toMatchObject({
      code: 'max-length',
      limit: 'maxLength',
      start: 5,
    });
    expect(failure('((((qty))))', { maxDepth: 3 })).toMatchObject({
      code: 'max-depth',
      limit: 'maxDepth',
    });
    expect(failure('1 + 2 + 3 + 4', { maxDepth: 2 })).toMatchObject({
      code: 'max-depth',
    });
    expect(failure('price # 2')).toMatchObject({
      code: 'syntax',
      start: 6,
      end: 7,
    });
  });

  it('rejects very deep input without overflowing the stack', () => {
    const depth = 40_000;
    const text = `${'('.repeat(depth)}1${')'.repeat(depth)}`;
    const error = failure(text, {
      maxLength: gridExpressionHardLimits.maxLength,
      maxDepth: 256,
    });
    expect(error.code).toBe('max-depth');
    expect(failure('-'.repeat(50_000) + '1', { maxLength: 100_000 }).code).toBe(
      'max-depth',
    );
  });
});

describe('edge cases', () => {
  it('turns division by zero into #DIV/0! with its position', () => {
    const value = run('price / (qty - 4)');
    expect(String(value)).toBe('#DIV/0!');
    expect(isGridExpressionError(value) && value.diagnostic).toMatchObject({
      code: 'div-zero',
      start: 0,
      end: 17,
    });
    expect(run('IFERROR(price / 0, -1)')).toBe(-1);
    expect(String(run('MOD(1, 0)'))).toBe('#DIV/0!');
    expect(String(run('10 ^ 400'))).toBe('#NUM!');
  });

  it('quotes field names with spaces and brackets', () => {
    expect(run('[Unit price] * qty')).toBe(40);
    const parsed = parseExpression('[a]]b] + 1', { fields: ['a]b'] });
    if (!parsed.ok) throw new Error('parse');
    expect(parsed.expression.evaluate({ 'a]b': 1 })).toBe(2);
    expect(failure('Unit price').code).toBe('unknown-field');
    expect(failure('[]').code).toBe('syntax');
  });

  it('accepts Unicode identifiers and matches NFC and NFD spellings', () => {
    const parsed = parseExpression('precio_unitário * 数量 + café', {
      fields: ['precio_unitário', '数量', 'café'],
    });
    if (!parsed.ok) throw new Error(parsed.error.message);
    expect(
      parsed.expression.evaluate({ precio_unitário: 2, 数量: 3, café: 1 }),
    ).toBe(7);
    const nfd = parseExpression('café * 2', { fields: ['café'] });
    expect(nfd.ok && nfd.expression.fields).toEqual(['café']);
  });

  it('detects cycles between computed columns and keeps other columns working', () => {
    const onExpressionError = vi.fn();
    const columns = createExpressionColumns<Record<string, unknown>>({
      fields: ['price', 'qty'],
      columns: [
        { id: 'total', expression: 'price * qty' },
        { id: 'withTax', expression: 'ROUND(total * 1.16, 2)' },
        { id: 'a', expression: 'b + 1' },
        { id: 'b', expression: 'qty + a' },
        { id: 'self', expression: 'self * 2' },
        { id: 'usesA', expression: 'a * 2' },
      ],
      onExpressionError,
    });
    expect(columns.getValue(row, 'total')).toBe(10);
    expect(columns.getValue(row, 'withTax')).toBe(11.6);
    expect(String(columns.getValue(row, 'a'))).toBe('#CYCLE!');
    expect(String(columns.getValue(row, 'self'))).toBe('#CYCLE!');
    expect(String(columns.getValue(row, 'usesA'))).toBe('#CYCLE!');
    expect(columns.getError('b')).toMatchObject({
      code: 'cycle',
      message: 'Circular reference: a -> b -> a',
      start: 6,
      end: 7,
      columnId: 'b',
    });
    expect(columns.getError('a')?.message).toBe(
      'Circular reference: a -> b -> a',
    );
    expect(columns.getError('self')?.message).toBe(
      'Circular reference: self -> self',
    );
    expect(onExpressionError).toHaveBeenCalledTimes(3);
    expect(columns.getDependents(['price'])).toEqual(['total', 'withTax']);
    expect(columns.computeRow(row, ['withTax', 'total'])).toEqual({
      total: 10,
      withTax: 11.6,
    });
  });

  it('tags runtime errors with the column that produced them', () => {
    const columns = createExpressionColumns<Record<string, unknown>>({
      fields: ['price', 'qty'],
      columns: [
        { id: 'ratio', expression: 'price / (qty - 4)' },
        { id: 'scaled', expression: 'ratio * 2' },
      ],
    });
    const value = columns.getValue(row, 'scaled');
    expect(isGridExpressionError(value) && value.diagnostic.columnId).toBe(
      'ratio',
    );
  });

  it('reports a column hitting maxSteps once', () => {
    const onExpressionError = vi.fn();
    const columns = createExpressionColumns<Record<string, unknown>>({
      fields: ['price', 'qty'],
      expressionEngine: { maxSteps: 2 },
      columns: [{ id: 'total', expression: 'price * qty + 1' }],
      onExpressionError,
    });
    expect(String(columns.getValue(row, 'total'))).toBe('#STEPS!');
    expect(String(columns.getValue(row, 'total'))).toBe('#STEPS!');
    expect(onExpressionError).toHaveBeenCalledTimes(1);
    expect(onExpressionError.mock.calls[0]?.[0]).toMatchObject({
      columnId: 'total',
      error: { code: 'max-steps' },
    });
  });
});

describe('custom functions and options', () => {
  it('calls allowlisted custom functions with frozen scalar arguments', () => {
    const call = vi.fn(
      (args: readonly unknown[]) => (args[0] as number) * 1.16,
    );
    const engine = createExpressionEngine({
      functions: { TAX: { minArgs: 1, maxArgs: 1, call } },
    });
    const parsed = engine.parse('ROUND(tax(price), 2)', fields);
    if (!parsed.ok) throw new Error(parsed.error.message);
    expect(parsed.expression.evaluate(row)).toBe(2.9);
    expect(Object.isFrozen(call.mock.calls[0]?.[0])).toBe(true);
    const bad = engine.parse('TAX(price / 0)', fields);
    if (!bad.ok) throw new Error('parse');
    expect(String(bad.expression.evaluate(row))).toBe('#DIV/0!');
    expect(call).toHaveBeenCalledTimes(1);
  });

  it('isolates failing or misbehaving custom functions', () => {
    const engine = createExpressionEngine({
      functions: {
        BOOM: {
          minArgs: 0,
          maxArgs: 0,
          call: () => {
            throw new Error('secret detail');
          },
        },
        LEAK: { minArgs: 0, maxArgs: 0, call: () => globalThis as never },
      },
    });
    const boom = engine.parse('BOOM()', fields);
    const leak = engine.parse('LEAK()', fields);
    if (!boom.ok || !leak.ok) throw new Error('parse');
    const value = boom.expression.evaluate(row);
    expect(String(value)).toBe('#ERROR!');
    expect(isGridExpressionError(value) && value.message).not.toContain(
      'secret',
    );
    expect(String(leak.expression.evaluate(row))).toBe('#ERROR!');
  });

  it('validates options', () => {
    expect(() => createExpressionEngine({ maxDepth: 0 })).toThrow(
      GridConfigError,
    );
    expect(() => createExpressionEngine({ maxSteps: 1e9 })).toThrow(
      GridConfigError,
    );
    expect(() =>
      createExpressionEngine({ allowedFunctions: ['EVAL'] }),
    ).toThrow(GridConfigError);
    const call = () => 1;
    expect(() =>
      createExpressionEngine({
        functions: { IF: { minArgs: 0, maxArgs: 0, call } },
      }),
    ).toThrow(/built-in/u);
    expect(() =>
      createExpressionEngine({
        functions: { tax: { minArgs: 0, maxArgs: 0, call } },
      }),
    ).toThrow(GridConfigError);
    expect(() =>
      createExpressionEngine({
        functions: JSON.parse(
          '{"__proto__": {"minArgs":0,"maxArgs":0}}',
        ) as never,
      }),
    ).toThrow(GridConfigError);
    expect(
      createExpressionEngine({ allowedFunctions: ['if', 'Sum'] })
        .allowedFunctions,
    ).toEqual(['IF', 'SUM']);
  });
});

describe('createGrid wiring (columns[].expression)', () => {
  interface Order {
    id: string;
    price: number;
    qty: number;
    stock: number;
  }
  const orders: Order[] = [
    { id: 'a', price: 3, qty: 2, stock: 9 },
    { id: 'b', price: 1, qty: 1, stock: 1 },
    { id: 'c', price: 5, qty: 3, stock: 4 },
  ];
  const make = (extra: object = {}, expression = 'price * qty') =>
    createGrid<Order>({
      batching: 'sync',
      rows: orders,
      getRowId: (r) => r.id,
      columns: [
        { id: 'id', field: 'id' },
        { id: 'price', field: 'price' },
        { id: 'qty', field: 'qty' },
        { id: 'stock', field: 'stock' },
        { id: 'total', header: 'Total', expression, sortable: true },
        { id: 'level', expression: 'IF(stock < 5, "low", "ok")' },
      ],
      ...extra,
    });

  it('computes cells, sorts by them and resolves identifiers to column ids', () => {
    const grid = make();
    expect(orders.map((r) => grid.getCellValue(r, 'total'))).toEqual([
      6, 1, 15,
    ]);
    expect(orders.map((r) => grid.getCellValue(r, 'level'))).toEqual([
      'ok',
      'low',
      'low',
    ]);
    grid.setSort([{ columnId: 'total', direction: 'desc' }]);
    expect(grid.getRowModel().sort.map((r) => r.id)).toEqual(['c', 'a', 'b']);
  });

  it('reports invalid expressions through onExpressionError and shows an error value', () => {
    const onExpressionError = vi.fn();
    const grid = make({ onExpressionError }, 'constructor.constructor("x")()');
    expect(onExpressionError.mock.calls[0]?.[0]).toMatchObject({
      columnId: 'total',
      error: { code: 'forbidden-name', start: 0 },
    });
    expect(String(grid.getCellValue(orders[0] as Order, 'total'))).toBe(
      '#NAME?',
    );
  });

  it('applies expressionEngine limits and the function allowlist', () => {
    const onExpressionError = vi.fn();
    make({
      onExpressionError,
      expressionEngine: { allowedFunctions: ['SUM'] },
    });
    expect(onExpressionError.mock.calls[0]?.[0]).toMatchObject({
      columnId: 'level',
      error: { code: 'function-not-allowed' },
    });
  });

  it('rejects expression combined with field or valueGetter', () => {
    expect(() =>
      createGrid<Order>({
        rows: orders,
        columns: [{ id: 'x', field: 'price', expression: 'price' }],
      }),
    ).toThrow(/expression/u);
    expect(() =>
      createGrid<Order>({
        rows: orders,
        columns: [{ id: 'x', expression: 42 as unknown as string }],
      }),
    ).toThrow(GridConfigError);
  });
});
