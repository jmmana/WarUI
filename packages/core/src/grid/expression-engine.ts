import {
  createComputedColumns,
  type ComputedColumns,
} from './computed-columns.js';
import { GridConfigError } from './create-grid.js';

/**
 * Safe expression engine for computed columns (GRID-A29-F13).
 *
 * A purpose-built tokenizer and recursive-descent parser turn the text into a
 * frozen AST; a tree-walking interpreter evaluates it. Identifiers resolve only
 * to declared fields (looked up in a Map), calls resolve only to allowlisted
 * functions, there is no member access on values, no computed property access,
 * no loops and no way to reach JavaScript objects. Nothing here uses `eval`,
 * `Function` or string timers, so the engine runs under a CSP without
 * `'unsafe-eval'`.
 */

export interface GridExpressionLimits {
  /** Maximum expression length in UTF-16 code units. */
  readonly maxLength: number;
  /** Maximum nesting: AST depth, parentheses and prefix operators. */
  readonly maxDepth: number;
  /** Maximum interpreter steps (one per evaluated node) for one evaluation. */
  readonly maxSteps: number;
}

export const defaultGridExpressionLimits: Readonly<GridExpressionLimits> =
  Object.freeze({ maxLength: 1000, maxDepth: 32, maxSteps: 10_000 });

/** Upper bounds that options cannot raise. They keep the recursive parser and interpreter far from the stack limit. */
export const gridExpressionHardLimits: Readonly<GridExpressionLimits> =
  Object.freeze({ maxLength: 100_000, maxDepth: 256, maxSteps: 10_000_000 });

export type GridExpressionErrorCode =
  | 'syntax'
  | 'unknown-field'
  | 'forbidden-name'
  | 'unknown-function'
  | 'function-not-allowed'
  | 'arity'
  | 'max-length'
  | 'max-depth'
  | 'max-steps'
  | 'cycle'
  | 'div-zero'
  | 'type'
  | 'num'
  | 'read-error'
  | 'function-error';

/** An error with the position of the offending text, for an editor. */
export interface GridExpressionDiagnostic {
  readonly code: GridExpressionErrorCode;
  readonly message: string;
  /** Offset of the first offending character (UTF-16 code units). */
  readonly start: number;
  /** Offset after the last offending character. */
  readonly end: number;
  /** 1-based line of `start`. */
  readonly line: number;
  /** 1-based column of `start` (UTF-16 code units). */
  readonly column: number;
  /** The limit that was hit, for limit errors. */
  readonly limit?: keyof GridExpressionLimits;
  /** Computed column whose expression produced the error, when known. */
  readonly columnId?: string;
}

const errorLabels: Readonly<Record<GridExpressionErrorCode, string>> = {
  syntax: '#ERROR!',
  'unknown-field': '#NAME?',
  'forbidden-name': '#NAME?',
  'unknown-function': '#NAME?',
  'function-not-allowed': '#NAME?',
  arity: '#ERROR!',
  'max-length': '#ERROR!',
  'max-depth': '#ERROR!',
  'max-steps': '#STEPS!',
  cycle: '#CYCLE!',
  'div-zero': '#DIV/0!',
  type: '#VALUE!',
  num: '#NUM!',
  'read-error': '#ERROR!',
  'function-error': '#ERROR!',
};

/** The value of a cell whose expression failed. `String(value)` is the short label, such as `#DIV/0!`. */
export class GridExpressionErrorValue {
  readonly label: string;
  readonly diagnostic: GridExpressionDiagnostic;

  constructor(diagnostic: GridExpressionDiagnostic) {
    this.diagnostic = Object.isFrozen(diagnostic)
      ? diagnostic
      : Object.freeze({ ...diagnostic });
    this.label = errorLabels[diagnostic.code];
    Object.freeze(this);
  }

  get code(): GridExpressionErrorCode {
    return this.diagnostic.code;
  }

  get message(): string {
    return this.diagnostic.message;
  }

  toString(): string {
    return this.label;
  }
}

export const isGridExpressionError = (
  value: unknown,
): value is GridExpressionErrorValue =>
  value instanceof GridExpressionErrorValue;

export type GridExpressionScalar = number | string | boolean | null;
export type GridExpressionValue =
  GridExpressionScalar | GridExpressionErrorValue;

export type GridExpressionBinaryOp =
  '+' | '-' | '*' | '/' | '^' | '&' | '=' | '<>' | '<' | '>' | '<=' | '>=';

interface NodeBase {
  readonly start: number;
  readonly end: number;
}

/** Syntax tree. Pure frozen data; field names are resolved through the declared schema only. */
export type GridExpressionAst =
  | (NodeBase & { readonly type: 'number'; readonly value: number })
  | (NodeBase & { readonly type: 'string'; readonly value: string })
  | (NodeBase & { readonly type: 'boolean'; readonly value: boolean })
  | (NodeBase & { readonly type: 'null' })
  | (NodeBase & { readonly type: 'field'; readonly name: string })
  | (NodeBase & {
      readonly type: 'unary';
      readonly op: '-' | '+' | 'NOT';
      readonly operand: GridExpressionAst;
    })
  | (NodeBase & {
      readonly type: 'binary';
      readonly op: GridExpressionBinaryOp;
      readonly left: GridExpressionAst;
      readonly right: GridExpressionAst;
    })
  | (NodeBase & {
      readonly type: 'logical';
      readonly op: 'AND' | 'OR';
      readonly left: GridExpressionAst;
      readonly right: GridExpressionAst;
    })
  | (NodeBase & {
      readonly type: 'call';
      readonly name: string;
      readonly args: readonly GridExpressionAst[];
    });

export function gridExpressionAstChildren(
  node: GridExpressionAst,
): readonly GridExpressionAst[] {
  switch (node.type) {
    case 'unary':
      return [node.operand];
    case 'binary':
    case 'logical':
      return [node.left, node.right];
    case 'call':
      return node.args;
    default:
      return [];
  }
}

/** A custom function. Arguments are evaluated first; an error argument propagates without calling it. */
export interface GridExpressionFunction {
  readonly minArgs: number;
  readonly maxArgs: number;
  readonly call: (
    args: readonly GridExpressionScalar[],
  ) => GridExpressionScalar;
}

export interface GridExpressionEngineOptions {
  /** Function names callable from expressions. Defaults to every built-in and custom function. */
  readonly allowedFunctions?: readonly string[];
  readonly maxDepth?: number;
  readonly maxLength?: number;
  readonly maxSteps?: number;
  /** Custom functions keyed by an upper-case ASCII name. They cannot replace built-ins. */
  readonly functions?: Readonly<Record<string, GridExpressionFunction>>;
}

export interface GridExpressionParseOptions extends GridExpressionEngineOptions {
  /** Declared field names that identifiers may name. Anything else is rejected. */
  readonly fields: readonly string[];
}

