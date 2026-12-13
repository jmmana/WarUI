import { describe, expect, it } from 'vitest';
import { createGridCategoryPalette } from './category-colors.js';

describe('category palette', () => {
  it('is stable and scoped', () => {
    const p = createGridCategoryPalette(['c0', 'c1']);
    expect(p.getColor('a')).toBe('c0');
    expect(p.getColor('b')).toBe('c1');
    expect(p.getColor('a')).toBe('c0');
    expect(p.getColor('c')).toBe('c0');
    expect(p.getColor('b', 'other')).toBe('c0');
  });
  it('resets', () => {
    const p = createGridCategoryPalette(['c0', 'c1']);
    p.getColor('a');
    p.getColor('b');
    p.resetPalette();
    expect(p.getColor('b')).toBe('c0');
  });
});
