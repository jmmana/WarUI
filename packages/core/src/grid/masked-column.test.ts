import { describe, expect, it } from 'vitest';
import { createGridMaskReveal, maskGridValue } from './masked-column.js';

describe('masked column', () => {
  it('masks with a visible tail', () => {
    expect(maskGridValue('4111111111111111', '*', 4)).toBe('************1111');
    expect(maskGridValue('abc')).toBe('•••');
  });
  it('reveals temporarily and gates by permission', () => {
    let t = 0;
    const r = createGridMaskReveal(
      1000,
      (id) => id !== 'locked',
      () => t,
    );
    expect(r.reveal('a')).toBe(true);
    expect(r.isRevealed('a')).toBe(true);
    t = 1500;
    expect(r.isRevealed('a')).toBe(false);
    expect(r.reveal('locked')).toBe(false);
  });
});