export interface GridCompiledExpression {
  readonly source: string;
  readonly ast: GridExpressionAst;
  /** Declared fields the expression reads, in first-use order. */
  readonly fields: readonly string[];
  /** Functions the expression calls, in first-use order. */
  readonly functions: readonly string[];
  /**
   * Evaluates against one row. `getField` receives declared names only;
   * the default reads own properties of `row` (dot paths walk own properties).
   */
  evaluate(
    row: object,
    getField?: (row: object, field: string) => unknown,
  ): GridExpressionValue;
}

export type GridExpressionParseResult =
  | { readonly ok: true; readonly expression: GridCompiledExpression }
  | { readonly ok: false; readonly error: GridExpressionDiagnostic };

interface BuiltinSpec {
  readonly min: number;
  readonly max: number;
}

const variadic = 255;

const builtinSpecs = new Map<string, BuiltinSpec>([
  ['IF', { min: 2, max: 3 }],
  ['IFERROR', { min: 2, max: 2 }],
  ['AND', { min: 1, max: variadic }],
  ['OR', { min: 1, max: variadic }],
  ['COALESCE', { min: 1, max: variadic }],
  ['ISBLANK', { min: 1, max: 1 }],
  ['ISERROR', { min: 1, max: 1 }],
  ['ISNUMBER', { min: 1, max: 1 }],
  ['ISTEXT', { min: 1, max: 1 }],
  ['SUM', { min: 1, max: variadic }],
  ['AVERAGE', { min: 1, max: variadic }],
  ['MIN', { min: 1, max: variadic }],
  ['MAX', { min: 1, max: variadic }],
  ['ABS', { min: 1, max: 1 }],
  ['ROUND', { min: 1, max: 2 }],
  ['FLOOR', { min: 1, max: 1 }],
  ['CEILING', { min: 1, max: 1 }],
  ['MOD', { min: 2, max: 2 }],
  ['SQRT', { min: 1, max: 1 }],
  ['LEN', { min: 1, max: 1 }],
  ['UPPER', { min: 1, max: 1 }],
  ['LOWER', { min: 1, max: 1 }],
  ['TRIM', { min: 1, max: 1 }],
  ['LEFT', { min: 1, max: 2 }],
  ['RIGHT', { min: 1, max: 2 }],
  ['MID', { min: 3, max: 3 }],
  ['CONCAT', { min: 1, max: variadic }],
]);

/** Names of the built-in functions. */
export const gridExpressionBuiltinFunctions: readonly string[] = Object.freeze([
  ...builtinSpecs.keys(),
]);

const forbiddenNames = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * True for names that could address JavaScript internals: `__proto__`,
 * `constructor`, `prototype` (any case, NFKC look-alikes included) and any
 * `__dunder__` name. Checked on every identifier and every dot-separated part.
 */
export function isForbiddenExpressionName(name: string): boolean {
  for (const part of name.split('.')) {
    const folded = part.normalize('NFKC').toLowerCase();
    if (forbiddenNames.has(folded)) return true;
    if (folded.length > 4 && folded.startsWith('__') && folded.endsWith('__'))
      return true;
  }
  return false;
}

const functionNamePattern = /^[A-Z][A-Z0-9_]{0,63}$/;

interface EngineConfig {
  readonly limits: GridExpressionLimits;
  readonly allowed: ReadonlySet<string>;
  readonly custom: ReadonlyMap<string, GridExpressionFunction>;
}

const readLimit = (
  value: number | undefined,
  key: keyof GridExpressionLimits,
): number => {
  if (value === undefined) return defaultGridExpressionLimits[key];
  const hard = gridExpressionHardLimits[key];
  if (!Number.isInteger(value) || value < 1 || value > hard)
    throw new GridConfigError(
      `expressionEngine.${key}`,
      `expected an integer from 1 to ${hard}`,
    );
  return value;
};

function resolveEngine(
  options: GridExpressionEngineOptions = {},
): EngineConfig {
  const limits: GridExpressionLimits = Object.freeze({
    maxLength: readLimit(options.maxLength, 'maxLength'),
    maxDepth: readLimit(options.maxDepth, 'maxDepth'),
    maxSteps: readLimit(options.maxSteps, 'maxSteps'),
  });
  const custom = new Map<string, GridExpressionFunction>();
  const functions = options.functions;
  if (functions !== undefined) {
    if (typeof functions !== 'object' || functions === null)
      throw new GridConfigError(
        'expressionEngine.functions',
        'expected an object',
      );
    for (const name of Object.keys(functions)) {
      const path = `expressionEngine.functions.${name}`;
      if (!functionNamePattern.test(name) || isForbiddenExpressionName(name))
        throw new GridConfigError(
          path,
          'expected an upper-case ASCII name such as "TAX"',
        );
      if (builtinSpecs.has(name))
        throw new GridConfigError(path, 'cannot replace a built-in function');
      const descriptor = Object.getOwnPropertyDescriptor(functions, name);
      const fn =
        descriptor && 'value' in descriptor
          ? (descriptor.value as unknown)
          : undefined;
      if (
        !fn ||
        typeof fn !== 'object' ||
        typeof (fn as GridExpressionFunction).call !== 'function' ||
        !Number.isInteger((fn as GridExpressionFunction).minArgs) ||
        !Number.isInteger((fn as GridExpressionFunction).maxArgs) ||
        (fn as GridExpressionFunction).minArgs < 0 ||
        (fn as GridExpressionFunction).maxArgs <
          (fn as GridExpressionFunction).minArgs ||
        (fn as GridExpressionFunction).maxArgs > variadic
      )
        throw new GridConfigError(
          path,
          `expected { minArgs, maxArgs (at most ${variadic}), call }`,
        );
      const { minArgs, maxArgs, call } = fn as GridExpressionFunction;
      custom.set(name, Object.freeze({ minArgs, maxArgs, call }));
    }
  }
  let allowed: Set<string>;
  if (options.allowedFunctions === undefined) {
    allowed = new Set([...builtinSpecs.keys(), ...custom.keys()]);
  } else {
    if (!Array.isArray(options.allowedFunctions))
      throw new GridConfigError(
        'expressionEngine.allowedFunctions',
        'expected an array of function names',
      );
    allowed = new Set();
    options.allowedFunctions.forEach((raw: unknown, index) => {
      const name = typeof raw === 'string' ? raw.toUpperCase() : '';
      if (!builtinSpecs.has(name) && !custom.has(name))
        throw new GridConfigError(
          `expressionEngine.allowedFunctions[${index}]`,
          `unknown function "${String(raw).slice(0, 64)}"`,
        );
      allowed.add(name);
    });
  }
  return { limits, allowed, custom };
}

// ---------------------------------------------------------------------------
// Tokenizer

type TokenType = 'number' | 'string' | 'ident' | 'quoted' | 'op' | 'eof';

