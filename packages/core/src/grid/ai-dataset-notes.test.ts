import { describe, expect, it } from 'vitest';
import { danglingAiNotes, searchAiNotes } from './ai-dataset-notes.js';

const notes = [
  { target: 'amt', text: 'Amounts are in cents' },
  { target: 'gone', text: 'x' },
];
describe('ai notes', () => {
  it('finds relevant notes', () => {
    expect(searchAiNotes(notes, 'total amt')).toHaveLength(1);
  });
  it('flags missing columns', () => {
    expect(danglingAiNotes(notes, ['amt'])).toEqual([notes[1]]);
  });
});
