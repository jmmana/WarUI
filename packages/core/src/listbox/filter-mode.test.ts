import { describe, expect, test } from 'vitest';
import {
  OptionModel,
  defaultFilterMode,
  filterOptions,
  foldText,
} from './index.js';

const cities = ['Zürich', 'Zagreb', 'Köln', 'Oslo', 'Cologne'];
const model = (config = {}) => new OptionModel(cities, config);

describe('A02-F16 client vs server filtering', () => {
  test('static data defaults to client mode and async sources to server mode', () => {
    expect(defaultFilterMode('static')).toBe('client');
    expect(defaultFilterMode('async')).toBe('server');
  });

  test('server mode never filters the returned items', () => {
    const m = model();
    expect(filterOptions(m, 'zzz', { filterMode: 'server' })).toBe(m.options);
  });

  test('client mode matches contains by default, case-insensitively', () => {
    const labels = filterOptions(model(), 'ZA', { filterMode: 'client' }).map(
      (o) => o.label,
    );
    expect(labels).toEqual(['Zagreb']);
    expect(filterOptions(model(), '  ', { filterMode: 'client' })).toHaveLength(
      5,
    );
  });

  test('matchMode startsWith', () => {
    const contains = filterOptions(model(), 'o', { filterMode: 'client' });
    const starts = filterOptions(model(), 'o', {
      filterMode: 'client',
      matchMode: 'startsWith',
    });
    expect(contains.length).toBeGreaterThan(starts.length);
    expect(starts.map((o) => o.label)).toEqual(['Oslo']);
  });

  test('filterPredicate overrides matchMode and a throwing predicate matches nothing', () => {
    const result = filterOptions(model(), 'ignored', {
      filterMode: 'client',
      filterPredicate: (item) => item.startsWith('K'),
    });
    expect(result.map((o) => o.label)).toEqual(['Köln']);
    expect(
      filterOptions(model(), 'x', {
        filterMode: 'client',
        filterPredicate: () => {
          throw new Error('x');
        },
      }),
    ).toEqual([]);
  });

  test('diacritics fold with NFD normalization; off by default', () => {
    expect(foldText('Zürich', { ignoreDiacritics: true })).toBe('zurich');
    expect(foldText('Zürich')).toBe('zürich');
    expect(foldText('Zürich', { ignoreDiacritics: true })).toBe('zurich');
    const folded = filterOptions(model(), 'zurich', {
      filterMode: 'client',
      ignoreDiacritics: true,
    });
    expect(folded.map((o) => o.label)).toEqual(['Zürich']);
    expect(filterOptions(model(), 'zurich', { filterMode: 'client' })).toEqual(
      [],
    );
  });

  test('case sensitivity can be switched on', () => {
    expect(
      filterOptions(model(), 'z', { filterMode: 'client', ignoreCase: false }),
    ).toEqual([]);
  });

  test('filterFields from the option model decide which fields are matched', () => {
    const items = [{ n: 'Springfield', d: 'Illinois' }];
    const m = new OptionModel(items, { textField: 'n', descriptionField: 'd' });
    expect(filterOptions(m, 'ill', { filterMode: 'client' })).toEqual([]);
    m.update(undefined, { filterFields: ['label', 'description'] });
    expect(filterOptions(m, 'ill', { filterMode: 'client' })).toHaveLength(1);
  });
});
