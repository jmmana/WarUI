import { describe, expect, it } from 'vitest';
import { createGridDerivedTables } from './derived-tables.js';

describe('derived tables', () => {
  it('refreshes from the live view and tracks chains', () => {
    const base = [1, 2, 3, 4];
    const d = createGridDerivedTables();
    const big = d.promoteView('base', 'big', () => base.filter((n) => n > 2));
    const huge = d.promoteView('big', 'huge', () =>
      big.rows.filter((n) => n > 3),
    );
    expect(huge.rows).toEqual([4]);
    base.push(5);
    big.refresh();
    expect(huge.refresh()).toEqual([4, 5]);
    expect(d.getDerivationChain('huge')).toEqual(['base', 'big', 'huge']);
  });
});
