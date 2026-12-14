import { describe, expect, it } from 'vitest';
import { createDeferredResort } from './deferred-resort.js';

interface R {
  id: string;
  priority: number;
}
const data: R[] = [
  { id: 'a', priority: 1 },
  { id: 'b', priority: 2 },
  { id: 'c', priority: 3 },
];
const make = (mode?: 'immediate' | 'deferred') =>
  createDeferredResort(
    data,
    (r) => r.id,
    (x, y) => x.priority - y.priority,
    mode,
  );

describe('deferred resort', () => {
  it('updates the value but keeps the row in place until refresh', () => {
    const d = make();
    d.edit('a', { priority: 9 });
    expect(d.rows().map((r) => r.id)).toEqual(['a', 'b', 'c']);
    expect(d.rows()[0]!.priority).toBe(9);
    expect(d.sortDirty()).toBe(true);
    d.refreshSort();
    expect(d.rows().map((r) => r.id)).toEqual(['b', 'c', 'a']);
    expect(d.sortDirty()).toBe(false);
  });
  it('reorders at once in immediate mode and when switched to it', () => {
    const d = make('immediate');
    d.edit('a', { priority: 9 });
    expect(d.rows().map((r) => r.id)).toEqual(['b', 'c', 'a']);
    const e = make();
    e.edit('c', { priority: 0 });
    e.setMode('immediate');
    expect(e.rows()[0]!.id).toBe('c');
  });
  it('handles adds and deletes and keeps ties stable', () => {
    const d = make();
    d.add({ id: 'd', priority: 2 });
    expect(d.sortDirty()).toBe(true);
    d.refreshSort();
    expect(d.rows().map((r) => r.id)).toEqual(['a', 'b', 'd', 'c']);
    d.remove('b');
    expect(d.rows().map((r) => r.id)).toEqual(['a', 'd', 'c']);
  });
});