interface Token {
  readonly type: TokenType;
  /** Decoded text: the operator, identifier, string content or quoted field name. */
  readonly text: string;
  readonly start: number;
  readonly end: number;
}

class ParseFailure extends Error {
  constructor(readonly diagnostic: GridExpressionDiagnostic) {
    super(diagnostic.message);
  }
}

function position(
  text: string,
  offset: number,
): { line: number; column: number } {
  let line = 1;
  let lineStart = 0;
  for (let i = 0; i < offset && i < text.length; i++)
    if (text.charCodeAt(i) === 10) {
      line++;
      lineStart = i + 1;
    }
  return { line, column: offset - lineStart + 1 };
}

function diagnostic(
  text: string,
  code: GridExpressionErrorCode,
  message: string,
  start: number,
  end: number,
  extra: { limit?: keyof GridExpressionLimits; columnId?: string } = {},
): GridExpressionDiagnostic {
  const safeEnd = Math.max(end, start);
  return Object.freeze({
    code,
    message,
    start,
    end: safeEnd,
    ...position(text, start),
    ...extra,
  });
}

const whitespace = /\s+/uy;
const numberPattern = /\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
const identPattern = /[\p{ID_Start}_][\p{ID_Continue}]*/uy;
const operators = [
  '==',
  '!=',
  '<>',
  '<=',
  '>=',
  '&&',
  '||',
  '+',
  '-',
  '*',
  '/',
  '^',
  '&',
  '=',
  '<',
  '>',
  '(',
  ')',
  ',',
  '.',
  '!',
];

const describeChar = (text: string, at: number): string => {
  const cp = text.codePointAt(at) ?? 0;
  const ch = String.fromCodePoint(cp);
  return cp < 32 || cp === 127 || /\p{Cf}|\p{Zl}|\p{Zp}/u.test(ch)
    ? `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`
    : `"${ch}"`;
};

function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const fail = (message: string, start: number, end: number): never => {
    throw new ParseFailure(diagnostic(text, 'syntax', message, start, end));
  };
  const match = (pattern: RegExp): string | undefined => {
    pattern.lastIndex = i;
    const found = pattern.exec(text);
    return found ? found[0] : undefined;
  };
  while (i < text.length) {
    const space = match(whitespace);
    if (space) {
      i += space.length;
      continue;
    }
    const start = i;
    const ch = text[i] as string;
    const number = match(numberPattern);
    if (number) {
      i += number.length;
      tokens.push({ type: 'number', text: number, start, end: i });
      continue;
    }
    if (ch === '"' || ch === "'") {
      let value = '';
      i++;
      for (;;) {
        if (i >= text.length)
          fail('Unterminated text literal', start, text.length);
        const c = text[i] as string;
        if (c === ch) {
          if (text[i + 1] === ch) {
            value += ch;
            i += 2;
            continue;
          }
          i++;
          break;
        }
        value += c;
        i++;
      }
      tokens.push({ type: 'string', text: value, start, end: i });
      continue;
    }
    if (ch === '[') {
      let value = '';
      i++;
      for (;;) {
        if (i >= text.length)
          fail('Unterminated [field name]', start, text.length);
        const c = text[i] as string;
        if (c === ']') {
          if (text[i + 1] === ']') {
            value += ']';
            i += 2;
            continue;
          }
          i++;
          break;
        }
        value += c;
        i++;
      }
      if (!value.trim()) fail('Empty [field name]', start, i);
      tokens.push({ type: 'quoted', text: value, start, end: i });
      continue;
    }
    const ident = match(identPattern);
    if (ident) {
      i += ident.length;
      tokens.push({ type: 'ident', text: ident, start, end: i });
      continue;
    }
    const op = operators.find((candidate) => text.startsWith(candidate, i));
    if (op) {
      i += op.length;
      tokens.push({ type: 'op', text: op, start, end: i });
      continue;
    }
    const width = (text.codePointAt(i) ?? 0) > 0xffff ? 2 : 1;
    fail(`Unexpected character ${describeChar(text, i)}`, start, start + width);
  }
  tokens.push({ type: 'eof', text: '', start: text.length, end: text.length });
  return tokens;
}

// ---------------------------------------------------------------------------
// Parser

const comparisonOps = new Map<string, GridExpressionBinaryOp>([
  ['=', '='],
  ['==', '='],
  ['<>', '<>'],
  ['!=', '<>'],
  ['<', '<'],
  ['>', '>'],
  ['<=', '<='],
  ['>=', '>='],
]);

const keyword = (token: Token, word: string): boolean =>
  token.type === 'ident' && token.text.toUpperCase() === word;

const reservedWords = new Set(['TRUE', 'FALSE', 'NULL', 'AND', 'OR', 'NOT']);

interface ParseState {
  readonly text: string;
  readonly tokens: readonly Token[];
  index: number;
  nesting: number;
  readonly engine: EngineConfig;
  readonly fields: ReadonlyMap<string, string>;
  readonly usedFields: Set<string>;
  readonly usedFunctions: Set<string>;
  readonly depth: WeakMap<object, number>;
}

