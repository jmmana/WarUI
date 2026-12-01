import { GridConfigError } from './create-grid.js';

export const defaultMaxFormulaLength = 2000;
export const defaultMaxAstDepth = 32;
/** Hard cap on maxAstDepth so the recursive parser cannot overflow the stack. */
export const absoluteMaxAstDepth = 200;

/** Functions the engine knows by name. Anything else is reported as #NAME?. */
export const formulaFunctionNames: readonly string[] = [
  'SUM',
  'AVERAGE',
  'MIN',
  'MAX',
  'COUNT',
  'ABS',
  'ROUND',
  'IF',
  'AND',
  'OR',
  'NOT',
  'CONCAT',
  'LEN',
  'IFERROR',
  'ISERROR',
  'NA',
  'INTERSECT',
];

export type FormulaBinaryOp =
  '+' | '-' | '*' | '/' | '^' | '&' | '=' | '<>' | '<' | '>' | '<=' | '>=';

/** Syntax tree of a formula. Pure data: nothing in it is ever resolved to a JS object. */
export type FormulaAst =
  | { readonly type: 'number'; readonly value: number }
  | { readonly type: 'string'; readonly value: string }
  | { readonly type: 'boolean'; readonly value: boolean }
  | { readonly type: 'ref'; readonly ref: string }
  | { readonly type: 'range'; readonly from: string; readonly to: string }
  | { readonly type: 'name'; readonly name: string; readonly start: number }
  | {
      readonly type: 'unary';
      readonly op: '+' | '-';
      readonly operand: FormulaAst;
    }
  | { readonly type: 'percent'; readonly operand: FormulaAst }
  | {
      readonly type: 'binary';
      readonly op: FormulaBinaryOp;
      readonly left: FormulaAst;
      readonly right: FormulaAst;
    }
  | {
      readonly type: 'call';
      readonly name: string;
      readonly args: readonly FormulaAst[];
      readonly start: number;
    };

export type FormulaTokenType = 'number' | 'string' | 'ident' | 'ref' | 'op';

export interface FormulaToken {
  readonly type: FormulaTokenType;
  /** Source text. For strings it is the decoded content. */
  readonly text: string;
  /** Character offset in the formula text. */
  readonly start: number;
}

export type FormulaErrorCode = '#ERROR!' | '#NAME?';

export interface FormulaSyntaxError {
  readonly code: FormulaErrorCode;
  readonly message: string;
  /** Character offset of the problem. */
  readonly offset: number;
}

export type FormulaParseResult =
  | { readonly ok: true; readonly ast: FormulaAst }
  | { readonly ok: false; readonly error: FormulaSyntaxError };

export interface FormulaValidation {
  readonly valid: boolean;
  readonly error?: FormulaSyntaxError;
}

export interface FormulaTokenResult {
  readonly tokens: readonly FormulaToken[];
  readonly error?: FormulaSyntaxError;
}

export interface FormulaEngineOptions {
  readonly formulas?: {
    readonly maxFormulaLength?: number;
    readonly maxAstDepth?: number;
  };
}

export interface FormulaEngine {
  readonly maxFormulaLength: number;
  readonly maxAstDepth: number;
  /** Tokenizes and parses. Never throws for any string input. */
  parse(text: string): FormulaParseResult;
  /** Parses and checks that every function and name is known. */
  validate(text: string): FormulaValidation;
  /** Token stream, with the error that stopped tokenizing if any. */
  tokenize(text: string): FormulaTokenResult;
}

class FormulaParseError extends Error {
  override name = 'FormulaParseError';
  constructor(
    readonly code: FormulaErrorCode,
    message: string,
    readonly offset: number,
  ) {
    super(message);
  }
}

