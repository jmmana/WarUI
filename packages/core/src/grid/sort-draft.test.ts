import { describe, expect, it } from 'vitest';
import { createSortDraft } from './sort-draft.js';

const cols = ['name', 'dept', 'pay'];
describe('sort draft', () => {
  it('reorders the draft without touching the committed sort', () => {
    const d = createSortDraft({
      columns: cols,
      levels: [
        { columnId: 'name', direction: 'asc' },
        { columnId: 'dept', direction: 'asc' },
      ],
    });
    d.move(0, 1);
    expect(d.draft().map((l) => l.columnId)).toEqual(['dept', 'name']);
    expect(d.committed().map((l) => l.columnId)).toEqual(['name', 'dept']);
  });
  it('applies once and cancel discards drafts', () => {
    const seen: number[] = [];
    const d = createSortDraft({
      columns: cols,
      onChange: (l) => seen.push(l.length),
    });
    d.add({ columnId: 'pay', direction: 'desc' });
    d.duplicate(0);
    d.cancel();
    expect(d.draft()).toEqual([]);
    d.add({ columnId: 'pay', direction: 'desc' });
    expect(d.apply().applied).toBe(true);
    expect(seen).toEqual([1]);
  });
  it('rejects duplicates, deleted fields and removing locked levels', () => {
    const d = createSortDraft({
      columns: cols,
      levels: [{ columnId: 'name', direction: 'asc', locked: true }],
    });
    expect(d.remove(0)).toBe(false);
    d.add({ columnId: 'name', direction: 'desc' });
    d.add({ columnId: 'gone', direction: 'asc' });
    const r = d.apply();
    expect(r.applied).toBe(false);
    expect(r.issues.map((i) => i.code)).toEqual([
      'duplicate',
      'unknown-column',
    ]);
    expect(d.committed()).toHaveLength(1);
  });
});