function parse(state: ParseState): GridExpressionAst {
  const { text, engine } = state;
  const maxDepth = engine.limits.maxDepth;
  const peek = (): Token => state.tokens[state.index] as Token;
  const next = (): Token => state.tokens[state.index++] as Token;
  const isOp = (token: Token, op: string) =>
    token.type === 'op' && token.text === op;
  const fail = (
    code: GridExpressionErrorCode,
    message: string,
    start: number,
    end: number,
    limit?: keyof GridExpressionLimits,
  ): never => {
    throw new ParseFailure(
      diagnostic(text, code, message, start, end, limit ? { limit } : {}),
    );
  };
  const describe = (token: Token): string =>
    token.type === 'eof'
      ? 'end of expression'
      : `"${text.slice(token.start, token.end).slice(0, 40)}"`;
  const node = <T extends GridExpressionAst>(value: T): T => {
    let depth = 1;
    for (const child of gridExpressionAstChildren(value))
      depth = Math.max(depth, (state.depth.get(child) ?? 1) + 1);
    if (depth > maxDepth)
      fail(
        'max-depth',
        `Expression is nested too deeply (maxDepth ${maxDepth}). Use SUM() or AND() for long lists.`,
        value.start,
        value.end,
        'maxDepth',
      );
    const frozen = Object.freeze(value);
    state.depth.set(frozen, depth);
    return frozen;
  };
  const enter = (token: Token) => {
    state.nesting++;
    if (state.nesting > maxDepth)
      fail(
        'max-depth',
        `Expression is nested too deeply (maxDepth ${maxDepth})`,
        token.start,
        token.end,
        'maxDepth',
      );
  };
  const leave = () => {
    state.nesting--;
  };

  const parseOr = (): GridExpressionAst => {
    let left = parseAnd();
    for (;;) {
      const token = peek();
      if (!keyword(token, 'OR') && !isOp(token, '||')) return left;
      next();
      const right = parseAnd();
      left = node({
        type: 'logical',
        op: 'OR',
        left,
        right,
        start: left.start,
        end: right.end,
      });
    }
  };
  const parseAnd = (): GridExpressionAst => {
    let left = parseNot();
    for (;;) {
      const token = peek();
      if (!keyword(token, 'AND') && !isOp(token, '&&')) return left;
      next();
      const right = parseNot();
      left = node({
        type: 'logical',
        op: 'AND',
        left,
        right,
        start: left.start,
        end: right.end,
      });
    }
  };
  const parseNot = (): GridExpressionAst => {
    const token = peek();
    if (!keyword(token, 'NOT') && !isOp(token, '!')) return parseComparison();
    next();
    enter(token);
    const operand = parseNot();
    leave();
    return node({
      type: 'unary',
      op: 'NOT',
      operand,
      start: token.start,
      end: operand.end,
    });
  };
  const parseComparison = (): GridExpressionAst => {
    const left = parseConcat();
    const token = peek();
    const op = token.type === 'op' ? comparisonOps.get(token.text) : undefined;
    if (!op) return left;
    next();
    const right = parseConcat();
    const after = peek();
    if (after.type === 'op' && comparisonOps.has(after.text))
      fail(
        'syntax',
        'Comparisons cannot be chained; combine them with AND',
        after.start,
        after.end,
      );
    return node({
      type: 'binary',
      op,
      left,
      right,
      start: left.start,
      end: right.end,
    });
  };
  const parseConcat = (): GridExpressionAst => {
    let left = parseAdditive();
    while (isOp(peek(), '&')) {
      next();
      const right = parseAdditive();
      left = node({
        type: 'binary',
        op: '&',
        left,
        right,
        start: left.start,
        end: right.end,
      });
    }
    return left;
  };
  const parseAdditive = (): GridExpressionAst => {
    let left = parseMultiplicative();
    for (;;) {
      const token = peek();
      if (!isOp(token, '+') && !isOp(token, '-')) return left;
      next();
      const right = parseMultiplicative();
      left = node({
        type: 'binary',
        op: token.text as '+' | '-',
        left,
        right,
        start: left.start,
        end: right.end,
      });
    }
  };
  const parseMultiplicative = (): GridExpressionAst => {
    let left = parseUnary();
    for (;;) {
      const token = peek();
      if (!isOp(token, '*') && !isOp(token, '/')) return left;
      next();
      const right = parseUnary();
      left = node({
        type: 'binary',
        op: token.text as '*' | '/',
        left,
        right,
        start: left.start,
        end: right.end,
      });
    }
  };
  const parseUnary = (): GridExpressionAst => {
    const token = peek();
    if (!isOp(token, '-') && !isOp(token, '+')) return parsePower();
    next();
    enter(token);
    const operand = parseUnary();
    leave();
    return node({
      type: 'unary',
      op: token.text as '-' | '+',
      operand,
      start: token.start,
      end: operand.end,
    });
  };
  const parsePower = (): GridExpressionAst => {
    const base = parsePrimary();
    if (!isOp(peek(), '^')) return base;
    const caret = next();
    enter(caret);
    const exponent = parseUnary();
    leave();
    return node({
      type: 'binary',
      op: '^',
      left: base,
      right: exponent,
      start: base.start,
      end: exponent.end,
    });
  };
  const checkName = (name: string, start: number, end: number) => {
    if (isForbiddenExpressionName(name))
      fail(
        'forbidden-name',
        `"${name.slice(0, 40)}" is not allowed in expressions: it could reach JavaScript internals`,
        start,
        end,
      );
  };
  const parseField = (first: Token): GridExpressionAst => {
    const parts: string[] = [first.text];
    checkName(first.text, first.start, first.end);
    let end = first.end;
    while (isOp(peek(), '.')) {
      const dot = next();
      const part = next();
      if (part.type !== 'ident' && part.type !== 'quoted')
        fail('syntax', 'Expected a field name after "."', dot.start, part.end);
      // Rejected before anything else so `x.constructor` never gets further.
      checkName(part.text, part.start, part.end);
      parts.push(part.text);
      end = part.end;
    }
    if (isOp(peek(), '('))
      fail(
        'syntax',
        'Only function names can be called',
        peek().start,
        peek().end,
      );
    const name = parts.join('.');
    const declared = state.fields.get(name.normalize('NFC'));
    if (declared === undefined) {
      const known = [...state.fields.values()];
      const hint = known.length
        ? ` Available fields: ${known.slice(0, 12).join(', ')}${known.length > 12 ? ', …' : ''}.`
        : '';
      fail(
        'unknown-field',
        `Unknown field "${name.slice(0, 60)}". Identifiers can only name declared fields; quote names with spaces as [Unit price].${hint}`,
        first.start,
        end,
      );
    }
    state.usedFields.add(declared as string);
    return node({
      type: 'field',
      name: declared as string,
      start: first.start,
      end,
    });
  };
  const parseCall = (nameToken: Token): GridExpressionAst => {
    checkName(nameToken.text, nameToken.start, nameToken.end);
    const name = /^[A-Za-z_][A-Za-z0-9_]*$/.test(nameToken.text)
      ? nameToken.text.toUpperCase()
      : '';
    const builtin = builtinSpecs.get(name);
    const custom = engine.custom.get(name);
    if (!builtin && !custom)
      fail(
        'unknown-function',
        `Unknown function "${nameToken.text.slice(0, 40)}"`,
        nameToken.start,
        nameToken.end,
      );
    if (!engine.allowed.has(name))
      fail(
        'function-not-allowed',
        `Function ${name} is not allowed by expressionEngine.allowedFunctions`,
        nameToken.start,
        nameToken.end,
      );
    const open = next();
    enter(open);
    const args: GridExpressionAst[] = [];
    if (!isOp(peek(), ')')) {
      for (;;) {
        if (args.length >= variadic)
          fail(
            'arity',
            `${name} accepts at most ${variadic} arguments`,
            nameToken.start,
            peek().end,
          );
        args.push(parseOr());
        if (!isOp(peek(), ',')) break;
        next();
      }
    }
    const close = next();
    if (!isOp(close, ')'))
      fail(
        'syntax',
        `Expected "," or ")" but found ${describe(close)}`,
        close.start,
        close.end,
      );
    leave();
    const min = builtin
      ? builtin.min
      : (custom as GridExpressionFunction).minArgs;
    const max = builtin
      ? builtin.max
      : (custom as GridExpressionFunction).maxArgs;
    if (args.length < min || args.length > max)
      fail(
        'arity',
        min === max
          ? `${name} expects ${min} argument${min === 1 ? '' : 's'}, got ${args.length}`
          : `${name} expects ${min} to ${max} arguments, got ${args.length}`,
        nameToken.start,
        close.end,
      );
    state.usedFunctions.add(name);
    return node({
      type: 'call',
      name,
      args,
      start: nameToken.start,
      end: close.end,
    });
  };
  const parsePrimary = (): GridExpressionAst => {
    const token = next();
    switch (token.type) {
      case 'number': {
        const value = Number(token.text);
        if (!Number.isFinite(value))
          fail('num', 'Number is out of range', token.start, token.end);
        return node({
          type: 'number',
          value,
          start: token.start,
          end: token.end,
        });
      }
      case 'string':
        return node({
          type: 'string',
          value: token.text,
          start: token.start,
          end: token.end,
        });
      case 'quoted':
        return parseField(token);
      case 'ident': {
        const upper = token.text.toUpperCase();
        if (isOp(peek(), '(')) return parseCall(token);
        if (upper === 'TRUE' || upper === 'FALSE')
          return node({
            type: 'boolean',
            value: upper === 'TRUE',
            start: token.start,
            end: token.end,
          });
        if (upper === 'NULL')
          return node({ type: 'null', start: token.start, end: token.end });
        if (reservedWords.has(upper))
          fail(
            'syntax',
            `Expected a value but found ${upper}; quote a field with that name as [${token.text}]`,
            token.start,
            token.end,
          );
        return parseField(token);
      }
      case 'op':
        if (token.text === '(') {
          enter(token);
          const inner = parseOr();
          const close = next();
          if (!isOp(close, ')'))
            fail(
              'syntax',
              `Expected ")" but found ${describe(close)}`,
              close.start,
              close.end,
            );
          leave();
          // Same node, widened to include the parentheses for editor ranges.
          const grouped = Object.freeze({
            ...inner,
            start: token.start,
            end: close.end,
          });
          state.depth.set(grouped, state.depth.get(inner) ?? 1);
          return grouped;
        }
        return fail(
          'syntax',
          `Expected a value but found ${describe(token)}`,
          token.start,
          token.end,
        );
      default:
        return fail(
          'syntax',
          'Expression is incomplete',
          token.start,
          token.end,
        );
    }
  };

  const ast = parseOr();
  const rest = peek();
  if (rest.type !== 'eof') {
    if (isOp(rest, '('))
      fail('syntax', 'Only function names can be called', rest.start, rest.end);
    fail('syntax', `Unexpected ${describe(rest)}`, rest.start, rest.end);
  }
  return ast;
}

