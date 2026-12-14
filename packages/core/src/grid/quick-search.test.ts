import { describe, expect, it } from 'vitest';
import { parseGridSearchTerms, quickSearchGridRows } from './quick-search.js';

describe('quick search', () => {
  const rows = [
    { name: 'Ada Lovelace', city: 'London', secret: 'zeta' },
    { name: 'Alan Turing', city: 'Wilmslow', secret: 'alpha' },
  ];
  it('parses quoted phrases', () => {
    expect(parseGridSearchTerms('ada "alan t"')).toEqual(['ada', 'alan t']);
  });
  it('all vs any', () => {
    expect(quickSearchGridRows(rows, 'ada london')).toHaveLength(1);
    expect(
      quickSearchGridRows(rows, 'ada turing', { mode: 'any' }),
    ).toHaveLength(2);
    expect(quickSearchGridRows(rows, 'ada turing')).toHaveLength(0);
  });
  it('hidden columns are excluded unless requested', () => {
    expect(
      quickSearchGridRows(rows, 'zeta', { hiddenColumns: ['secret'] }),
    ).toHaveLength(0);
    expect(
      quickSearchGridRows(rows, 'zeta', {
        hiddenColumns: ['secret'],
        searchHiddenColumns: true,
      }),
    ).toHaveLength(1);
  });
});
