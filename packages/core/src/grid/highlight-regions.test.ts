import { describe, expect, it } from 'vitest';
import { createHighlightRegions } from './highlight-regions.js';

describe('highlight regions', () => {
  it('normalises, overlaps and removes by name', () => {
    const h = createHighlightRegions();
    h.set({ name: 'a', top: 3, left: 3, bottom: 1, right: 1 });
    h.set({ name: 'b', top: 2, left: 2, bottom: 5, right: 5 });
    expect(h.at(2, 2)).toEqual(['a', 'b']);
    expect(h.at(0, 0)).toEqual([]);
    expect(h.remove('a')).toBe(true);
    expect(h.at(2, 2)).toEqual(['b']);
  });
  it('clips to the viewport and leaves stored geometry alone', () => {
    const h = createHighlightRegions();
    h.set({ name: 'a', top: 0, left: 0, bottom: 100, right: 3 });
    h.set({ name: 'far', top: 500, left: 0, bottom: 510, right: 3 });
    const v = h.visible({ top: 10, left: 2, bottom: 20, right: 9 });
    expect(v).toEqual([{ name: 'a', top: 10, left: 2, bottom: 20, right: 3 }]);
    expect(h.list()[0]!.bottom).toBe(100);
  });
});
