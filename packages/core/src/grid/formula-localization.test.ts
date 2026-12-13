import { describe, expect, it } from 'vitest';
import {
  formulaToCanonical,
  formulaToLocalized,
  registerFormulaLanguage,
} from './formula-localization.js';

describe('formula localization', () => {
  registerFormulaLanguage('es', {
    separator: ';',
    names: { SUM: 'SUMA', IF: 'SI' },
  });
  it('round-trips losslessly', () => {
    const c = '=IF(A1>1,SUM(A1,B1),AVERAGE(A1,B1))';
    const l = formulaToLocalized(c, 'es');
    expect(l).toBe('=SI(A1>1;SUMA(A1;B1);AVERAGE(A1;B1))');
    expect(formulaToCanonical(l, 'es')).toBe(c);
  });
  it('falls back to canonical for unknown locales', () => {
    expect(formulaToLocalized('=SUM(A1,B1)', 'xx')).toBe('=SUM(A1,B1)');
  });
});
