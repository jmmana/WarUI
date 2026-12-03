import { expect, it, vi } from 'vitest';
import { GridConfigError } from './create-grid.js';
import { createCheckboxSelection } from './checkbox-selection.js';

const keys = ['a', 'b', 'c', 'd', 'e'];
const make = (extra: Parameters<typeof createCheckboxSelection>[0] = {}) =>
  createCheckboxSelection({
    checkboxSelection: true,
    platform: 'other',
    getRowKeys: () => keys,
    ...extra,
  });

it('toggles only the clicked row and keeps the others', () => {
  const onSelectionChange = vi.fn();
  const s = make({ onSelectionChange });
  s.toggleCheckbox('a');
  s.toggleCheckbox('c');
  expect(s.getSelectedRowKeys()).toEqual(['a', 'c']);
  s.toggleCheckbox('a');
  expect(s.getSelectedRowKeys()).toEqual(['c']);
  expect(onSelectionChange).toHaveBeenCalledTimes(3);
});

it('applies range selection with Shift', () => {
  const s = make();
  s.toggleCheckbox('b');
  s.toggleCheckbox('d', { shiftKey: true });
  expect(s.getSelectedRowKeys()).toEqual(['b', 'c', 'd']);
});

it('ignores row clicks unless selectOnRowClick is true', () => {
  const s = make();
  expect(s.rowClick('a')).toBe(false);
  expect(s.getSelectedCount()).toBe(0);
  s.setSelectOnRowClick(true);
  s.toggleCheckbox('a');
  s.toggleCheckbox('b');
  expect(s.rowClick('c')).toBe(true);
  expect(s.getSelectedRowKeys()).toEqual(['c']);
  s.toggleCheckbox('d');
  expect(s.getSelectedRowKeys()).toEqual(['c', 'd']);
});

it('describes cells and the column', () => {
  const s = make({
    isRowSelectable: (k) => k !== 'b',
    getRowLabel: (k) => `Title ${k}`,
    checkboxColumnPinned: true,
    checkboxColumnWidth: 4,
  });
  s.toggleCheckbox('a');
  expect(s.getCell('a')).toEqual({
    kind: 'checkbox',
    checked: true,
    disabled: false,
    label: 'Select row: Title a',
  });
  expect(s.getCell('b').kind).toBe('disabled');
  expect(make({ isRowSelectable: () => false, nonSelectable: 'none' }).getCell('a').kind).toBe('none');
  expect(s.getColumn()).toMatchObject({ pinned: true, width: 24 });
  s.setCheckboxSelection(false);
  expect(s.getColumn()).toBeUndefined();
  expect(s.getCell('a').kind).toBe('none');
  expect(s.toggleCheckbox('c')).toBe(false);
});

it('renders a native checkbox and handles clicks', () => {
  const s = make();
  const cell = document.createElement('div');
  s.renderCell(cell, 'a');
  const input = cell.querySelector('input') as HTMLInputElement;
  expect(input.getAttribute('aria-label')).toBe('Select row: a');
  expect(input.tabIndex).toBe(-1);
  input.click();
  expect(s.isSelected('a')).toBe(true);
  const disabled = make({ isRowSelectable: () => false });
  const other = document.createElement('div');
  disabled.renderCell(other, 'a');
  expect((other.querySelector('input') as HTMLInputElement).disabled).toBe(true);
});

it('adds role and aria-checked to a custom control', () => {
  const s = make({
    renderSelectionCell: ({ document: d }) => d.createElement('span'),
  });
  s.toggleCheckbox('a');
  const cell = document.createElement('div');
  s.renderCell(cell, 'a');
  const span = cell.firstElementChild as HTMLElement;
  expect(span.getAttribute('role')).toBe('checkbox');
  expect(span.getAttribute('aria-checked')).toBe('true');
  expect(span.getAttribute('aria-label')).toBe('Select row: a');
  span.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
  expect(s.isSelected('a')).toBe(false);
});

it('validates options', () => {
  expect(() => make({ checkboxColumnWidth: 0 })).toThrow(GridConfigError);
  expect(() => make({ nonSelectable: 'x' as never })).toThrow(GridConfigError);
  expect(() => make({ renderSelectionCell: 1 as never })).toThrow(GridConfigError);
});
