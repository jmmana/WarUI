import './autocomplete-feature-all.js';
import { describe, expect, it, vi } from 'vitest';
import {
  AutoCompleteLabelResolver,
  AutoCompleteSharedLookup,
  autoCompleteCascade,
  autoCompleteResetChild,
  autoCompleteResolveLabels,
  autoCompleteSortValue,
} from './autocomplete-lookup.js';

const items = [
  { key: 1, label: 'Germany' },
  { key: 2, label: 'Japan' },
];

describe('lookup helpers', () => {
  it('F10 resolver batches missing keys once and shares in-flight ones', async () => {
    const fetch = vi.fn((keys: readonly number[]) =>
      Promise.resolve(items.filter((i) => keys.includes(i.key))),
    );
    const r = new AutoCompleteLabelResolver<number>(fetch);
    r.seed([{ key: 1, label: 'Germany' }]);
    const [a, b] = await Promise.all([r.resolve([1, 2]), r.resolve([2])]);
    expect(a.get(2)).toBe('Japan');
    expect(b.get(2)).toBe('Japan');
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith([2]);
  });
  it('F19 label-to-key resolution reports unmatched text', () => {
    const r = autoCompleteResolveLabels([' japan ', 'Mars'], items);
    expect(r.matched).toEqual([{ text: ' japan ', key: 2 }]);
    expect(r.unmatched).toEqual(['Mars']);
  });
  it('F14 reset policies', () => {
    expect(autoCompleteResetChild('clear', 'x', ['x'])).toBe('clear');
    expect(autoCompleteResetChild('keep-if-valid', 'x', ['x'])).toBe('keep');
    expect(autoCompleteResetChild('keep-if-valid', 'y', ['x'])).toBe('clear');
    expect(autoCompleteResetChild('ask', 'y', ['x'])).toBe('ask');
  });
  it('F15 cascade clears invalid descendants down a chain', () => {
    const geo: Record<string, string[]> = { FR: ['Paris'], JP: ['Tokyo'] };
    const row = { country: 'JP', city: 'Paris' };
    const out = autoCompleteCascade(row, 'country', [
      { field: 'country', valid: () => ['FR', 'JP'] },
      { field: 'city', valid: (r) => geo[String(r.country)] ?? [] },
    ]);
    expect(out.row.city).toBeNull();
    expect(out.cleared).toEqual(['city']);
  });
  it('F20 shared lookup reuses results across callers', async () => {
    const search = vi.fn(() => Promise.resolve(items));
    const shared = new AutoCompleteSharedLookup<number>(search);
    await shared.query('a');
    await shared.query('a');
    expect(search).toHaveBeenCalledTimes(1);
    expect(shared.hits).toBe(1);
  });
  it('F23 sorts by label, or by key on request', () => {
    expect(autoCompleteSortValue(items[1])).toBe('Japan');
    expect(autoCompleteSortValue(items[1], 'key')).toBe('2');
  });
});
