import { describe, expect, it } from 'vitest';
import {
  applyCellDirection,
  detectTextDirection,
  isolateBidi,
} from './bidi-isolation.js';

describe('bidi isolation', () => {
  it('detects the first strong direction', () => {
    expect(detectTextDirection('Hello')).toBe('ltr');
    expect(detectTextDirection('שלום')).toBe('rtl');
    expect(detectTextDirection('123 مرحبا')).toBe('rtl');
    expect(detectTextDirection('123')).toBe('auto');
  });
  it('isolates text and strips nested isolate marks', () => {
    expect(isolateBidi('abc')).toBe('\u2068abc\u2069');
    expect(isolateBidi('a\u2069b')).toBe('\u2068ab\u2069');
    expect(isolateBidi('')).toBe('');
  });
  it('marks a cell with dir auto', () => {
    const cell = document.createElement('div');
    applyCellDirection(cell, 'مرحبا');
    expect(cell.getAttribute('dir')).toBe('auto');
    expect(cell.dataset.textDirection).toBe('rtl');
  });
});
