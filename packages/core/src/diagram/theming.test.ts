import { describe, expect, test } from 'vitest';
import {
  diagramContrastRatio,
  evaluateStyleRules,
  exportDesignTokens,
  generateThemeCss,
  gradeContrast,
  importDesignTokens,
  isSafeTokenValue,
  safeStyleCallback,
  scaleStops,
} from './theming.js';

describe('contrast', () => {
  test('black on white is 21 and grades', () => {
    expect(diagramContrastRatio('#000', '#ffffff')).toBeCloseTo(21, 0);
    expect(diagramContrastRatio('rgb(119,119,119)', '#fff')).toBeCloseTo(4.48, 1);
    expect(diagramContrastRatio('nope', '#fff')).toBeUndefined();
    expect(gradeContrast(4.5)).toBe('AA');
    expect(gradeContrast(2)).toBe('fail');
  });
});

describe('rules and callbacks', () => {
  test('rules match in order without duplicates', () => {
    const rules = [
      { field: 'status', op: 'eq' as const, value: 'late', className: 'late' },
      { field: 'meta.score', op: 'gte' as const, value: 5, className: 'hot' },
      { field: 'status', op: 'in' as const, value: ['late'], className: 'late' },
    ];
    expect(evaluateStyleRules(rules, { status: 'late', meta: { score: 7 } })).toEqual(['late', 'hot']);
    expect(evaluateStyleRules(rules, {})).toEqual([]);
  });
  test('callbacks never throw into rendering', () => {
    expect(safeStyleCallback(() => { throw new Error('x'); }, 1)).toEqual([]);
    expect(safeStyleCallback(() => 'a', 1)).toEqual(['a']);
  });
});

describe('scales and tokens', () => {
  test('scale uses token references only', () => {
    const s = scaleStops([0, 5, 10], '--a', '--b');
    expect(s[1]!.color).toBe('color-mix(in srgb, var(--b) 50%, var(--a))');
  });
  test('unsafe values are rejected and css is scoped', () => {
    expect(isSafeTokenValue('url(x)')).toBe(false);
    expect(isSafeTokenValue('4px')).toBe(true);
    const css = generateThemeCss({ 'node-radius': '8px', bad: 'red; }' }, '.x');
    expect(css).toContain('--war-diagram-node-radius: 8px;');
    expect(css).not.toContain('red');
  });
  test('design token round trip', () => {
    const json = exportDesignTokens({ 'node-radius': '8px' });
    expect(importDesignTokens(json).tokens).toEqual({ 'node-radius': '8px' });
    expect(importDesignTokens('{').errors).toEqual(['invalid-json']);
    expect(importDesignTokens('{"a":{"$value":"url(x)"}}').errors).toEqual(['rejected:a']);
  });
});
