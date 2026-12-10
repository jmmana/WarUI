import { describe, expect, it } from 'vitest';
import { mapNavigationKey, moveColumn } from './rtl-keyboard.js';

describe('rtl keyboard', () => {
  it('mirrors horizontal arrows in RTL only', () => {
    expect(mapNavigationKey('ArrowRight', 'ltr')).toBe('next-column');
    expect(mapNavigationKey('ArrowRight', 'rtl')).toBe('previous-column');
    expect(mapNavigationKey('ArrowLeft', 'rtl')).toBe('next-column');
    expect(mapNavigationKey('ArrowDown', 'rtl')).toBe('next-row');
    expect(mapNavigationKey('Tab', 'rtl')).toBeUndefined();
  });
  it('moves and clamps the column', () => {
    expect(moveColumn(0, 'previous-column', 4)).toBe(0);
    expect(moveColumn(3, 'next-column', 4)).toBe(3);
    expect(moveColumn(1, 'next-column', 4)).toBe(2);
    expect(moveColumn(2, 'last-column', 4)).toBe(3);
    expect(moveColumn(2, 'next-row', 4)).toBe(2);
  });
});
