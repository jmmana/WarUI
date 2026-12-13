import { describe, expect, it } from 'vitest';
import { GridAlpineRegistry, createAlpineGrid } from './alpine-adapter.js';

describe('alpine adapter', () => {
  it('filter changes update the grid once', () => {
    const g = createAlpineGrid();
    g.updateOptions({ query: 'ada' });
    g.updateOptions({ query: 'ada' });
    expect(g.updates).toBe(1);
  });
  it('components keep independent queries', () => {
    const r = new GridAlpineRegistry();
    r.data('grid', () => createAlpineGrid());
    const a = r.instantiate('grid')!;
    const b = r.instantiate('grid')!;
    a.updateOptions({ query: 'x' });
    expect(b.query).toBe('');
  });
  it('destroy leaves no listeners', () => {
    const g = createAlpineGrid();
    g.destroy();
    g.updateOptions({ query: 'late' });
    expect(g.listeners).toBe(0);
    expect(g.query).toBe('');
  });
});
