import { describe, expect, it } from 'vitest';
import {
  getScrollStart,
  mirrorColumnOrder,
  resolveGridDirection,
  setScrollStart,
} from './rtl-direction.js';

describe('rtl direction', () => {
  it('resolves auto from ancestor then locale', () => {
    expect(resolveGridDirection('rtl')).toBe('rtl');
    expect(resolveGridDirection('auto', { ancestorDir: 'rtl' })).toBe('rtl');
    expect(resolveGridDirection('auto', { locale: 'ar-EG' })).toBe('rtl');
    expect(resolveGridDirection('auto', { ancestorDir: 'ltr', locale: 'ar' })).toBe(
      'ltr',
    );
    expect(resolveGridDirection('auto', { locale: 'es-MX' })).toBe('ltr');
  });
  it('reports the same logical scroll start for both rtl models', () => {
    expect(getScrollStart(-40, 'rtl', 500, 300)).toBe(40);
    expect(getScrollStart(160, 'rtl', 500, 300)).toBe(40);
    expect(getScrollStart(25, 'ltr', 500, 300)).toBe(25);
  });
  it('sets scroll start clamped to the range', () => {
    expect(setScrollStart(40, 'rtl', 500, 300)).toBe(-40);
    expect(setScrollStart(40, 'rtl', 500, 300, true)).toBe(160);
    expect(setScrollStart(999, 'ltr', 500, 300)).toBe(200);
  });
  it('mirrors column order only in rtl', () => {
    expect(mirrorColumnOrder(['a', 'b'], 'rtl')).toEqual(['b', 'a']);
    expect(mirrorColumnOrder(['a', 'b'], 'ltr')).toEqual(['a', 'b']);
  });
});
