import { describe, expect, it } from 'vitest';
import {
  gridArrowToLogical,
  gridDenormalizeScrollLeft,
  gridNormalizeScrollLeft,
  gridVisibleColumns,
} from './rtl-scroll.js';

describe('rtl scroll', () => {
  it('normalizes in every engine model', () => {
    expect(gridNormalizeScrollLeft(-120, 500, 'rtl', 'negative')).toBe(120);
    expect(gridNormalizeScrollLeft(380, 500, 'rtl', 'reverse')).toBe(120);
    expect(gridNormalizeScrollLeft(120, 500, 'rtl', 'default')).toBe(120);
    expect(gridNormalizeScrollLeft(77, 500, 'ltr')).toBe(77);
  });
  it('round trips and survives direction toggles', () => {
    for (const m of ['negative', 'reverse', 'default'] as const) {
      expect(
        gridNormalizeScrollLeft(
          gridDenormalizeScrollLeft(200, 500, 'rtl', m),
          500,
          'rtl',
          m,
        ),
      ).toBe(200);
    }
  });
  it('arrow semantics flip in RTL', () => {
    expect(gridArrowToLogical('ArrowRight', 'ltr')).toBe('forward');
    expect(gridArrowToLogical('ArrowRight', 'rtl')).toBe('backward');
  });
  it('visible columns match offsets', () => {
    expect(gridVisibleColumns([100, 100, 100, 100], 150, 200)).toEqual({
      first: 1,
      last: 3,
    });
  });
});
