import { describe, expect, it } from 'vitest';
import { createGridMeta } from './typed-metadata.js';

describe('typed metadata', () => {
  it('reads typed values by kind', () => {
    const m = createGridMeta<
      { team: string },
      { unit: string },
      { hint: string }
    >({
      grid: { team: 'ops' },
      columns: { price: { unit: 'EUR' } },
      filters: { price: { hint: 'max' } },
    });
    expect(m.getGridMeta()?.team).toBe('ops');
    expect(m.getColumnMeta('price')?.unit).toBe('EUR');
    expect(m.getFilterMeta('price')?.hint).toBe('max');
    expect(m.getMeta('columns', 'none')).toBeUndefined();
    expect(m.getMeta('grid')).toEqual({ team: 'ops' });
  });
});
