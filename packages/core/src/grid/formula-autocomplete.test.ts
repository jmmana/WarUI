import { describe, expect, it } from 'vitest';
import { signatureAtCaret, suggestFunctions } from './formula-autocomplete.js';

const fns = ['SUM', 'SUMIF', 'ASUM', 'AVERAGE'].map((name) => ({
  name,
  description: '',
  params: [],
}));
describe('formula autocomplete', () => {
  it('ranks prefix first then usage', () => {
    expect(
      suggestFunctions(fns, 'su', { SUMIF: 5 }).map((f) => f.name),
    ).toEqual(['SUMIF', 'SUM', 'ASUM']);
    expect(suggestFunctions(fns, '')).toEqual([]);
  });
  it('finds the argument at the caret in nested calls', () => {
    const f = '=IF(A1,SUM(1,2),3)';
    expect(signatureAtCaret(f, f.indexOf('2') + 1)).toEqual({
      fn: 'SUM',
      argIndex: 1,
    });
    expect(signatureAtCaret(f, f.length - 1)).toEqual({
      fn: 'IF',
      argIndex: 2,
    });
    expect(signatureAtCaret('=A1', 3)).toBeUndefined();
  });
});