// ---------------------------------------------------------------------------
// Interpreter

class StepLimit extends Error {}

interface EvalContext {
  readonly text: string;
  readonly engine: EngineConfig;
  readonly read: (field: string) => unknown;
  steps: number;
}

const ownValue = (target: object, key: string): unknown =>
  Object.prototype.hasOwnProperty.call(target, key)
    ? (target as Record<string, unknown>)[key]
    : undefined;

/** Reads a declared field from own properties only: `a.b` walks own properties when `a.b` itself is not an own key. */
export function readOwnExpressionField(row: object, field: string): unknown {
  if (Object.prototype.hasOwnProperty.call(row, field))
    return ownValue(row, field);
  let current: unknown = row;
  for (const part of field.split('.')) {
    if (current === null || typeof current !== 'object') return undefined;
    current = ownValue(current, part);
  }
  return current;
}

function evaluateAst(
  ast: GridExpressionAst,
  ctx: EvalContext,
): GridExpressionValue {
  const { text } = ctx;
  const error = (
    code: GridExpressionErrorCode,
    message: string,
    at: GridExpressionAst,
  ) =>
    new GridExpressionErrorValue(
      diagnostic(text, code, message, at.start, at.end),
    );
  const toNumber = (
    value: GridExpressionValue,
    at: GridExpressionAst,
  ): number | GridExpressionErrorValue => {
    if (isGridExpressionError(value)) return value;
    if (typeof value === 'number') return value;
    if (value === null) return 0;
    if (typeof value === 'boolean') return value ? 1 : 0;
    const trimmed = value.trim();
    if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(trimmed))
      return Number(trimmed);
    return error(
      'type',
      `Expected a number but got text "${value.slice(0, 20)}"`,
      at,
    );
  };
  const toText = (value: GridExpressionScalar): string =>
    value === null
      ? ''
      : typeof value === 'boolean'
        ? value
          ? 'TRUE'
          : 'FALSE'
        : String(value);
  const toBoolean = (
    value: GridExpressionValue,
    at: GridExpressionAst,
  ): boolean | GridExpressionErrorValue => {
    if (isGridExpressionError(value)) return value;
    if (typeof value === 'boolean') return value;
    if (value === null) return false;
    if (typeof value === 'number') return value !== 0;
    return error('type', 'Expected TRUE or FALSE but got text', at);
  };
  const finite = (value: number, at: GridExpressionAst): GridExpressionValue =>
    Number.isFinite(value)
      ? Object.is(value, -0)
        ? 0
        : value
      : error('num', 'Result is out of range', at);
  const normalize = (
    raw: unknown,
    at: GridExpressionAst,
  ): GridExpressionValue => {
    if (raw === null || raw === undefined) return null;
    if (typeof raw === 'string' || typeof raw === 'boolean') return raw;
    if (typeof raw === 'number')
      return Number.isNaN(raw) ? null : finite(raw, at);
    if (typeof raw === 'bigint')
      return Number.isSafeInteger(Number(raw))
        ? Number(raw)
        : error('num', 'Integer is too large', at);
    if (raw instanceof GridExpressionErrorValue) return raw;
    if (raw instanceof Date) {
      try {
        const time = Date.prototype.getTime.call(raw);
        return Number.isNaN(time) ? null : time;
      } catch {
        return error('type', 'Unsupported date value', at);
      }
    }
    return error('type', 'Field holds a value that expressions cannot use', at);
  };
  const compare = (
    op: GridExpressionBinaryOp,
    a: GridExpressionScalar,
    b: GridExpressionScalar,
    at: GridExpressionAst,
  ): GridExpressionValue => {
    let left: GridExpressionScalar = a;
    let right: GridExpressionScalar = b;
    if (left === null && right !== null)
      left =
        typeof right === 'string' ? '' : typeof right === 'number' ? 0 : false;
    if (right === null && left !== null)
      right =
        typeof left === 'string' ? '' : typeof left === 'number' ? 0 : false;
    if (typeof left === 'boolean' && typeof right === 'number')
      left = left ? 1 : 0;
    if (typeof right === 'boolean' && typeof left === 'number')
      right = right ? 1 : 0;
    if (typeof left !== typeof right) {
      if (op === '=') return false;
      if (op === '<>') return true;
      return error('type', 'Cannot order text against a number', at);
    }
    const l = left;
    const r = right;
    switch (op) {
      case '=':
        return l === r;
      case '<>':
        return l !== r;
      case '<':
        return (l as number) < (r as number);
      case '>':
        return (l as number) > (r as number);
      case '<=':
        return (l as number) <= (r as number);
      default:
        return (l as number) >= (r as number);
    }
  };

  const evalNode = (node: GridExpressionAst): GridExpressionValue => {
    ctx.steps++;
    if (ctx.steps > ctx.engine.limits.maxSteps) throw new StepLimit();
    switch (node.type) {
      case 'number':
      case 'string':
      case 'boolean':
        return node.value;
      case 'null':
        return null;
      case 'field': {
        let raw: unknown;
        try {
          raw = ctx.read(node.name);
        } catch (thrown) {
          if (thrown instanceof StepLimit) throw thrown;
          return error(
            'read-error',
            `Could not read field "${node.name.slice(0, 60)}"`,
            node,
          );
        }
        return normalize(raw, node);
      }
      case 'unary': {
        const value = evalNode(node.operand);
        if (node.op === 'NOT') {
          const flag = toBoolean(value, node.operand);
          return isGridExpressionError(flag) ? flag : !flag;
        }
        const n = toNumber(value, node.operand);
        if (isGridExpressionError(n)) return n;
        return finite(node.op === '-' ? -n : n, node);
      }
      case 'logical': {
        const left = toBoolean(evalNode(node.left), node.left);
        if (isGridExpressionError(left)) return left;
        if (node.op === 'AND' ? !left : left) return left;
        return toBoolean(evalNode(node.right), node.right);
      }
      case 'binary': {
        const a = evalNode(node.left);
        if (isGridExpressionError(a)) return a;
        const b = evalNode(node.right);
        if (isGridExpressionError(b)) return b;
        if (node.op === '&') return toText(a) + toText(b);
        if (comparisonOps.has(node.op)) return compare(node.op, a, b, node);
        const x = toNumber(a, node.left);
        if (isGridExpressionError(x)) return x;
        const y = toNumber(b, node.right);
        if (isGridExpressionError(y)) return y;
        switch (node.op) {
          case '+':
            return finite(x + y, node);
          case '-':
            return finite(x - y, node);
          case '*':
            return finite(x * y, node);
          case '/':
            return y === 0
              ? error('div-zero', 'Division by zero', node)
              : finite(x / y, node);
          default:
            return finite(x ** y, node);
        }
      }
      case 'call':
        return callFunction(node);
    }
  };

  const numbers = (
    node: GridExpressionAst & { type: 'call' },
    skipBlank: boolean,
  ): number[] | GridExpressionErrorValue => {
    const out: number[] = [];
    for (const arg of node.args) {
      const value = evalNode(arg);
      if (isGridExpressionError(value)) return value;
      if (skipBlank && value === null) continue;
      const n = toNumber(value, arg);
      if (isGridExpressionError(n)) return n;
      out.push(n);
    }
    return out;
  };

  const callFunction = (
    node: GridExpressionAst & { type: 'call' },
  ): GridExpressionValue => {
    const args = node.args;
    const arg = (i: number): GridExpressionValue =>
      i < args.length ? evalNode(args[i] as GridExpressionAst) : null;
    const num = (i: number) => toNumber(arg(i), args[i] ?? node);
    const textArg = (i: number): string | GridExpressionErrorValue => {
      const value = arg(i);
      return isGridExpressionError(value) ? value : toText(value);
    };
    const intArg = (
      i: number,
      fallback: number,
    ): number | GridExpressionErrorValue => {
      if (i >= args.length) return fallback;
      const n = num(i);
      if (isGridExpressionError(n)) return n;
      return Number.isInteger(n) ? n : Math.trunc(n);
    };
    switch (node.name) {
      case 'IF': {
        const cond = toBoolean(arg(0), args[0] as GridExpressionAst);
        if (isGridExpressionError(cond)) return cond;
        return cond ? arg(1) : arg(2);
      }
      case 'IFERROR': {
        const value = arg(0);
        return isGridExpressionError(value) ? arg(1) : value;
      }
      case 'AND':
      case 'OR': {
        const isAnd = node.name === 'AND';
        for (let i = 0; i < args.length; i++) {
          const flag = toBoolean(arg(i), args[i] as GridExpressionAst);
          if (isGridExpressionError(flag)) return flag;
          if (isAnd ? !flag : flag) return flag;
        }
        return isAnd;
      }
      case 'COALESCE': {
        for (let i = 0; i < args.length; i++) {
          const value = arg(i);
          if (value !== null && value !== '') return value;
        }
        return null;
      }
      case 'ISBLANK': {
        const value = arg(0);
        return isGridExpressionError(value)
          ? value
          : value === null || value === '';
      }
      case 'ISERROR':
        return isGridExpressionError(arg(0));
      case 'ISNUMBER': {
        const value = arg(0);
        return isGridExpressionError(value) ? value : typeof value === 'number';
      }
      case 'ISTEXT': {
        const value = arg(0);
        return isGridExpressionError(value) ? value : typeof value === 'string';
      }
      case 'SUM':
      case 'AVERAGE':
      case 'MIN':
      case 'MAX': {
        const list = numbers(node, true);
        if (isGridExpressionError(list)) return list;
        if (node.name === 'SUM')
          return finite(
            list.reduce((a, b) => a + b, 0),
            node,
          );
        if (!list.length)
          return node.name === 'AVERAGE'
            ? error('div-zero', 'AVERAGE of no numbers', node)
            : null;
        if (node.name === 'AVERAGE')
          return finite(list.reduce((a, b) => a + b, 0) / list.length, node);
        return node.name === 'MIN' ? Math.min(...list) : Math.max(...list);
      }
      case 'ABS':
      case 'FLOOR':
      case 'CEILING':
      case 'SQRT': {
        const n = num(0);
        if (isGridExpressionError(n)) return n;
        if (node.name === 'ABS') return Math.abs(n);
        if (node.name === 'FLOOR') return finite(Math.floor(n), node);
        if (node.name === 'CEILING') return finite(Math.ceil(n), node);
        return n < 0
          ? error('num', 'SQRT of a negative number', node)
          : Math.sqrt(n);
      }
      case 'ROUND': {
        const n = num(0);
        if (isGridExpressionError(n)) return n;
        const digits = intArg(1, 0);
        if (isGridExpressionError(digits)) return digits;
        if (digits < -15 || digits > 15)
          return error('num', 'ROUND digits must be between -15 and 15', node);
        const factor = 10 ** digits;
        const scaled = Math.abs(n) * factor;
        const rounded = Math.round(scaled * (1 + Number.EPSILON)) / factor;
        return finite(Math.sign(n) * rounded, node);
      }
      case 'MOD': {
        const a = num(0);
        if (isGridExpressionError(a)) return a;
        const b = num(1);
        if (isGridExpressionError(b)) return b;
        if (b === 0) return error('div-zero', 'MOD by zero', node);
        return finite(a - b * Math.floor(a / b), node);
      }
      case 'LEN': {
        const t = textArg(0);
        return isGridExpressionError(t) ? t : [...t].length;
      }
      case 'UPPER':
      case 'LOWER':
      case 'TRIM': {
        const t = textArg(0);
        if (isGridExpressionError(t)) return t;
        if (node.name === 'UPPER') return t.toUpperCase();
        if (node.name === 'LOWER') return t.toLowerCase();
        return t.trim().replace(/\s+/gu, ' ');
      }
      case 'LEFT':
      case 'RIGHT': {
        const t = textArg(0);
        if (isGridExpressionError(t)) return t;
        const count = intArg(1, 1);
        if (isGridExpressionError(count)) return count;
        if (count < 0)
          return error('type', `${node.name} count cannot be negative`, node);
        const chars = [...t];
        return node.name === 'LEFT'
          ? chars.slice(0, count).join('')
          : chars.slice(Math.max(0, chars.length - count)).join('');
      }
      case 'MID': {
        const t = textArg(0);
        if (isGridExpressionError(t)) return t;
        const from = intArg(1, 1);
        if (isGridExpressionError(from)) return from;
        const count = intArg(2, 0);
        if (isGridExpressionError(count)) return count;
        if (from < 1 || count < 0)
          return error(
            'type',
            'MID needs a start of 1 or more and a count of 0 or more',
            node,
          );
        return [...t].slice(from - 1, from - 1 + count).join('');
      }
      case 'CONCAT': {
        let out = '';
        for (let i = 0; i < args.length; i++) {
          const t = textArg(i);
          if (isGridExpressionError(t)) return t;
          out += t;
        }
        return out;
      }
      default: {
        const fn = ctx.engine.custom.get(node.name);
        if (!fn)
          return error(
            'unknown-function',
            `Unknown function ${node.name}`,
            node,
          );
        const values: GridExpressionScalar[] = [];
        for (let i = 0; i < args.length; i++) {
          const value = arg(i);
          if (isGridExpressionError(value)) return value;
          values.push(value);
        }
        let result: unknown;
        try {
          result = fn.call(Object.freeze(values));
        } catch (thrown) {
          if (thrown instanceof StepLimit) throw thrown;
          return error('function-error', `Function ${node.name} failed`, node);
        }
        if (result instanceof GridExpressionErrorValue) return result;
        if (
          result === null ||
          typeof result === 'string' ||
          typeof result === 'boolean' ||
          typeof result === 'number'
        )
          return typeof result === 'number' ? finite(result, node) : result;
        return error(
          'function-error',
          `Function ${node.name} returned an unsupported value`,
          node,
        );
      }
    }
  };

  try {
    return evalNode(ast);
  } catch (thrown) {
    if (!(thrown instanceof StepLimit)) throw thrown;
    const max = ctx.engine.limits.maxSteps;
    return new GridExpressionErrorValue(
      diagnostic(
        text,
        'max-steps',
        `Evaluation stopped after maxSteps (${max}) steps`,
        ast.start,
        ast.end,
        { limit: 'maxSteps' },
      ),
    );
  }
}

