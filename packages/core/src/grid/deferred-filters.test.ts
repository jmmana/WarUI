import { describe, expect, it } from 'vitest';
import { createGridDeferredFilter } from './deferred-filters.js';

describe('deferred filters', () => {
  it('holds edits until applied', () => {
    const applied: string[] = [];
    const f = createGridDeferredFilter('a', 'deferred', (m) => applied.push(m));
    f.setDraft('b');
    expect(f.applied).toBe('a');
    expect(f.dirty).toBe(true);
    f.applyFilter();
    expect([f.applied, f.dirty, applied]).toEqual(['b', false, ['b']]);
  });
  it('cancel restores and immediate mode applies at once', () => {
    const f = createGridDeferredFilter('a');
    f.setDraft('x');
    f.cancelFilter();
    expect(f.draft).toBe('a');
    const i = createGridDeferredFilter('a', 'immediate');
    i.setDraft('z');
    expect(i.applied).toBe('z');
  });
});
