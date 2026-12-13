import { describe, expect, it } from 'vitest';
import { formatGridPercent, parseGridPercent } from './percent-column.js';

describe('percent column', () => {
  it('formats ratios', () => {
    expect(formatGridPercent(0.256, 1)).toBe('25.6%');
    expect(formatGridPercent(1)).toBe('100%');
  });
  it('parses percent units back to ratio', () => {
    expect(parseGridPercent('25%')).toBe(0.25);
    expect(parseGridPercent('33', { step: 5 })).toBe(0.35);
    expect(parseGridPercent('150', { max: 100 })).toBe(1);
    expect(parseGridPercent('x')).toBeUndefined();
  });
});
