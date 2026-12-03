import { expect, it } from 'vitest';
import { createMultiRowSelection } from './multi-selection.js';

const order = Array.from({ length: 50 }, (_, i) => `r${i + 1}`);
const shift = { shiftKey: true };
const both = { shiftKey: true, ctrlKey: true };
const make = (
  extra: Partial<Parameters<typeof createMultiRowSelection>[0]> = {},
  keys: () => readonly string[] = () => order,
) =>
  createMultiRowSelection({
    platform: 'other',
    getRowKeys: keys,
    ...extra,
  });

it('selects the inclusive range between anchor and target', () => {
  const s = make();
  s.click('r10');
  expect(s.getSelectionAnchor()).toBe('r10');
  s.click('r40', shift);
  expect(s.getSelectedCount()).toBe(31);
  s.click('r5', shift);
  expect(s.getSelectedRowKeys()[0]).toBe('r5');
  expect(s.getSelectedCount()).toBe(6);
  expect(s.getSelectionAnchor()).toBe('r10');
});

it('replaces a repeated range from the same anchor', () => {
  const s = make();
  s.click('r10');
  s.click('r20', shift);
  s.click('r12', shift);
  expect(s.getSelectedRowKeys()).toEqual(['r10', 'r11', 'r12']);
});

it('unions the range with Ctrl+Shift', () => {
  const s = make();
  s.click('r1');
  s.click('r30', { ctrlKey: true });
  s.setSelectionAnchor('r10');
  s.click('r12', both);
  expect(s.getSelectedRowKeys()).toEqual(['r1', 'r30', 'r10', 'r11', 'r12']);
});

it('acts as a plain click without an anchor', () => {
  const s = make();
  s.click('r7', shift);
  expect(s.getSelectedRowKeys()).toEqual(['r7']);
  expect(s.getSelectionAnchor()).toBe('r7');
});

it('skips non-selectable rows', () => {
  const s = make({ isRowSelectable: (k) => k !== 'r3' });
  s.click('r1');
  s.click('r5', shift);
  expect(s.getSelectedRowKeys()).toEqual(['r1', 'r2', 'r4', 'r5']);
});

it('follows the current displayed order', () => {
  let current = order;
  const s = make({}, () => current);
  s.click('r1');
  current = [...order].reverse();
  s.click('r3', shift);
  expect(s.getSelectedRowKeys()).toEqual(['r3', 'r2', 'r1']);
});

it('falls back to a plain click when the anchor is not displayed', () => {
  let current = order;
  const s = make({ selectionAnchor: 'r2' }, () => current);
  current = order.filter((k) => k !== 'r2');
  s.click('r6', shift);
  expect(s.getSelectedRowKeys()).toEqual(['r6']);
  expect(s.getSelectionAnchor()).toBe('r6');
});
