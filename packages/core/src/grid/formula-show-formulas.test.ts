import { describe, expect, it } from 'vitest';
import {
  createShowFormulasMode,
  showFormulasDisplay,
} from './formula-show-formulas.js';

describe('show formulas', () => {
  it('shows stored formulas in local syntax', () => {
    expect(
      showFormulasDisplay({ formula: '=SUM(1,2)', value: 3 }, true, (f) =>
        f.replace(',', ';'),
      ),
    ).toBe('=SUM(1;2)');
    expect(showFormulasDisplay({ formula: '=SUM(1,2)', value: 3 }, false)).toBe(
      '3',
    );
    expect(showFormulasDisplay({ value: 7 }, true)).toBe('7');
  });
  it('restores widths when turned off', () => {
    const m = createShowFormulasMode({ a: 80 });
    expect(m.toggle(() => 200)).toEqual({ a: 200 });
    expect(m.toggle(() => 200)).toEqual({ a: 80 });
  });
});
