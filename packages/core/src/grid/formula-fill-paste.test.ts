import { describe, expect, it } from 'vitest';
import {
  fillFormulaDown,
  pasteFormula,
  translateFormula,
} from './formula-fill-paste.js';

describe('formula fill and paste', () => {
  it('translates relative references only', () => {
    expect(translateFormula('=A1+$B$2+C$3', 2, 1)).toBe('=B3+$B$2+D$3');
  });
  it('fills down', () => {
    expect(fillFormulaDown('=A1*2', 2)).toEqual(['=A2*2', '=A3*2']);
  });
  it('pastes by mode', () => {
    expect(pasteFormula('=A1', 5, 'values', 1, 0)).toEqual({ value: 5 });
    expect(pasteFormula('=A1', 5, 'formulas', 1, 0)).toEqual({
      formula: '=A2',
    });
    expect(pasteFormula('=A1', 5, 'both', 1, 0)).toEqual({
      formula: '=A2',
      value: 5,
    });
  });
});
