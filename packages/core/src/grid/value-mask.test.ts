import { describe, expect, it } from 'vitest';
import { applyGridValueMask } from './value-mask.js';

describe('value mask', () => {
  it('formats a phone number', () => {
    expect(applyGridValueMask('5551234567', '(999) 999-9999')).toEqual({
      text: '(555) 123-4567',
      complete: true,
    });
  });
  it('reports incomplete input', () => {
    expect(applyGridValueMask('55', '999-99').complete).toBe(false);
  });
  it('skips characters that do not match', () => {
    expect(applyGridValueMask('ab12', 'AA-99').text).toBe('ab-12');
  });
});