// ---------------------------------------------------------------------------
// Public entry points

function compile(
  text: string,
  fields: readonly string[],
  engine: EngineConfig,
): GridExpressionParseResult {
  if (typeof text !== 'string')
    return {
      ok: false,
      error: diagnostic('', 'syntax', 'Expression must be text', 0, 0),
    };
  const max = engine.limits.maxLength;
  if (text.length > max)
    return {
      ok: false,
      error: diagnostic(
        text,
        'max-length',
        `Expression is ${text.length} characters long; maxLength is ${max}`,
        max,
        text.length,
        { limit: 'maxLength' },
      ),
    };
  const declared = new Map<string, string>();
  for (const field of fields)
    if (typeof field === 'string' && field && !isForbiddenExpressionName(field))
      declared.set(field.normalize('NFC'), field);
  try {
    const tokens = tokenize(text);
    if (tokens.length === 1)
      return {
        ok: false,
        error: diagnostic(
          text,
          'syntax',
          'Expression is empty',
          0,
          text.length,
        ),
      };
    const state: ParseState = {
      text,
      tokens,
      index: 0,
      nesting: 0,
      engine,
      fields: declared,
      usedFields: new Set(),
      usedFunctions: new Set(),
      depth: new WeakMap(),
    };
    const ast = parse(state);
    const usedFields = Object.freeze([...state.usedFields]);
    const usedFunctions = Object.freeze([...state.usedFunctions]);
    const expression: GridCompiledExpression = Object.freeze({
      source: text,
      ast,
      fields: usedFields,
      functions: usedFunctions,
      evaluate(
        row: object,
        getField?: (row: object, field: string) => unknown,
      ) {
        const read = getField ?? readOwnExpressionField;
        return evaluateAst(ast, {
          text,
          engine,
          read: (field) => read(row, field),
          steps: 0,
        });
      },
    });
    return { ok: true, expression };
  } catch (thrown) {
    if (thrown instanceof ParseFailure)
      return { ok: false, error: thrown.diagnostic };
    throw thrown;
  }
}

