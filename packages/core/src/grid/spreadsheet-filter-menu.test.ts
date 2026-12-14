import { describe, expect, it } from 'vitest';
import { createGridValueMenu } from './spreadsheet-filter-menu.js';

describe('spreadsheet filter menu', () => {
  it('toggles and searches', () => {
    const m = createGridValueMenu(['Apple', 'Apricot', 'Banana']);
    m.clearAll('ap');
    expect(m.selected).toEqual(['Banana']);
    m.toggle('Apple');
    expect(m.list('ap').map((x) => x.checked)).toEqual([true, false]);
    m.selectAll();
    expect(m.selected).toHaveLength(3);
  });
});
