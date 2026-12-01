import { describe, expect, it, vi } from 'vitest';
import {
  OptionModel,
  SearchEngine,
  approximateDistance,
  type SearchEngineConfig,
} from './index.js';

interface Fruit {
  name: string;
  family: string;
  note: string;
}

const data: Fruit[] = [
  { name: 'Apple pie', family: 'pome', note: 'dessert' },
  { name: 'Pineapple', family: 'bromeliad', note: 'tropical' },
  { name: 'Apple', family: 'pome', note: 'fresh' },
  { name: 'Red delicious apple', family: 'pome', note: '' },
  { name: 'Banana', family: 'musa', note: 'apple-like?' },
];

function engine(config: SearchEngineConfig<Fruit> = {}, fields = false) {
  const model = new OptionModel<Fruit>(data, {
    textField: 'name',
    ...(fields ? { filterFields: ['label', 'description'] } : {}),
    descriptionField: 'note',
  } as never);
  return new SearchEngine(model, config);
}

const names = (e: SearchEngine<Fruit>, q: string) =>
  e.search(q).hits.map((h) => h.option.item.name);

describe('SearchEngine ranking', () => {
  it('ranks exact > prefix > contains and is stable', () => {
    expect(names(engine(), 'apple')).toEqual([
      'Apple',
      'Apple pie',
      'Pineapple',
      'Red delicious apple',
    ]);
  });

  it('keeps source order when rank is disabled', () => {
    expect(names(engine({ rank: false }), 'apple')).toEqual([
      'Apple pie',
      'Pineapple',
      'Apple',
      'Red delicious apple',
    ]);
  });

  it('uses a custom comparer', () => {
    const e = engine({
      sortComparer: (a, b) => a.option.label.localeCompare(b.option.label),
    });
    expect(names(e, 'apple')[0]).toBe('Apple');
    expect(names(e, 'apple')[3]).toBe('Red delicious apple');
  });

  it('returns everything in source order for an empty query', () => {
    expect(names(engine(), '')).toHaveLength(5);
  });
});

describe('field weights', () => {
  it('boosts the more important field', () => {
    const e = engine({ fieldWeights: [1, 3] }, true);
    // 'apple' matches Banana only via its note, but weight 3 on the note lifts it.
    const hits = e.search('apple').hits;
    const banana = hits.find((h) => h.option.item.name === 'Banana');
    expect(banana?.field).toBe(1);
    expect(banana?.score).toBe(80 * 3);
    expect(hits[0]?.option.item.name).toBe('Banana');
  });
});

describe('tokens and word start', () => {
  it('matches all tokens in any order', () => {
    const e = engine({ strategy: 'tokens' });
    expect(names(e, 'apple red')).toEqual(['Red delicious apple']);
  });

  it('matches any token', () => {
    const e = engine({ strategy: 'tokens', tokenMode: 'any' });
    expect(names(e, 'banana red')).toEqual(
      expect.arrayContaining(['Banana', 'Red delicious apple']),
    );
  });

  it('word start does not match mid-word', () => {
    const e = engine({ strategy: 'wordStart' });
    expect(names(e, 'app')).not.toContain('Pineapple');
    expect(names(e, 'app')).toContain('Red delicious apple');
  });
});

describe('fuzzy', () => {
  it('computes approximate distance', () => {
    expect(approximateDistance('aple', 'apple')).toBe(1);
    expect(approximateDistance('xyz', 'apple')).toBe(3);
  });

  it('finds typos within maxDistance', () => {
    const e = engine({ strategy: 'fuzzy', maxDistance: 1 });
    expect(names(e, 'banan')).toContain('Banana');
    expect(names(e, 'bnaxna')).toEqual([]);
  });

  it('exact matches outrank fuzzy ones', () => {
    const e = engine({ strategy: 'fuzzy', maxDistance: 1 });
    expect(names(e, 'apple')[0]).toBe('Apple');
  });

  it('respects the threshold', () => {
    const e = engine({ strategy: 'fuzzy', maxDistance: 2, fuzzyThreshold: 99 });
    expect(names(e, 'bananna')).toEqual([]);
  });
});

describe('ranges', () => {
  it('maps match ranges to original text', () => {
    const hit = engine({ ignoreDiacritics: true }).search('delicious').hits[0];
    expect(hit?.ranges).toEqual([[4, 13]]);
  });
});

describe('grouping', () => {
  it('groups by best-ranked option and drops nothing', () => {
    const e = engine({ groupBy: (f) => f.family });
    const groups = e.search('apple').groups ?? [];
    expect(groups.map((g) => g.label)).toEqual(['pome', 'bromeliad']);
    expect(groups[0]?.hits).toHaveLength(3);
  });
});

