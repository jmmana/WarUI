import { describe, expect, it } from 'vitest';
import { createGridFactory } from './grid-factory.js';

describe('grid factory', () => {
  it('merges defaults, overrides and shared registries', () => {
    const f = createGridFactory({
      defaults: { pageSize: 25, sortable: true },
      cellRenderers: { badge: 'B' },
    });
    f.registerCellRenderer('link', 'L');
    expect(f.createGrid({ pageSize: 10 })).toEqual({
      pageSize: 10,
      sortable: true,
      cellRenderers: { badge: 'B', link: 'L' },
    });
  });
});
