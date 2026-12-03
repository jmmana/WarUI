import { expect, it, vi } from 'vitest';
import { GridConfigError } from './create-grid.js';
import {
  createRowSelection,
  isInteractiveTarget,
  resolveRowKey,
} from './single-selection.js';

it('selects exactly one row and replaces the previous key', () => {
  const onSelectionChange = vi.fn();
  const s = createRowSelection({ onSelectionChange });
  expect(s.click('a')).toBe(true);
  expect(s.getSelectedRowKeys()).toEqual(['a']);
  s.click('b');
  expect(s.getSelectedRowKeys()).toEqual(['b']);
  expect(s.click('b')).toBe(false);
  expect(onSelectionChange).toHaveBeenCalledTimes(2);
  s.setSelectedRowKeys(['x', 'y']);
  expect(s.getSelectedRowKeys()).toEqual(['x']);
});

it('deselects on click only when allowed', () => {
  const s = createRowSelection({ selectedRowKeys: ['a'] });
  s.click('a');
  expect(s.getSelectedRowKeys()).toEqual(['a']);
  s.setAllowDeselectOnClick(true);
  s.click('a');
  expect(s.getSelectedRowKeys()).toEqual([]);
});

it('ignores clicks in none mode and reports aria values', () => {
  const s = createRowSelection({ selectionMode: 'none' });
  expect(s.click('a')).toBe(false);
  expect(s.getSelectedRowKeys()).toEqual([]);
  expect(s.getAriaSelected('a')).toBeUndefined();
  s.setSelectionMode('single');
  s.click('a');
  expect(s.getAriaSelected('a')).toBe('true');
  expect(s.getAriaSelected('b')).toBe('false');
  expect(s.getAriaMultiselectable()).toBe('false');
  s.setSelectionMode('none');
  expect(s.getSelectedRowKeys()).toEqual([]);
  expect(() => s.setSelectionMode('x' as never)).toThrow(GridConfigError);
});

it('handles an empty data source and rowKey fallbacks', () => {
  const s = createRowSelection();
  expect(s.getSelectedRowKeys()).toEqual([]);
  expect(resolveRowKey({ id: 7 }, 3, 'id')).toBe('7');
  expect(resolveRowKey({ id: 7 }, 3)).toBe('3');
  expect(resolveRowKey({ id: 7 }, 3, (r) => `k${r.id}`)).toBe('k7');
  expect(() => resolveRowKey({ id: 1 }, 0, () => undefined)).toThrow(
    GridConfigError,
  );
});

it('detects interactive content inside a row', () => {
  const row = document.createElement('div');
  const button = document.createElement('button');
  const cell = document.createElement('span');
  row.append(cell, button);
  expect(isInteractiveTarget(button, row)).toBe(true);
  expect(isInteractiveTarget(cell, row)).toBe(false);
  expect(isInteractiveTarget(null, row)).toBe(false);
});
