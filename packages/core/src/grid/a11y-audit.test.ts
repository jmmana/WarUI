import { describe, expect, it } from 'vitest';
import { auditGridA11y, gridContrastRatio } from './a11y-audit.js';

describe('a11y audit', () => {
  it('computes known contrast', () => {
    expect(gridContrastRatio(0x000000, 0xffffff)).toBeCloseTo(21, 0);
    expect(gridContrastRatio(0x777777, 0x777777)).toBeCloseTo(1, 5);
  });
  it('flags unnamed and unfocusable controls', () => {
    expect(
      auditGridA11y([
        { role: 'button' },
        { role: 'button', name: 'x', tabIndex: -1 },
        { role: 'row' },
      ]).map((i) => i.rule),
    ).toEqual(['name-required', 'not-focusable']);
  });
});
