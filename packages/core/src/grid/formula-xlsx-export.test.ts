import { describe, expect, it } from 'vitest';
import { exportFormulaCells, toXlsxFormula } from './formula-xlsx-export.js';

describe('xlsx formula export', () => {
  it('uses standard syntax and A1 ranges', () => {
    expect(toXlsxFormula('=SUM(A1;B1)', {}, 2)).toBe('SUM(A1,B1)');
    expect(toXlsxFormula('=SUM([qty])', { qty: 'C' }, 10)).toBe('SUM(C2:C10)');
  });
  it('keeps cached values and warns on unsupported functions', () => {
    const r = exportFormulaCells(
      [
        { address: 'A1', formula: '=SUM(1,2)', value: 3 },
        { address: 'A2', formula: '=MYFN(1)', value: 0 },
      ],
      new Set(['SUM']),
    );
    expect(r.cells[0]).toEqual({ address: 'A1', f: 'SUM(1,2)', v: 3 });
    expect(r.warnings).toEqual([
      { address: 'A2', message: 'Unsupported: MYFN' },
    ]);
  });
});