/**
 * Parses `text` against the declared `fields` and the function allowlist.
 * Never throws for bad expression text: problems come back as a diagnostic
 * with a code, a message and the position. Invalid options throw GridConfigError.
 */
export function parseExpression(
  text: string,
  options: GridExpressionParseOptions,
): GridExpressionParseResult {
  return compile(text, options.fields, resolveEngine(options));
}

/** A reusable engine with validated options. */
export interface GridExpressionEngine {
  readonly limits: Readonly<GridExpressionLimits>;
  readonly allowedFunctions: readonly string[];
  parse(text: string, fields: readonly string[]): GridExpressionParseResult;
}

export function createExpressionEngine(
  options: GridExpressionEngineOptions = {},
): GridExpressionEngine {
  const engine = resolveEngine(options);
  return Object.freeze({
    limits: engine.limits,
    allowedFunctions: Object.freeze([...engine.allowed]),
    parse: (text: string, fields: readonly string[]) =>
      compile(text, fields, engine),
  });
}

// ---------------------------------------------------------------------------
// Computed columns

export interface GridExpressionColumnDef {
  readonly id: string;
  readonly expression: string;
}

export interface GridExpressionColumnError {
  readonly columnId: string;
  readonly expression: string;
  readonly error: GridExpressionDiagnostic;
}

export interface GridExpressionColumnsOptions<TRow extends object> {
  readonly columns: readonly GridExpressionColumnDef[];
  /** Declared non-expression fields identifiers may name. Expression column ids are always declared too. */
  readonly fields: readonly string[];
  readonly expressionEngine?: GridExpressionEngineOptions;
  /** Reads a declared non-expression field. Defaults to own properties of the row. */
  readonly getFieldValue?: (row: TRow, field: string) => unknown;
  /** Parse, cycle and step-limit errors, once per column and code. */
  readonly onExpressionError?: (error: GridExpressionColumnError) => void;
}

