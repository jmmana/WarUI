import { describe, expect, it } from 'vitest';
import { createCellNotes } from './cell-notes.js';

describe('cell notes', () => {
  it('keys notes by row and column and ignores blank text', () => {
    const notes = createCellNotes();
    notes.set('r1', 'price', 'Check with finance');
    expect(notes.hasNote('r1', 'price')).toBe(true);
    expect(notes.hasNote('r1', 'name')).toBe(false);
    notes.set('r1', 'price', '  ');
    expect(notes.list()).toEqual([]);
  });
  it('saves through the provider and keeps failures unsaved', async () => {
    const sent: unknown[] = [];
    let fail = true;
    const notes = createCellNotes({
      save: (n) => {
        if (fail) return Promise.reject(new Error('x'));
        sent.push(...n);
        return Promise.resolve();
      },
    });
    notes.set('r1', 'a', 'hi');
    expect(await notes.flush()).toEqual({ saved: 0, failed: true });
    expect(notes.get('r1', 'a')?.saved).toBe(false);
    fail = false;
    expect(await notes.flush()).toEqual({ saved: 1, failed: false });
    expect(notes.get('r1', 'a')?.saved).toBe(true);
    expect(sent).toHaveLength(1);
  });
  it('drops the notes of a deleted row', () => {
    const notes = createCellNotes();
    notes.set('r1', 'a', 'x');
    notes.set('r2', 'a', 'y');
    notes.removeRow('r1');
    expect(notes.list().map((n) => n.rowId)).toEqual(['r2']);
  });
});