const numberRe = /(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/y;
const identRe = /[\p{L}_$][\p{L}\p{N}_$]*/uy;
const refRe = /^\$?[A-Za-z]{1,3}\$?\d+$/;
const singleOps = '+-*/^&%(),:=<>';

/** Hand-written tokenizer. Full-width ASCII variants are normalized outside string literals. */
function lex(text: string, out: FormulaToken[]): void {
  const n = text.replace(/[\uFF01-\uFF5E]/g, (c) =>
    String.fromCharCode(c.charCodeAt(0) - 0xfee0),
  );
  let i = n.startsWith('=') ? 1 : 0;
  while (i < n.length) {
    const ch = n.charAt(i);
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '"') {
      let j = i + 1;
      let value = '';
      for (;;) {
        if (j >= n.length)
          throw new FormulaParseError('#ERROR!', 'Unterminated string', i);
        if (n.charAt(j) === '"') {
          if (n.charAt(j + 1) === '"') {
            value += '"';
            j += 2;
            continue;
          }
          break;
        }
        value += text.charAt(j);
        j++;
      }
      out.push({ type: 'string', text: value, start: i });
      i = j + 1;
      continue;
    }
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(n.charAt(i + 1)))) {
      numberRe.lastIndex = i;
      const m = numberRe.exec(n);
      if (m) {
        out.push({ type: 'number', text: m[0], start: i });
        i += m[0].length;
        continue;
      }
    }
    identRe.lastIndex = i;
    const id = identRe.exec(n);
    if (id) {
      const word = id[0];
      const call = /^\s*\(/.test(n.slice(i + word.length));
      const isRef = !call && refRe.test(word);
      out.push({
        type: isRef ? 'ref' : 'ident',
        text: isRef ? word.replace(/\$/g, '').toUpperCase() : word,
        start: i,
      });
      i += word.length;
      continue;
    }
    const two = n.slice(i, i + 2);
    if (two === '<=' || two === '>=' || two === '<>') {
      out.push({ type: 'op', text: two, start: i });
      i += 2;
      continue;
    }
    if (singleOps.includes(ch)) {
      out.push({ type: 'op', text: ch, start: i });
      i++;
      continue;
    }
    if (ch === '.')
      throw new FormulaParseError(
        '#NAME?',
        'Property access is not supported',
        i,
      );
    throw new FormulaParseError('#ERROR!', `Unexpected character "${ch}"`, i);
  }
}

/** Direct children of a node, in source order. */
export function formulaAstChildren(ast: FormulaAst): readonly FormulaAst[] {
  switch (ast.type) {
    case 'unary':
    case 'percent':
      return [ast.operand];
    case 'binary':
      return [ast.left, ast.right];
    case 'call':
      return ast.args;
    default:
      return [];
  }
}

function astDepth(root: FormulaAst): number {
  let max = 0;
  const stack: [FormulaAst, number][] = [[root, 1]];
  for (;;) {
    const entry = stack.pop();
    if (!entry) return max;
    max = Math.max(max, entry[1]);
    for (const child of formulaAstChildren(entry[0]))
      stack.push([child, entry[1] + 1]);
  }
}

function parseTokens(
  tokens: readonly FormulaToken[],
  length: number,
  maxDepth: number,
): FormulaAst {
  let pos = 0;
  let depth = 0;
  const here = () => tokens[pos]?.start ?? length;
  const fail = (message: string, offset = here()): never => {
    throw new FormulaParseError('#ERROR!', message, offset);
  };
  const isOp = (value: string, at = pos) => {
    const t = tokens[at];
    return t?.type === 'op' && t.text === value;
  };
  const expect = (value: string) => {
    if (!isOp(value)) fail(`Expected "${value}"`);
    pos++;
  };
  const level =
    (ops: readonly string[], next: () => FormulaAst) => (): FormulaAst => {
      let left = next();
      for (;;) {
        const t = tokens[pos];
        if (t?.type !== 'op' || !ops.includes(t.text)) return left;
        pos++;
        left = {
          type: 'binary',
          op: t.text as FormulaBinaryOp,
          left,
          right: next(),
        };
      }
    };
  const nest = <T>(run: () => T): T => {
    if (++depth > maxDepth) fail('Formula is too complex');
    const result = run();
    depth--;
    return result;
  };
  const primary = (): FormulaAst => {
    const t = tokens[pos];
    if (!t) return fail('Unexpected end of formula');
    pos++;
    if (t.type === 'number') return { type: 'number', value: Number(t.text) };
    if (t.type === 'string') return { type: 'string', value: t.text };
    if (t.type === 'ref') {
      const to = tokens[pos + 1];
      if (isOp(':') && to?.type === 'ref') {
        pos += 2;
        return { type: 'range', from: t.text, to: to.text };
      }
      return { type: 'ref', ref: t.text };
    }
    if (t.type === 'ident') {
      const upper = t.text.toUpperCase();
      if (isOp('(')) {
        pos++;
        const args: FormulaAst[] = [];
        if (!isOp(')')) {
          for (;;) {
            args.push(expr());
            if (isOp(',')) pos++;
            else break;
          }
        }
        expect(')');
        return { type: 'call', name: upper, args, start: t.start };
      }
      if (upper === 'TRUE') return { type: 'boolean', value: true };
      if (upper === 'FALSE') return { type: 'boolean', value: false };
      return { type: 'name', name: t.text, start: t.start };
    }
    if (t.text === '(') {
      const inner = expr();
      expect(')');
      return inner;
    }
    return fail(`Unexpected "${t.text}"`, t.start);
  };
  const postfix = (): FormulaAst => {
    let node = primary();
    while (isOp('%')) {
      pos++;
      node = { type: 'percent', operand: node };
    }
    return node;
  };
  // Unary minus binds tighter than ^, as in spreadsheets: -2^2 is (-2)^2.
  const unary = (): FormulaAst => {
    const t = tokens[pos];
    if (t?.type === 'op' && (t.text === '-' || t.text === '+')) {
      pos++;
      const operand = nest(unary);
      return { type: 'unary', op: t.text, operand };
    }
    return postfix();
  };
  const power = level(['^'], unary);
  const term = level(['*', '/'], power);
  const additive = level(['+', '-'], term);
  const concat = level(['&'], additive);
  const comparison = level(['=', '<>', '<', '>', '<=', '>='], concat);
  function expr(): FormulaAst {
    return nest(comparison);
  }
  const ast = expr();
  if (pos < tokens.length) fail(`Unexpected "${tokens[pos]?.text ?? ''}"`);
  return ast;
}

