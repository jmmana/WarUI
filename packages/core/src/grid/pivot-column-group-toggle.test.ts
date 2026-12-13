import { describe, expect, it } from 'vitest';
import { GridPivotColumnGroups } from './pivot-column-group-toggle.js';

const groups = [
  { path: ['2024'], leaves: ['Q1', 'Q2'] },
  { path: ['2025'], leaves: ['Q1'] },
];
describe('column groups', () => {
  it('collapsed shows only subtotal and fires event with key path', () => {
    const g = new GridPivotColumnGroups(groups, true);
    g.setExpanded(['2024'], false);
    expect(g.visibleColumns()).toEqual([
      '2024 subtotal',
      'Q1',
      '2025 subtotal',
    ]);
    expect(g.toggleEvents[0]).toEqual({ path: ['2024'], expanded: false });
  });
  it('state survives recompute when keys exist', () => {
    const g = new GridPivotColumnGroups(groups, true);
    g.setExpanded(['2024'], false);
    g.recompute([{ path: ['2024'], leaves: ['Q1', 'Q2', 'Q3'] }]);
    expect(g.isExpanded(['2024'])).toBe(false);
    g.recompute([{ path: ['2026'], leaves: [] }]);
    expect(g.isExpanded(['2024'])).toBe(true);
  });
  it('no subtotals hides chevron and refuses collapse', () => {
    const g = new GridPivotColumnGroups(groups, false);
    expect(g.chevronVisible()).toBe(false);
    expect(g.setExpanded(['2024'], false)).toBe(false);
  });
});
