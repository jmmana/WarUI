import { expect, it, vi } from 'vitest';
import { GridConfigError } from './create-grid.js';
import { createMultiRowSelection } from './multi-selection.js';

const ctrl = { ctrlKey: true };
const meta = { metaKey: true };

it('adds with Ctrl+click and keeps the existing selection', () => {
  const onSelectionChange = vi.fn();
  const s = createMultiRowSelection({ platform: 'other', onSelectionChange });
  s.click('a');
  expect(s.click('c', ctrl)).toBe(true);
  expect(s.getSelectedRowKeys()).toEqual(['a', 'c']);
  expect(onSelectionChange).toHaveBeenCalledTimes(2);
  expect(s.getSelectedCount()).toBe(2);
});

it('removes only the Ctrl+clicked selected row', () => {
  const s = createMultiRowSelection({
    platform: 'other',
    selectedRowKeys: ['a', 'b', 'c'],
  });
  s.click('b', ctrl);
  expect(s.getSelectedRowKeys()).toEqual(['a', 'c']);
});

it('resets to the clicked row on a plain click in modifier mode', () => {
  const s = createMultiRowSelection({
    platform: 'other',
    selectedRowKeys: ['a', 'b'],
  });
  s.click('c');
  expect(s.getSelectedRowKeys()).toEqual(['c']);
  expect(s.click('c')).toBe(false);
});

it('toggles on a plain click in click mode', () => {
  const s = createMultiRowSelection({
    platform: 'other',
    multiSelectTrigger: 'click',
  });
  s.click('a');
  s.click('b');
  expect(s.getSelectedRowKeys()).toEqual(['a', 'b']);
  s.click('a');
  expect(s.getSelectedRowKeys()).toEqual(['b']);
});

it('uses Meta on mac and does not hijack Ctrl+click', () => {
  const s = createMultiRowSelection({
    platform: 'mac',
    selectedRowKeys: ['a'],
  });
  expect(s.getModifierLabel()).toBe('Cmd');
  s.click('b', meta);
  expect(s.getSelectedRowKeys()).toEqual(['a', 'b']);
  expect(s.click('c', ctrl)).toBe(false);
  expect(s.getSelectedRowKeys()).toEqual(['a', 'b']);
});

it('ignores non-selectable rows and a double Ctrl+click restores the state', () => {
  const s = createMultiRowSelection({
    platform: 'other',
    isRowSelectable: (k) => k !== 'x',
  });
  expect(s.click('x', ctrl)).toBe(false);
  s.click('a', ctrl);
  s.click('a', ctrl);
  expect(s.getSelectedRowKeys()).toEqual([]);
});

it('reports aria values, modes and validates options', () => {
  const s = createMultiRowSelection({ platform: 'other' });
  expect(s.getAriaMultiselectable()).toBe('true');
  s.click('a');
  expect(s.getAriaSelected('a')).toBe('true');
  s.setSelectionMode('single');
  expect(s.getAriaMultiselectable()).toBe('false');
  s.setSelectionMode('none');
  expect(s.getSelectedRowKeys()).toEqual([]);
  expect(s.getAriaSelected('a')).toBeUndefined();
  expect(() =>
    createMultiRowSelection({ multiSelectTrigger: 'x' as never }),
  ).toThrow(GridConfigError);
  expect(() => s.setSelectionMode('x' as never)).toThrow(GridConfigError);
});
