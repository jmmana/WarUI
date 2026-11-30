import { describe, expect, it } from 'vitest';
import { Matcher } from './matcher.js';
import { graphemeLength, mapRange, normalizeText } from './text-normalizer.js';

describe('normalizeText', () => {
  it('folds case including German sharp s', () => {
    expect(normalizeText('Straße').text).toBe('strasse');
  });

  it('keeps case when caseSensitive', () => {
    expect(normalizeText('Abc', { caseSensitive: true }).text).toBe('Abc');
  });

  it('folds diacritics only when asked', () => {
    expect(normalizeText('Café').text).toBe('café');
    expect(normalizeText('Café', { ignoreDiacritics: true }).text).toBe('cafe');
  });

  it('folds full-width characters', () => {
    expect(normalizeText('ＡＢＣ１２３', { ignoreWidth: true }).text).toBe(
      'abc123',
    );
  });

  it('folds half-width katakana with voiced marks', () => {
    expect(normalizeText('ｶﾞｷﾞ', { ignoreWidth: true }).text).toBe('ガギ');
  });

  it('trims and collapses whitespace by default', () => {
    expect(normalizeText('  a \t  b  ').text).toBe('a b');
  });

  it('can keep whitespace', () => {
    const r = normalizeText(' a  b ', {
      trim: false,
      collapseWhitespace: false,
    });
    expect(r.text).toBe(' a  b ');
  });

  it('maps ranges back to the original text', () => {
    const n = normalizeText('  Hello   World');
    expect(n.text).toBe('hello world');
    expect(mapRange(n, 6, 11)).toEqual([10, 15]);
  });

  it('applies custom normalizers and degrades ranges when length changes', () => {
    const n = normalizeText('abc', { normalizer: (t) => t + t });
    expect(n.text).toBe('abcabc');
    expect(n.exact).toBe(false);
    expect(mapRange(n, 0, 2)).toBeUndefined();
  });

  it('keeps ranges for length-preserving normalizers', () => {
    const n = normalizeText('a-b', {
      normalizer: (t) => t.replace('-', '_'),
      normalizerPosition: 'before',
    });
    expect(n.text).toBe('a_b');
    expect(n.exact).toBe(true);
  });
});

describe('graphemeLength', () => {
  it('counts user-perceived characters', () => {
    expect(graphemeLength('éa')).toBe(2);
    expect(graphemeLength('👨‍👩‍👧')).toBe(1);
  });
});

describe('Matcher', () => {
  it('matches contains and ranks tiers', () => {
    const m = new Matcher();
    expect(m.matchText('ap', 'Apple')?.kind).toBe('prefix');
    expect(m.matchText('pl', 'Apple')?.kind).toBe('contains');
    expect(m.matchText('apple', 'Apple')?.kind).toBe('exact');
    expect(m.matchText('zz', 'Apple')).toBeNull();
  });

  it('supports startsWith', () => {
    const m = new Matcher({ matchMode: 'startsWith' });
    expect(m.matchText('pl', 'Apple')).toBeNull();
    expect(m.matchText('ap', 'Apple')).not.toBeNull();
  });

  it('returns ranges in original text', () => {
    const m = new Matcher({ ignoreDiacritics: true });
    expect(m.matchText('cafe', 'Le Café')?.ranges).toEqual([[3, 7]]);
  });

  it('empty query matches everything', () => {
    expect(new Matcher().matchText('  ', 'x')?.ranges).toEqual([]);
  });

  it('counts the minimum length in grapheme clusters', () => {
    const m = new Matcher({ minQueryLength: 2 });
    expect(m.isBelowMinimum('é')).toBe(true);
    expect(m.isBelowMinimum(' ab ')).toBe(false);
  });

  it('flags degraded ranges', () => {
    const m = new Matcher({ normalizer: (t) => t.replace('a', 'aa') });
    const r = m.matchText('a', 'a');
    expect(r?.degradedRanges).toBe(true);
    expect(r?.ranges).toEqual([]);
  });

  it('invalidates cache on update', () => {
    const m = new Matcher();
    expect(m.matchText('cafe', 'Café')).toBeNull();
    m.update({ ignoreDiacritics: true });
    expect(m.matchText('cafe', 'Café')).not.toBeNull();
  });

  it('falls back to en for invalid locale', () => {
    const warnings: string[] = [];
    const m = new Matcher({
      locale: 'not_a_locale!!',
      onWarn: (w) => warnings.push(w),
    });
    expect(m.matchText('a', 'A')).not.toBeNull();
    expect(warnings).toHaveLength(1);
  });
});
