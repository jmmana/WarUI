import { describe, expect, it } from 'vitest';
import {
  formatGridNumberCode,
  validateGridNumberFormat,
} from './number-format-codes.js';

describe('number format codes', () => {
  it('validates', () => {
    expect(validateGridNumberFormat('')).toBeDefined();
    expect(validateGridNumberFormat('abc')).toBeDefined();
    expect(validateGridNumberFormat('#,##0.00')).toBeUndefined();
  });
  it('formats', () => {
    expect(formatGridNumberCode(1234567.891, '#,##0.00')).toBe('1,234,567.89');
    expect(formatGridNumberCode(0.256, '0.0%')).toBe('25.6%');
    expect(formatGridNumberCode(-5, '0;(0)')).toBe('(5)');
    expect(formatGridNumberCode(-5, '0')).toBe('-5');
    expect(formatGridNumberCode(12, '$0')).toBe('$12');
  });
});
