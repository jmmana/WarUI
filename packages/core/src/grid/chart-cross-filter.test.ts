import { describe, expect, it } from 'vitest';
import { GridCrossFilters } from './chart-cross-filter.js';

const rows = [
  { r: 'N', y: '2024' },
  { r: 'S', y: '2024' },
  { r: 'N', y: '2025' },
];
describe('cross filters', () => {
  it('click applies filter and other charts see filtered data', () => {
    const c = new GridCrossFilters();
    c.clickSegment('r', 'N');
    expect(c.apply(rows)).toHaveLength(2);
    expect(c.events).toHaveLength(1);
  });
  it('clear removes only cross filters', () => {
    const c = new GridCrossFilters([{ field: 'y', values: ['2024'] }]);
    c.clickSegment('r', 'N');
    expect(c.apply(rows)).toHaveLength(1);
    c.clearCrossFilters();
    expect(c.apply(rows)).toHaveLength(2);
    expect(c.activeFilters).toEqual([{ field: 'y', values: ['2024'] }]);
  });
});
