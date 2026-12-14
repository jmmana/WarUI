import { describe, expect, it } from 'vitest';
import { createGridRefilter } from './refilter-after-edit.js';

describe('refilter after edit', () => {
  it('immediate mode refreshes for relevant columns only', () => {
    let n = 0;
    const r = createGridRefilter(['status'], 'immediate', () => n++);
    r.onCellEdited('note');
    r.onCellEdited('status');
    expect(n).toBe(1);
    expect(r.filterDirty).toBe(false);
  });
  it('manual mode marks dirty until refreshed', () => {
    const r = createGridRefilter(['status'], 'manual');
    r.onCellEdited('status');
    expect(r.filterDirty).toBe(true);
    r.refreshFilters();
    expect(r.filterDirty).toBe(false);
  });
});
