import { describe, expect, it } from 'vitest';
import { insertMention, parseMentions, searchMentions } from './ai-mentions.js';

const rows = [
  { id: '1', name: 'Ada Lovelace' },
  { id: '2', name: 'Alan Turing' },
];
describe('mentions', () => {
  it('searches within allowed ids', () => {
    expect(searchMentions(rows, 'a', { searchFields: ['name'] })).toHaveLength(
      2,
    );
    expect(
      searchMentions(rows, 'a', {
        searchFields: ['name'],
        allowedIds: new Set(['2']),
      }),
    ).toEqual([rows[1]]);
  });
  it('round-trips ids', () => {
    const t = insertMention('Show ', rows[0]!, 'Ada');
    expect(parseMentions(t)).toEqual([{ label: 'Ada', id: '1' }]);
  });
});
