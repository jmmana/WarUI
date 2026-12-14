import { describe, expect, it } from 'vitest';
import { createFamilyPins } from './pin-with-family.js';

const rows = [
  { id: 'a', parentId: null },
  { id: 'a1', parentId: 'a' },
  { id: 'a1x', parentId: 'a1' },
  { id: 'a2', parentId: 'a' },
  { id: 'b', parentId: null },
];
describe('GRID-A19-F39 pin with parents or children', () => {
  it('pins parents and descendants and keeps the hierarchy order and indentation', () => {
    const p = createFamilyPins(rows);
    p.pinRow('a1', { includeParents: true, includeChildren: true });
    expect(p.area()).toEqual([
      { id: 'a', level: 0, position: 'top' },
      { id: 'a1', level: 1, position: 'top' },
      { id: 'a1x', level: 2, position: 'top' },
    ]);
  });
  it('unpinning the main row removes the whole set but not rows pinned separately', () => {
    const p = createFamilyPins(rows);
    p.pinRow('b', { position: 'bottom' });
    p.pinRow('a', { includeChildren: true });
    expect(p.unpinRow('a')).toEqual(['b']);
  });
  it('limits very large branches with a warning', () => {
    const p = createFamilyPins(rows);
    const r = p.pinRow('a', { includeChildren: true, maxChildren: 2 });
    expect(r.warning).toMatch(/3 rows/u);
    expect(r.pinned).toEqual(['a']);
  });
});