describe('lifecycle', () => {
  it('fires start and complete with counts', () => {
    const onFilterStart = vi.fn();
    const onFilterComplete = vi.fn();
    const e = engine({ onFilterStart, onFilterComplete });
    e.search('apple');
    expect(onFilterStart).toHaveBeenCalledWith({ query: 'apple' });
    const detail = onFilterComplete.mock.calls[0]?.[0] as {
      count: number;
      totalMatches: number;
      durationMs: number;
    };
    expect(detail.count).toBe(4);
    expect(detail.totalMatches).toBe(4);
    expect(detail.durationMs).toBeGreaterThanOrEqual(0);
  });

  it('start can cancel', () => {
    const onFilterComplete = vi.fn();
    const e = engine({ onFilterStart: () => false, onFilterComplete });
    const out = e.search('apple');
    expect(out.canceled).toBe(true);
    expect(onFilterComplete).not.toHaveBeenCalled();
  });

  it('below the minimum length fires no events', () => {
    const onFilterStart = vi.fn();
    const e = engine({ minQueryLength: 3, onFilterStart });
    const out = e.search('ap');
    expect(out.belowMinimum).toBe(true);
    expect(onFilterStart).not.toHaveBeenCalled();
  });
});

function labels(
  config: SearchEngineConfig<string>,
  items: string[],
  query: string,
): string[] {
  const model = new OptionModel<string>(items);
  return new SearchEngine(model, config)
    .search(query)
    .hits.map((h) => h.option.label);
}

describe('exact strategy', () => {
  const commands = ['RESTART-SVC', 'Restart service', 'STOP-SVC'];

  it('matches the whole folded text and ignores case by default', () => {
    expect(labels({ strategy: 'exact' }, commands, 'restart-svc')).toEqual([
      'RESTART-SVC',
    ]);
  });

  it('yields nothing for partial queries', () => {
    expect(labels({ strategy: 'exact' }, commands, 'restart')).toEqual([]);
    expect(labels({ strategy: 'exact' }, commands, 'RESTART-SV')).toEqual([]);
  });

  it('respects caseSensitive', () => {
    const config: SearchEngineConfig<string> = {
      strategy: 'exact',
      caseSensitive: true,
    };
    expect(labels(config, commands, 'restart-svc')).toEqual([]);
    expect(labels(config, commands, 'RESTART-SVC')).toEqual(['RESTART-SVC']);
  });

  it('respects ignoreDiacritics', () => {
    expect(labels({ strategy: 'exact' }, ['Café'], 'cafe')).toEqual([]);
    expect(
      labels({ strategy: 'exact', ignoreDiacritics: true }, ['Café'], 'cafe'),
    ).toEqual(['Café']);
  });

  it('keeps a trailing space significant when trimming is off', () => {
    expect(
      labels({ strategy: 'exact', trim: false }, ['Deploy'], 'deploy '),
    ).toEqual([]);
    expect(labels({ strategy: 'exact' }, ['Deploy'], 'deploy ')).toEqual([
      'Deploy',
    ]);
  });

  it('matches duplicate titles and keeps source order', () => {
    const model = new OptionModel<string>(['Deploy', 'Other', 'Deploy']);
    const hits = new SearchEngine(model, { strategy: 'exact' }).search(
      'deploy',
    ).hits;
    expect(hits.map((h) => h.option.index)).toEqual([0, 2]);
  });
});