function limit(
  name: string,
  value: number | undefined,
  fallback: number,
  max: number,
) {
  if (value === undefined) return fallback;
  if (!Number.isSafeInteger(value) || value < 1 || value > max)
    throw new GridConfigError(
      `formulas.${name}`,
      `expected an integer from 1 to ${max}`,
    );
  return value;
}

const toError = (e: unknown): FormulaSyntaxError => {
  if (e instanceof FormulaParseError)
    return { code: e.code, message: e.message, offset: e.offset };
  throw e;
};

/**
 * Safe formula engine. A hand-written recursive-descent parser builds an AST.
 * Nothing is evaluated as JavaScript, so it works under a strict CSP.
 */
export function createFormulaEngine(
  options: FormulaEngineOptions = {},
): FormulaEngine {
  const maxFormulaLength = limit(
    'maxFormulaLength',
    options.formulas?.maxFormulaLength,
    defaultMaxFormulaLength,
    1_000_000,
  );
  const maxAstDepth = limit(
    'maxAstDepth',
    options.formulas?.maxAstDepth,
    defaultMaxAstDepth,
    absoluteMaxAstDepth,
  );
  const tooLong = (): FormulaSyntaxError => ({
    code: '#ERROR!',
    message: `Formula is too long (maximum ${maxFormulaLength} characters)`,
    offset: maxFormulaLength,
  });
  const known = new Set(formulaFunctionNames);

  const engine: FormulaEngine = {
    maxFormulaLength,
    maxAstDepth,
    tokenize(text) {
      const tokens: FormulaToken[] = [];
      if (typeof text !== 'string')
        return {
          tokens,
          error: toError(new FormulaParseError('#ERROR!', 'Expected text', 0)),
        };
      if (text.length > maxFormulaLength) return { tokens, error: tooLong() };
      try {
        lex(text, tokens);
        return { tokens };
      } catch (e) {
        return { tokens, error: toError(e) };
      }
    },
    parse(text) {
      if (typeof text !== 'string')
        return {
          ok: false,
          error: { code: '#ERROR!', message: 'Expected text', offset: 0 },
        };
      if (text.length > maxFormulaLength)
        return { ok: false, error: tooLong() };
      try {
        const tokens: FormulaToken[] = [];
        lex(text, tokens);
        if (!tokens.length)
          throw new FormulaParseError(
            '#ERROR!',
            'Formula is empty',
            text.length,
          );
        const ast = parseTokens(tokens, text.length, maxAstDepth);
        if (astDepth(ast) > maxAstDepth)
          throw new FormulaParseError('#ERROR!', 'Formula is too complex', 0);
        return { ok: true, ast };
      } catch (e) {
        return { ok: false, error: toError(e) };
      }
    },
    validate(text) {
      const result = engine.parse(text);
      if (!result.ok) return { valid: false, error: result.error };
      const stack: FormulaAst[] = [result.ast];
      for (;;) {
        const node = stack.pop();
        if (!node) return { valid: true };
        if (node.type === 'call' && !known.has(node.name))
          return {
            valid: false,
            error: {
              code: '#NAME?',
              message: `Unknown function ${node.name}`,
              offset: node.start,
            },
          };
        if (node.type === 'name')
          return {
            valid: false,
            error: {
              code: '#NAME?',
              message: `Unknown name ${node.name}`,
              offset: node.start,
            },
          };
        stack.push(...formulaAstChildren(node));
      }
    },
  };
  return engine;
}
