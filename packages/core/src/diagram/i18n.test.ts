import { describe, expect, test, vi } from 'vitest';
import {
  createMessageResolver,
  formatDiagramMessage,
  formatDiagramNumber,
  formatDiagramShortcut,
  localeChain,
  diagramLocaleDirection,
  matchesLocale,
  mirrorLayout,
  parseLocaleNumber,
  pseudoLocalizeDiagram,
  sortByLocale,
  truncateBidi,
  firstStrongDirection,
  resolveDiagramDirection,
} from './i18n.js';

describe('messages', () => {
  test('resolves exact, base and English and reports missing once', () => {
    const onMissing = vi.fn();
    const r = createMessageResolver({ locale: 'es-MX', onMissing, dictionaries: { 'es-MX': { 'toolbar.undo': 'Deshacer MX' } } });
    expect(r.t('toolbar.undo')).toBe('Deshacer MX');
    expect(r.t('toolbar.redo')).toBe('Rehacer');
    r.t('toolbar.redo');
    expect(onMissing).toHaveBeenCalledTimes(1);
    expect(r.t('no.such')).toBe('no.such');
  });
  test('overrides change a single key and key mode shows keys', () => {
    const r = createMessageResolver({ locale: 'en', overrides: { 'toolbar.undo': 'Back!' } });
    expect(r.t('toolbar.undo')).toBe('Back!');
    expect(r.t('toolbar.redo')).toBe('Redo');
    expect(createMessageResolver({ locale: 'en', showKeys: true }).t('toolbar.redo')).toBe('toolbar.redo');
  });
  test('markup-like values stay text', () => {
    expect(createMessageResolver({ locale: 'en', overrides: { x: '<b>hi</b>' } }).t('x')).toBe('<b>hi</b>');
  });
  test('chain handles scripts, invalid tags and cycles', () => {
    expect(localeChain('zh-Hant-TW')).toEqual(['zh-Hant-TW', 'zh-Hant', 'zh', 'en']);
    expect(localeChain('pt-BR', ['pt-BR', 'es', 'es'])).toEqual(['pt-BR', 'pt', 'es', 'en']);
    expect(localeChain('!!bad')).toEqual(['en']);
  });
  test('plural and interpolation', () => {
    const t = '{count, plural, =0 {none} one {# node} other {# nodes}}';
    expect(formatDiagramMessage(t, { count: 0 })).toBe('none');
    expect(formatDiagramMessage(t, { count: 1 })).toBe('1 node');
    expect(formatDiagramMessage(t, { count: 1500 })).toBe('1,500 nodes');
    expect(formatDiagramMessage('{index} of {total}', { index: 2, total: 9 })).toBe('2 of 9');
  });
});

describe('numbers and direction', () => {
  test('locale numbers, native digits and parsing', () => {
    expect(formatDiagramNumber(1234.5, 'de')).toBe('1.234,5');
    expect(formatDiagramNumber(12, 'ar', { digits: 'native' })).toBe('١٢');
    expect(formatDiagramNumber(12, 'ar', { digits: 'latn' })).toBe('12');
    expect(parseLocaleNumber('1.234,5', 'de')).toBe(1234.5);
    expect(parseLocaleNumber('1,234.5', 'en')).toBe(1234.5);
    expect(parseLocaleNumber('abc', 'en')).toBeNaN();
  });
  test('direction and mirroring', () => {
    expect(diagramLocaleDirection('ar-EG')).toBe('rtl');
    expect(resolveDiagramDirection('ltr', 'ar')).toBe('ltr');
    expect(resolveDiagramDirection('auto', 'he')).toBe('rtl');
    expect(mirrorLayout([{ x: 0, width: 10 }, { x: 90, width: 10 }])).toEqual([{ x: 90, width: 10 }, { x: 0, width: 10 }]);
    expect(firstStrongDirection('123 שלום')).toBe('rtl');
    expect(firstStrongDirection('Hello')).toBe('ltr');
  });
  test('truncation keeps grapheme clusters', () => {
    expect(truncateBidi('abcdef', 4)).toBe('⁨abc…⁩');
    expect(truncateBidi('abc', 4)).toBe('abc');
    expect(truncateBidi('👨‍👩‍👧👨‍👩‍👧👨‍👩‍👧', 2)).toContain('👨‍👩‍👧…');
  });
  test('pseudo, shortcuts, collation', () => {
    expect(pseudoLocalizeDiagram('Zoom in {n}')).toMatch(/^\[Zöö.*\{n\}.*\]$/);
    expect(formatDiagramShortcut('Mod+Shift+Z', 'en', 'mac')).toBe('⌘⇧Z');
    expect(formatDiagramShortcut('Mod+Delete', 'es')).toBe('Ctrl+Supr');
    expect(sortByLocale(['zebra', 'Árbol', 'apple'], 'es')).toEqual(['apple', 'Árbol', 'zebra']);
    expect(matchesLocale('Árbol', 'arb', 'es')).toBe(true);
  });
});
