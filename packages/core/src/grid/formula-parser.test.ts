// @vitest-environment node
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { GridConfigError } from './create-grid.js';
import {
  createFormulaEngine,
  formulaAstChildren,
  type FormulaAst,
} from './formula-parser.js';

const engine = createFormulaEngine();
const ast = (text: string, e = engine): FormulaAst => {
  const r = e.parse(text);
  if (!r.ok) throw new Error(r.error.message);
  return r.ast;
};

it('parses a mixed formula into an AST', () => {
  const tree = ast('=SUM(A1:A3)*2+IF(B1>0,1,-1)');
  expect(tree).toMatchObject({ type: 'binary', op: '+' });
  if (tree.type !== 'binary') return;
  expect(tree.left).toMatchObject({ type: 'binary', op: '*' });
  expect(tree.right).toMatchObject({ type: 'call', name: 'IF' });
  expect(formulaAstChildren(tree.right)).toHaveLength(3);
  expect(engine.validate('=SUM(A1:A3)*2+IF(B1>0,1,-1)')).toEqual({
    valid: true,
  });
});

it('binds unary minus tighter than the exponent and supports percent', () => {
  expect(ast('=-2^2')).toMatchObject({
    type: 'binary',
    op: '^',
    left: { type: 'unary', op: '-' },
  });
  expect(ast('=50%')).toMatchObject({ type: 'percent' });
  expect(ast('=1+2*3')).toMatchObject({ op: '+' });
});

it('handles escaped quotes, unicode identifiers and full-width operators', () => {
  expect(ast('="say ""hi"""')).toEqual({ type: 'string', value: 'say "hi"' });
  expect(ast('=Größe+1')).toMatchObject({
    type: 'binary',
    left: { type: 'name', name: 'Größe' },
  });
  expect(engine.validate('=Größe+1').error?.code).toBe('#NAME?');
  expect(ast('＝１＋２')).toMatchObject({ type: 'binary', op: '+' });
  expect(ast('="＋"')).toEqual({ type: 'string', value: '＋' });
});

it('never resolves property access or prototype names', () => {
  const r = engine.parse("=constructor.constructor('alert(1)')()");
  expect(r.ok).toBe(false);
  if (!r.ok) {
    expect(r.error.code).toBe('#NAME?');
    expect(r.error.offset).toBe(12);
  }
  expect(engine.validate('=constructor').error?.code).toBe('#NAME?');
  expect(engine.validate('=__proto__(1)').error?.code).toBe('#NAME?');
});

it('reports offsets for syntax errors', () => {
  const r = engine.parse('=1+*2');
  expect(r).toMatchObject({ ok: false, error: { offset: 3 } });
  expect(engine.parse('="abc')).toMatchObject({
    ok: false,
    error: { offset: 1 },
  });
  expect(engine.parse('=(1+2')).toMatchObject({ ok: false });
  expect(engine.parse('=')).toMatchObject({ ok: false });
});

it('rejects deep nesting and long text without overflowing the stack', () => {
  const big = createFormulaEngine({ formulas: { maxFormulaLength: 100000 } });
  const deep = `=${'('.repeat(10000)}1${')'.repeat(10000)}`;
  const r = big.parse(deep);
  expect(r.ok).toBe(false);
  if (!r.ok) expect(r.error.message).toContain('too complex');
  const chain = createFormulaEngine({ formulas: { maxAstDepth: 5 } });
  expect(chain.parse('=1+1+1+1+1+1+1+1').ok).toBe(false);
  const long = engine.parse(`=${'1'.repeat(3000)}`);
  expect(long.ok).toBe(false);
  expect(() => createFormulaEngine({ formulas: { maxAstDepth: 0 } })).toThrow(
    GridConfigError,
  );
});

it('never throws on random input', () => {
  let seed = 7;
  const alphabet = '=()+-*/^&%,:<>"A1B2 .\u00e9\uff0b$SUM';
  for (let i = 0; i < 2000; i++) {
    let text = '';
    const length = 1 + (seed % 30);
    for (let j = 0; j < length; j++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      text += alphabet.charAt(seed % alphabet.length);
    }
    expect(() => engine.validate(text)).not.toThrow();
    expect(() => engine.tokenize(text)).not.toThrow();
  }
});

it('contains no dynamic code execution', () => {
  const source = readFileSync(
    new URL('./formula-parser.ts', import.meta.url),
    'utf8',
  );
  expect(source).not.toMatch(/\beval\s*\(/);
  expect(source).not.toMatch(/new\s+Function/);
  expect(source).not.toMatch(/set(?:Timeout|Interval)\(\s*['"`]/);
});
