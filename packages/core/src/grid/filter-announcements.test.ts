import { describe, expect, it } from 'vitest';
import { afterEach, vi } from 'vitest';
import {
  createFilterAnnouncer,
  describeFilterResult,
} from './filter-announcements.js';

afterEach(() => vi.useRealTimers());

describe('filter announcements', () => {
  it('describes results', () => {
    expect(
      describeFilterResult({ shown: 3, total: 1200, activeFilters: 2 }),
    ).toBe('3 rows of 1,200 match 2 filters.');
    expect(
      describeFilterResult({ shown: 1, total: 10, activeFilters: 1 }),
    ).toBe('1 row of 10 match 1 filter.');
    expect(
      describeFilterResult({ shown: 0, total: 10, activeFilters: 1 }),
    ).toBe('No rows match the filter. 10 rows are hidden.');
    expect(
      describeFilterResult({ shown: 10, total: 10, activeFilters: 0 }),
    ).toBe('Filters cleared. Showing all 10 rows.');
  });
  it('speaks only the last update while typing', () => {
    vi.useFakeTimers();
    const spoken: string[] = [];
    const a = createFilterAnnouncer((m) => spoken.push(m), 300);
    a.update({ shown: 9, total: 10, activeFilters: 1 });
    a.update({ shown: 4, total: 10, activeFilters: 1 });
    vi.advanceTimersByTime(300);
    expect(spoken).toEqual(['4 rows of 10 match 1 filter.']);
    a.update({ shown: 1, total: 10, activeFilters: 1 });
    a.cancel();
    vi.advanceTimersByTime(1000);
    expect(spoken.length).toBe(1);
  });
});
