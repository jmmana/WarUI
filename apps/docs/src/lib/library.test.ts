import { describe, expect, it } from 'vitest';
import planned from '../../../../docs/progress/planned.json';
import { sectionsOf } from './library.js';
import { THUMBNAILS, thumbOf } from './library-thumbs.js';
import { compare } from './library-sort.js';

describe('components library data', () => {
  it('places every catalog component in exactly one section', () => {
    const names = sectionsOf(planned).flatMap((section) =>
      section.items.map((item) => item.component),
    );
    expect(new Set(names).size).toBe(planned.length);
    expect(names).toHaveLength(planned.length);
  });

  it('draws a distinct thumbnail for every component, with no fallback', () => {
    const names = planned.map((item) => item.component).sort();
    expect(Object.keys(THUMBNAILS).sort()).toEqual(names);
    expect(new Set(names.map(thumbOf)).size).toBe(names.length);
    for (const entry of names.flatMap((name) => thumbOf(name).split(';')))
      expect(entry).toMatch(/^[rtclpf] [-\w. ]+$/i);
    expect(() => thumbOf('WarUnknown')).toThrow('No thumbnail');
  });

  it('sorts by progress, name and number', () => {
    const items = [
      { number: 2, name: 'B', pct: 10, status: 'progress' },
      { number: 1, name: 'C', pct: 0, status: 'planned' },
      { number: 3, name: 'A', pct: 100, status: 'available' },
    ];
    const order = (key: Parameters<typeof compare>[0]) =>
      [...items].sort(compare(key)).map((item) => item.name);
    expect(order('number')).toEqual(['C', 'B', 'A']);
    expect(order('progress')).toEqual(['A', 'B', 'C']);
    expect(order('name')).toEqual(['A', 'B', 'C']);
    expect(order('status')).toEqual(['A', 'B', 'C']);
  });
});
