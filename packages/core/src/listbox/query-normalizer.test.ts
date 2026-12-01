import { describe, expect, it, vi } from 'vitest';
import {
  defaultQueryNormalizer,
  normalizeQuery,
  resolveQueryMode,
} from './query-normalizer.js';

describe('trimming and collapsing', () => {
  const table: [string, Parameters<typeof normalizeQuery>[1], string][] = [
    ['  Café  ', {}, 'café'],
    ['  a   b \t c ', {}, 'a b c'],
    ['  a   b  ', { collapseWhitespace: false }, 'a   b'],
    ['Hello  World', { ignoreCase: false }, 'Hello World'],
    ['A\u00a0\u00a0B', {}, 'a b'],
    ['', {}, ''],
    ['   ', {}, ''],
    ['\t\n ', { collapseWhitespace: false }, ''],
  ];
  it.each(table)('normalizes %j', (raw, options, expected) => {
    expect(normalizeQuery(raw, options)).toBe(expected);
  });

  it('does not mutate or depend on the input being reused', () => {
    const raw = '  Café  ';
    normalizeQuery(raw);
    expect(raw).toBe('  Café  ');
  });
});

describe('diacritics', () => {
  it('keeps diacritics by default', () => {
    expect(normalizeQuery('Café')).toBe('café');
  });

  it('strips them with NFKD when enabled, for composed and decomposed input', () => {
    expect(normalizeQuery('  Café  ', { ignoreDiacritics: true })).toBe('cafe');
    expect(normalizeQuery('Cafe\u0301', { ignoreDiacritics: true })).toBe('cafe');
    expect(normalizeQuery('Ångström', { ignoreDiacritics: true })).toBe(
      'angstrom',
    );
  });

  it('composes to NFC when diacritics are kept', () => {
    expect(normalizeQuery('Cafe\u0301')).toBe('caf\u00e9');
  });

  it('expands compatibility characters such as the fi ligature when stripping', () => {
    expect(normalizeQuery('ﬁle', { ignoreDiacritics: true })).toBe('file');
    expect(normalizeQuery('ﬁle')).toBe('ﬁle');
  });
});

describe('locale case folding', () => {
  it('folds Turkish dotted and dotless i with a Turkish locale', () => {
    expect(normalizeQuery('I', { locale: 'tr' })).toBe('ı');
    expect(normalizeQuery('İ', { locale: 'tr' })).toBe('i');
    expect(normalizeQuery('I', { locale: 'en' })).toBe('i');
  });

  it('falls back to plain lowercasing for an invalid locale', () => {
    expect(normalizeQuery('ABC', { locale: 'not a locale!' })).toBe('abc');
  });

  it('does not fold case when ignoreCase is false', () => {
    expect(normalizeQuery('ABC', { ignoreCase: false })).toBe('ABC');
  });
});

describe('custom normalizer', () => {
  it('receives the raw query and the mode, and its result is returned', () => {
    const custom = vi.fn((raw: string) => `<${raw}>`);
    const result = normalizeQuery('  Hi  ', {
      normalizeQuery: custom,
      ignoreDiacritics: true,
      locale: 'tr',
    });
    expect(result).toBe('<  Hi  >');
    expect(custom).toHaveBeenCalledWith('  Hi  ', {
      ignoreCase: true,
      ignoreDiacritics: true,
      collapseWhitespace: true,
      locale: 'tr',
    });
  });

  it('is not called for a whitespace-only query', () => {
    const custom = vi.fn(() => 'x');
    expect(normalizeQuery('   ', { normalizeQuery: custom })).toBe('');
    expect(custom).not.toHaveBeenCalled();
  });

  it('can delegate to the default pipeline (strip punctuation)', () => {
    const strip = (raw: string, mode: ReturnType<typeof resolveQueryMode>) =>
      defaultQueryNormalizer(raw.replace(/[^\p{L}\p{N}\s]/gu, ''), mode);
    expect(normalizeQuery(' Hello,  World! ', { normalizeQuery: strip })).toBe(
      'hello world',
    );
  });
});