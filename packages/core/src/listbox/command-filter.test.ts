import { describe, expect, it, vi } from 'vitest';
import {
  filterCommands,
  formatResultsAnnouncement,
  resolveMatchStrategy,
  type CommandItem,
} from './command-filter.js';

const mk = (...titles: string[]): CommandItem[] =>
  titles.map((title, i) => ({ id: `id${i}`, title }));

const titles = (items: readonly CommandItem[], query: string, options = {}) =>
  filterCommands(items, query, options).items.map((i) => i.title);

describe('COMM-A04-F01 default substring matching', () => {
  const items = mk(
    'Autosave Settings',
    'Save File',
    'Open File',
    'Save All',
    'Close Editor',
  );

  it('resolves an unset strategy to substring', () => {
    expect(resolveMatchStrategy()).toBe('substring');
    expect(resolveMatchStrategy('prefix')).toBe('prefix');
  });

  it('matches anywhere in the title and ranks prefix before substring', () => {
    expect(titles(items, 'save')).toEqual([
      'Save File',
      'Save All',
      'Autosave Settings',
    ]);
  });

  it('matches "ave" in Save File and Autosave Settings', () => {
    expect(titles(items, 'ave')).toEqual(
      expect.arrayContaining(['Save File', 'Autosave Settings']),
    );
  });

  it('is case-insensitive by default', () => {
    expect(titles(items, 'SAVE')).toEqual(titles(items, 'save'));
  });

  it('respects caseSensitive', () => {
    const data = mk('SAVE FILE', 'Save File');
    expect(titles(data, 'SAVE', { caseSensitive: true })).toEqual([
      'SAVE FILE',
    ]);
    expect(titles(items, 'SAVE', { caseSensitive: true })).toEqual([]);
  });

  it('matches regex metacharacters literally', () => {
    const data = mk('a.*(b', 'abc', 'a(b');
    expect(titles(data, '.*(')).toEqual(['a.*(b']);
  });

  it('treats a whitespace-only query as empty', () => {
    expect(titles(items, '   ', { emptyQueryResults: 'none' })).toEqual([]);
    expect(titles(items, '   ')).toHaveLength(5);
  });

  it('returns no results for a query longer than every title', () => {
    expect(titles(items, 'x'.repeat(100))).toEqual([]);
  });

  it('calls onResultsChange once with the ordered ids', () => {
    const onResultsChange = vi.fn();
    filterCommands(items, 'save', { onResultsChange });
    expect(onResultsChange).toHaveBeenCalledTimes(1);
    expect(onResultsChange).toHaveBeenCalledWith({
      query: 'save',
      ids: ['id1', 'id3', 'id0'],
      totalMatches: 3,
      rendered: 3,
      hidden: 0,
    });
  });
});

describe('COMM-A04-F02 empty query and result limits', () => {
  const items = mk('A', 'B', 'C', 'D', 'E');

  it('none renders nothing', () => {
    expect(titles(items, '', { emptyQueryResults: 'none' })).toEqual([]);
  });

  it('all returns source order truncated to maxResults', () => {
    expect(
      titles(items, '', { emptyQueryResults: 'all', maxResults: 3 }),
    ).toEqual(['A', 'B', 'C']);
  });

  it('a custom list keeps the given order and skips unknown ids', () => {
    const onWarn = vi.fn();
    const result = filterCommands(items, '', {
      emptyQueryResults: ['id3', 'missing', 'id0', 'id3'],
      onWarn,
    });
    expect(result.ids).toEqual(['id3', 'id0']);
    expect(result.totalMatches).toBe(2);
  });

  it('reports totalMatches before truncation', () => {
    const onResultsChange = vi.fn();
    filterCommands(items, '', { maxResults: 2, onResultsChange });
    expect(onResultsChange).toHaveBeenCalledWith(
      expect.objectContaining({ totalMatches: 5, rendered: 2, hidden: 3 }),
    );
  });

  it('ranks first, then truncates', () => {
    const data = mk('Autosave Settings', 'Save File');
    expect(titles(data, 'save', { maxResults: 1 })).toEqual(['Save File']);
  });

  it.each([0, -1, Number.NaN])(
    'maxResults=%s warns and uses the default',
    (maxResults) => {
      const onWarn = vi.fn();
      const result = filterCommands(items, '', { maxResults, onWarn });
      expect(onWarn).toHaveBeenCalledTimes(1);
      expect(result.rendered).toBe(5);
    },
  );

  it('accepts Infinity without a warning', () => {
    const onWarn = vi.fn();
    filterCommands(items, '', { maxResults: Infinity, onWarn });
    expect(onWarn).not.toHaveBeenCalled();
  });
});

describe('COMM-A04-F03 prefix strategy', () => {
  const items = mk(
    'git commit',
    'digit format',
    'git push',
    'github login',
    'Git status',
  );
  const prefix = { matchStrategy: 'prefix' as const };

  it('matches only titles that start with the query', () => {
    expect(titles(items, 'git', prefix)).toEqual([
      'git commit',
      'git push',
      'github login',
      'Git status',
    ]);
  });

  it('returns nothing for "it" under prefix but something under substring', () => {
    expect(titles(items, 'it', prefix)).toEqual([]);
    expect(titles(items, 'it').length).toBeGreaterThan(0);
  });

  it('trims leading whitespace', () => {
    expect(titles(items, '   git p', prefix)).toEqual(['git push']);
  });

  it('keeps trailing whitespace significant', () => {
    expect(titles(items, 'git ', prefix)).toEqual([
      'git commit',
      'git push',
      'Git status',
    ]);
  });

  it('matches a query equal to the full title', () => {
    expect(titles(items, 'git push', prefix)).toEqual(['git push']);
  });

  it('never matches an empty title for a non-empty query', () => {
    expect(titles(mk('', 'git'), 'g', prefix)).toEqual(['git']);
  });

  it('respects caseSensitive', () => {
    expect(
      titles(items, 'Git', { ...prefix, caseSensitive: true }),
    ).toEqual(['Git status']);
  });
});

describe('formatResultsAnnouncement', () => {
  it('announces counts and the hidden hint', () => {
    expect(formatResultsAnnouncement({ rendered: 0, hidden: 0 })).toBe(
      'No results',
    );
    expect(formatResultsAnnouncement({ rendered: 1, hidden: 0 })).toBe(
      '1 result',
    );
    expect(formatResultsAnnouncement({ rendered: 3, hidden: 0 })).toBe(
      '3 results',
    );
    expect(formatResultsAnnouncement({ rendered: 20, hidden: 5 })).toBe(
      '20 results, +5 more',
    );
  });
});