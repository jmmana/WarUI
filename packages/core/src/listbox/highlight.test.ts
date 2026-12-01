import { describe, expect, it } from 'vitest';
import {
  OptionModel,
  SearchEngine,
  type SearchEngineConfig,
  mapRanges,
  mergeRanges,
  normalizeText,
  renderHighlighted,
  splitByRanges,
} from './index.js';

interface Row {
  t: string;
}

function engine(titles: string[], config: SearchEngineConfig<Row>) {
  const model = new OptionModel<Row>(
    titles.map((t) => ({ t })),
    { textField: 't' },
  );
  return new SearchEngine(model, config);
}

describe('mergeRanges', () => {
  it('sorts, drops empty ranges and merges overlapping and adjacent ones', () => {
    expect(
      mergeRanges([
        [5, 7],
        [0, 2],
        [2, 3],
        [6, 9],
        [4, 4],
      ]),
    ).toEqual([
      [0, 3],
      [5, 9],
    ]);
  });
});

describe('splitByRanges and renderHighlighted', () => {
  it('splits into pieces that join back to the original text', () => {
    const segments = splitByRanges('Go To Definition', [
      [0, 1],
      [3, 4],
      [6, 7],
    ]);
    expect(segments.map((s) => s.text).join('')).toBe('Go To Definition');
    expect(segments.filter((s) => s.matched).map((s) => s.text)).toEqual([
      'G',
      'T',
      'D',
    ]);
  });

  it('wraps matches in <mark> and escapes markup', () => {
    expect(renderHighlighted('a<b>', [[1, 2]])).toBe('a<mark>&lt;</mark>b&gt;');
  });

  it('supports a custom renderer', () => {
    const html = renderHighlighted('abc', [[1, 2]], (s) =>
      s.matched ? `<u>${s.html}</u>` : s.html,
    );
    expect(html).toBe('a<u>b</u>c');
  });
});

describe('match ranges on original text', () => {
  it('maps folded one-to-many characters back to the original', () => {
    const n = normalizeText('Straße', {
      foldDiacritics: true,
      foldMap: { ß: 'ss' },
      caseSensitive: true,
    });
    expect(n.text).toBe('Strasse');
    expect(mapRanges(n, [[3, 7]])).toEqual([[3, 6]]);
    expect(mapRanges(n, [[4, 5], [5, 6]])).toEqual([[4, 5]]);
  });

  it('keeps surrogate pairs whole', () => {
    const hit = engine(['x😀y'], {}).search('😀').hits[0];
    expect(hit?.matchRanges[0]).toEqual([[1, 3]]);
  });

  it('keeps a combining sequence whole at a range edge', () => {
    const e = engine(['Cafe\u0301'], { foldDiacritics: true });
    expect(e.search('cafe').hits[0]?.matchRanges[0]).toEqual([[0, 5]]);
    expect(e.search('caf').hits[0]?.matchRanges[0]).toEqual([[0, 3]]);
  });

  it('reports ranges of the fuzzy strategy around emoji', () => {
    const e = engine(['a😀b'], { strategy: 'fuzzy', fuzzyMaxTypos: 0 });
    expect(e.search('ab').hits[0]?.matchRanges[0]).toEqual([
      [0, 1],
      [3, 4],
    ]);
  });

  it('returns sorted, merged, non-overlapping ranges for fuzzy matches', () => {
    const e = engine(['Go To Definition'], {
      strategy: 'fuzzy',
      fuzzyMaxTypos: 0,
    });
    const ranges = e.search('gtd').hits[0]?.matchRanges[0] ?? [];
    expect(ranges).toEqual([
      [0, 1],
      [3, 4],
      [6, 7],
    ]);
  });

  it('reports token ranges for the tokens strategy', () => {
    const e = engine(['Red delicious apple'], { strategy: 'tokens' });
    expect(e.search('red apple').hits[0]?.matchRanges[0]).toEqual([
      [0, 3],
      [14, 19],
    ]);
  });
});