export interface GridExpressionColumns<TRow extends object> {
  /** Value of a column for one row. Expression columns may return a GridExpressionErrorValue. */
  getValue(row: TRow, columnId: string): unknown;
  /** Evaluates several expression columns for one row, each dependency once. */
  computeRow(row: TRow, columnIds: readonly string[]): Record<string, unknown>;
  /** Expression columns to refresh when the given fields or columns change, in dependency order. */
  getDependents(changed: readonly string[]): readonly string[];
  /** The compile or cycle error of a column, if any. */
  getError(columnId: string): GridExpressionDiagnostic | undefined;
  getErrors(): readonly GridExpressionColumnError[];
  getExpression(columnId: string): GridCompiledExpression | undefined;
  isExpressionColumn(columnId: string): boolean;
}

/**
 * Expression columns on top of the declared-dependency computed columns
 * (A03-F14). Identifiers resolve to declared fields and to other expression
 * columns; references between expression columns are checked for cycles, and
 * every column in a cycle evaluates to a `#CYCLE!` error value instead of
 * throwing, so the rest of the grid keeps working.
 */
export function createExpressionColumns<TRow extends object>(
  options: GridExpressionColumnsOptions<TRow>,
): GridExpressionColumns<TRow> {
  const engine = resolveEngine(options.expressionEngine);
  const ids = new Set<string>();
  options.columns.forEach((column, index) => {
    if (!column || typeof column.id !== 'string' || !column.id)
      throw new GridConfigError(`columns[${index}].id`, 'expected a column id');
    if (ids.has(column.id))
      throw new GridConfigError(
        `columns[${index}].id`,
        `duplicate "${column.id}"`,
      );
    if (typeof column.expression !== 'string')
      throw new GridConfigError(
        `columns[${index}].expression`,
        'expected a string',
      );
    ids.add(column.id);
  });
  const sourceFields = options.fields.filter((field) => !ids.has(field));
  const declared = [...sourceFields, ...ids];
  const compiled = new Map<string, GridCompiledExpression>();
  const errors = new Map<string, GridExpressionDiagnostic>();
  const reported = new Set<string>();
  const sources = new Map<string, string>();
  const report = (columnId: string, error: GridExpressionDiagnostic) => {
    const key = `${error.code}\u0000${columnId}`;
    if (reported.has(key)) return;
    reported.add(key);
    options.onExpressionError?.(
      Object.freeze({
        columnId,
        expression: sources.get(columnId) ?? '',
        error,
      }),
    );
  };
  for (const column of options.columns) {
    sources.set(column.id, column.expression);
    const result = compile(column.expression, declared, engine);
    if (result.ok) compiled.set(column.id, result.expression);
    else
      errors.set(
        column.id,
        Object.freeze({ ...result.error, columnId: column.id }),
      );
  }
  // Cycle detection over expression-to-expression references (iterative DFS).
  const references = (id: string) =>
    (compiled.get(id)?.fields ?? []).filter((field) => compiled.has(field));
  const color = new Map<string, 1 | 2>();
  for (const root of compiled.keys()) {
    if (color.has(root)) continue;
    const stack: { id: string; next: number }[] = [{ id: root, next: 0 }];
    color.set(root, 1);
    while (stack.length) {
      const frame = stack[stack.length - 1] as { id: string; next: number };
      const deps = references(frame.id);
      if (frame.next >= deps.length) {
        color.set(frame.id, 2);
        stack.pop();
        continue;
      }
      const dep = deps[frame.next++] as string;
      if (color.get(dep) === 1) {
        const path = stack.map((f) => f.id);
        const cycle = [...path.slice(path.indexOf(dep)), dep];
        for (let i = 0; i < cycle.length - 1; i++) {
          const id = cycle[i] as string;
          const target = cycle[i + 1] as string;
          if (errors.has(id)) continue;
          const expression = compiled.get(id) as GridCompiledExpression;
          const at = findField(expression.ast, target) ?? expression.ast;
          errors.set(
            id,
            diagnostic(
              expression.source,
              'cycle',
              `Circular reference: ${cycle.join(' -> ')}`,
              at.start,
              at.end,
              { columnId: id },
            ),
          );
        }
      } else if (!color.has(dep)) {
        color.set(dep, 1);
        stack.push({ id: dep, next: 0 });
      }
    }
  }
  for (const [columnId, error] of errors) report(columnId, error);
  const errorValues = new Map<string, GridExpressionErrorValue>();
  for (const [columnId, error] of errors)
    errorValues.set(columnId, new GridExpressionErrorValue(error));
  const readField =
    options.getFieldValue ??
    ((row: TRow, field: string) => readOwnExpressionField(row, field));
  const computed: ComputedColumns<TRow> = createComputedColumns<TRow>({
    sourceColumnIds: sourceFields,
    getSourceValue: readField,
    columns: options.columns.map((column) => {
      const failed = errorValues.get(column.id);
      if (failed)
        return { id: column.id, dependsOn: [], valueGetter: () => failed };
      const expression = compiled.get(column.id) as GridCompiledExpression;
      return {
        id: column.id,
        dependsOn: expression.fields,
        valueGetter: ({ data, getValue }) => {
          const value = expression.evaluate(data, (_row, field) =>
            getValue(field),
          );
          if (
            !isGridExpressionError(value) ||
            value.diagnostic.columnId !== undefined
          )
            return value;
          // Tag errors with the column that produced them; references keep the origin.
          const tagged = new GridExpressionErrorValue({
            ...value.diagnostic,
            columnId: column.id,
          });
          if (tagged.code === 'max-steps') report(column.id, tagged.diagnostic);
          return tagged;
        },
      };
    }),
  });
  return Object.freeze({
    getValue: (row: TRow, columnId: string) =>
      ids.has(columnId)
        ? computed.getValue(row, columnId)
        : readField(row, columnId),
    computeRow: (row: TRow, columnIds: readonly string[]) =>
      computed.computeRow(row, columnIds),
    getDependents: (changed: readonly string[]) =>
      computed.getDependents(changed),
    getError: (columnId: string) => errors.get(columnId),
    getErrors: () =>
      Object.freeze(
        [...errors].map(([columnId, error]) =>
          Object.freeze({
            columnId,
            expression: sources.get(columnId) ?? '',
            error,
          }),
        ),
      ),
    getExpression: (columnId: string) => compiled.get(columnId),
    isExpressionColumn: (columnId: string) => ids.has(columnId),
  });
}

function findField(
  ast: GridExpressionAst,
  name: string,
): GridExpressionAst | undefined {
  const stack: GridExpressionAst[] = [ast];
  while (stack.length) {
    const node = stack.pop() as GridExpressionAst;
    if (node.type === 'field' && node.name === name) return node;
    const children = gridExpressionAstChildren(node);
    for (let i = children.length - 1; i >= 0; i--)
      stack.push(children[i] as GridExpressionAst);
  }
  return undefined;
}