describe('wordBoundary strategy', () => {
  const titles = [
    'Open Recent File',
    'saveFileAs',
    'profile settings',
    'open_file',
    'open-file',
  ];

  it('matches at word starts only', () => {
    expect(labels({ strategy: 'wordBoundary' }, titles, 'file')).toEqual([
      'Open Recent File',
      'saveFileAs',
      'open_file',
      'open-file',
    ]);
  });

  it('matches camelCase words only when splitCamelCase is on', () => {
    expect(
      labels(
        { strategy: 'wordBoundary', splitCamelCase: false },
        titles,
        'file',
      ),
    ).not.toContain('saveFileAs');
    expect(labels({ strategy: 'wordBoundary' }, titles, 'as')).toEqual([
      'saveFileAs',
    ]);
    expect(
      labels({ strategy: 'wordBoundary', splitCamelCase: false }, titles, 'as'),
    ).toEqual([]);
  });

  it('never matches inside a word', () => {
    expect(labels({ strategy: 'wordBoundary' }, titles, 'ofile')).toEqual([]);
  });

  it('splits consecutive capitals before the last capital', () => {
    const items = ['HTTPServer', 'parseHTTPServerConfig'];
    const config: SearchEngineConfig<string> = { strategy: 'wordBoundary' };
    expect(labels(config, items, 'server')).toEqual(items);
    expect(labels(config, items, 'http')).toEqual(items);
    expect(labels(config, items, 'config')).toEqual(['parseHTTPServerConfig']);
    expect(labels(config, items, 'tps')).toEqual([]);
    expect(labels(config, items, 'tpserver')).toEqual([]);
  });

  it('treats a letter-to-digit transition as a boundary', () => {
    const config: SearchEngineConfig<string> = { strategy: 'wordBoundary' };
    expect(labels(config, ['v2Config'], '2')).toEqual(['v2Config']);
    expect(labels(config, ['v2Config'], 'config')).toEqual(['v2Config']);
    expect(
      labels({ ...config, splitCamelCase: false }, ['v2Config'], '2'),
    ).toEqual([]);
  });

  it('replaces the default separators with custom ones', () => {
    const items = ['a#file', 'a file'];
    expect(
      labels({ strategy: 'wordBoundary', wordSeparators: '#' }, items, 'file'),
    ).toEqual(['a#file']);
    expect(labels({ strategy: 'wordBoundary' }, items, 'file')).toEqual([
      'a file',
    ]);
  });

  it('returns ranges in the original text', () => {
    const config: SearchEngineConfig<string> = { strategy: 'wordBoundary' };
    const model = new OptionModel<string>(['Open Recent File', 'saveFileAs']);
    const hits = new SearchEngine(model, config).search('file').hits;
    expect(hits[0]?.ranges).toEqual([[12, 16]]);
    expect(hits[1]?.ranges).toEqual([[4, 8]]);
  });

  it('ranks prefix above a later word start', () => {
    expect(
      labels({ strategy: 'wordBoundary' }, ['Save File', 'File Save'], 'file'),
    ).toEqual(['File Save', 'Save File']);
  });
});

describe('acronym strategy', () => {
  const items = [
    'Go To Definition',
    'Find In Project',
    'Find In Files',
    'getTimeDelta',
  ];

  it('matches the initials of the words', () => {
    expect(labels({ strategy: 'acronym' }, items, 'gtd')).toEqual([
      'Go To Definition',
      'getTimeDelta',
    ]);
    expect(labels({ strategy: 'acronym' }, items, 'fip')).toEqual([
      'Find In Project',
    ]);
  });

  it('requires a prefix of the initials without acronymAllowPartial', () => {
    expect(labels({ strategy: 'acronym' }, items, 'td')).toEqual([]);
    expect(labels({ strategy: 'acronym' }, items, 'gt')).toEqual([
      'Go To Definition',
      'getTimeDelta',
    ]);
  });

  it('accepts a contiguous run with acronymAllowPartial', () => {
    const config: SearchEngineConfig<string> = {
      strategy: 'acronym',
      acronymAllowPartial: true,
    };
    expect(labels(config, items, 'td')).toEqual([
      'Go To Definition',
      'getTimeDelta',
    ]);
    // Initials are not skipped, so the run must be contiguous.
    expect(labels(config, items, 'gd')).toEqual([]);
  });

  it('rejects queries longer than the initials', () => {
    expect(labels({ strategy: 'acronym' }, items, 'gtdx')).toEqual([]);
  });

  it('uses camelCase words only when splitCamelCase is on', () => {
    expect(
      labels({ strategy: 'acronym', splitCamelCase: false }, items, 'gtd'),
    ).toEqual(['Go To Definition']);
    expect(labels({ strategy: 'acronym' }, ['HTTPServer'], 'hs')).toEqual([
      'HTTPServer',
    ]);
  });

  it('uses one initial for single-word titles', () => {
    expect(labels({ strategy: 'acronym' }, ['Save'], 's')).toEqual(['Save']);
    expect(labels({ strategy: 'acronym' }, ['Save'], 'sa')).toEqual([]);
  });

  it('highlights the matched initials', () => {
    const model = new OptionModel<string>(['Go To Definition']);
    const hit = new SearchEngine(model, { strategy: 'acronym' }).search('gtd')
      .hits[0];
    expect(hit?.ranges).toEqual([
      [0, 1],
      [3, 4],
      [6, 7],
    ]);
  });

  it('respects ignoreDiacritics for initials', () => {
    const title = ['Éclair Au Chocolat'];
    expect(labels({ strategy: 'acronym' }, title, 'eac')).toEqual([]);
    expect(
      labels({ strategy: 'acronym', ignoreDiacritics: true }, title, 'eac'),
    ).toEqual(title);
  });
});