import { describe, expect, it } from 'vitest';
import { fuzzyMatch } from './fuzzy-match.js';

describe('fuzzyMatch', () => {
  it('matches characters in order with gaps and reports ranges', () => {
    const match = fuzzyMatch('opnfle', 'open file');
    expect(match).not.toBeNull();
    expect(match?.typos).toBe(0);
    expect(match?.ranges).toEqual([
      [0, 2],
      [3, 4],
      [5, 6],
      [7, 9],
    ]);
  });

  it('is a strict in-order subsequence with maxTypos 0', () => {
    expect(fuzzyMatch('oepn', 'open', { maxTypos: 0 })).toBeNull();
    expect(fuzzyMatch('open', 'o-p-e-n', { maxTypos: 0 })).not.toBeNull();
    expect(fuzzyMatch('xyz', 'open file', { maxTypos: 0 })).toBeNull();
  });

  it('counts a transposition as one typo', () => {
    const match = fuzzyMatch('oepn', 'open', { maxTypos: 1 });
    expect(match?.typos).toBe(1);
    expect(match?.ranges).toEqual([[0, 4]]);
  });

  it('matches a transposition inside a longer query only with typos', () => {
    expect(fuzzyMatch('oepn file', 'open file', { maxTypos: 0 })).toBeNull();
    expect(fuzzyMatch('oepn file', 'open file', { maxTypos: 1 })).not.toBeNull();
  });

  it('disables typo tolerance for queries shorter than 3 by default', () => {
    expect(fuzzyMatch('ba', 'ab', { maxTypos: 2 })).toBeNull();
    expect(
      fuzzyMatch('ba', 'ab', { maxTypos: 2, minTypoQueryLength: 2 }),
    ).not.toBeNull();
  });

  it('does not match unrelated text even with typos', () => {
    expect(fuzzyMatch('xyz', 'open file', { maxTypos: 2 })).toBeNull();
    expect(fuzzyMatch('xyz', 'close file', { maxTypos: 2 })).toBeNull();
  });

  it('never lowers the score when more characters are contiguous', () => {
    const options = { maxTypos: 0 };
    const full = fuzzyMatch('abcd', 'abcd', options)?.score ?? 0;
    const oneGap = fuzzyMatch('abcd', 'abxcd', options)?.score ?? 0;
    const allGaps = fuzzyMatch('abcd', 'axbxcxd', options)?.score ?? 0;
    expect(full).toBeGreaterThan(oneGap);
    expect(oneGap).toBeGreaterThan(allGaps);
  });

  it('scores word-start hits higher', () => {
    const options = { maxTypos: 0 };
    const atWord = fuzzyMatch('fi', 'a file', options)?.score ?? 0;
    const midWord = fuzzyMatch('fi', 'afile', options)?.score ?? 0;
    expect(atWord).toBeGreaterThan(midWord);
  });

  it('lets the bonuses change the ranking', () => {
    const spread = 'a b c';
    const packed = 'xabc';
    const defaults = { maxTypos: 0 };
    expect(fuzzyMatch('abc', spread, defaults)?.score ?? 0).toBeGreaterThan(
      fuzzyMatch('abc', packed, defaults)?.score ?? 0,
    );
    const contiguous = {
      maxTypos: 0,
      contiguityBonus: 40,
      wordStartBonus: 0,
    };
    expect(fuzzyMatch('abc', packed, contiguous)?.score ?? 0).toBeGreaterThan(
      fuzzyMatch('abc', spread, contiguous)?.score ?? 0,
    );
  });

  it('handles a query of one repeated character', () => {
    expect(fuzzyMatch('aaaa', 'aaaa', { maxTypos: 0 })).not.toBeNull();
    expect(fuzzyMatch('aaaa', 'aaa', { maxTypos: 0 })).toBeNull();
    expect(fuzzyMatch('aaaa', 'aaa', { maxTypos: 1 })?.typos).toBe(1);
  });

  it('returns UTF-16 ranges without splitting surrogate pairs', () => {
    expect(fuzzyMatch('ab', 'a😀b', { maxTypos: 0 })?.ranges).toEqual([
      [0, 1],
      [3, 4],
    ]);
    // A query emoji cannot be matched by half of another emoji sharing the high surrogate.
    expect(fuzzyMatch('😀', '😁', { maxTypos: 0 })).toBeNull();
  });

  it('keeps long titles within a generous time budget', () => {
    const title = 'open the file and then close it. '.repeat(20);
    expect(title.length).toBeGreaterThan(500);
    const started = performance.now();
    for (let i = 0; i < 20; i++) {
      expect(fuzzyMatch('opnfle', title, { maxTypos: 2 })).not.toBeNull();
    }
    // Loose bound to catch accidental quadratic-in-title regressions, not a benchmark.
    expect(performance.now() - started).toBeLessThan(1000);
  });
});