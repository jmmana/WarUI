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
