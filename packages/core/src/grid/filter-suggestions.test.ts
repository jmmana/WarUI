import { describe, expect, it, vi } from 'vitest';
import {
  createGridSuggestionDebounce,
  suggestGridFilterValues,
} from './filter-suggestions.js';

describe('filter suggestions', () => {
  const values = ['Madrid', 'Malaga', 'Amsterdam', 'Madrid'];
  it('suggests prefixes first and respects min chars', () => {
    expect(suggestGridFilterValues(values, 'm')).toEqual([]);
    expect(suggestGridFilterValues(values, 'ma')).toEqual(['Madrid', 'Malaga']);
    expect(suggestGridFilterValues(values, 'am', { limit: 1 })).toEqual([
      'Amsterdam',
    ]);
  });
  it('debounces to the last call', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const d = createGridSuggestionDebounce(fn, 100);
    d('a');
    d('b');
    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('b');
    vi.useRealTimers();
  });
});
