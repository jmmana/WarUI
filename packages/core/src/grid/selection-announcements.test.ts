import { describe, expect, it } from 'vitest';
import {
  applySelectionAria,
  ariaSelectedValue,
  describeSelectionChange,
} from './selection-announcements.js';

describe('selection announcements', () => {
  it('describes each action with the new count', () => {
    expect(
      describeSelectionChange({
        action: 'select',
        selected: 2,
        total: 10,
        label: 'Ada',
      }),
    ).toBe('Ada selected. 2 of 10 selected.');
    expect(
      describeSelectionChange({ action: 'deselect', selected: 1, total: 10 }),
    ).toBe('Row deselected. 1 of 10 selected.');
    expect(
      describeSelectionChange({
        action: 'select-all',
        selected: 1000,
        total: 1000,
      }),
    ).toBe('All 1,000 rows selected.');
    expect(
      describeSelectionChange({ action: 'clear', selected: 0, total: 10 }),
    ).toBe('Selection cleared.');
    expect(
      describeSelectionChange({
        action: 'range',
        selected: 6,
        total: 10,
        label: 'A1 to C2',
      }),
    ).toBe('A1 to C2 selected. 6 of 10 selected.');
  });
  it('computes and applies aria-selected', () => {
    expect(ariaSelectedValue(false, true)).toBeUndefined();
    expect(ariaSelectedValue(true, false)).toBe('false');
    const grid = document.createElement('div');
    const row = document.createElement('div');
    applySelectionAria(grid, row, {
      multi: true,
      selectable: true,
      selected: true,
    });
    expect(grid.getAttribute('aria-multiselectable')).toBe('true');
    expect(row.getAttribute('aria-selected')).toBe('true');
    applySelectionAria(grid, row, {
      multi: true,
      selectable: false,
      selected: true,
    });
    expect(grid.hasAttribute('aria-multiselectable')).toBe(false);
    expect(row.hasAttribute('aria-selected')).toBe(false);
  });
});
