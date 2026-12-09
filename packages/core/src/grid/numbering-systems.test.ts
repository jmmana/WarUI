import { describe, expect, it } from 'vitest';
import {
  formatWithNumbering,
  normalizeNativeDigits,
} from './numbering-systems.js';

describe('numbering systems', () => {
  it('formats with native digits', () => {
    expect(
      formatWithNumbering(1234, 'ar', 'arab', { useGrouping: false }),
    ).toBe('١٢٣٤');
    expect(formatWithNumbering(45, 'en', 'deva')).toBe('४५');
    expect(formatWithNumbering(45, 'en', 'latn')).toBe('45');
  });
  it('normalizes native digits back to ASCII', () => {
    expect(normalizeNativeDigits('١٢٣٤')).toBe('1234');
    expect(normalizeNativeDigits('४५ ab')).toBe('45 ab');
    expect(Number(normalizeNativeDigits('๑๒'))).toBe(12);
  });
});
