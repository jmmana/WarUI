/* eslint-disable @typescript-eslint/no-floating-promises, @typescript-eslint/no-unnecessary-type-assertion, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/require-await, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment */
import { afterEach, expect, test, vi } from 'vitest';
import {
  treeClickToggle,
  treeDelay,
  treeMake as make,
  treeRow,
} from './tree-grid-test-kit.js';
import type { WarTreeGrid } from './war-tree-grid.js';

type G = WarTreeGrid;
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const org = () => [
  {
    id: 'a',
    name: 'Alpha',
    code: 'A',
    children: [
      { id: 'a1', name: 'Alpine', code: 'A1', children: [{ id: 'a1x', name: 'Deep', code: 'X' }] },
      { id: 'a2', name: 'Apex', code: 'A2' },
    ],
  },
  { id: 'b', name: 'Beta', code: 'B', children: [{ id: 'b1', name: 'Bravo', code: 'B1' }] },
  { id: 'c', name: 'Gamma', code: 'C' },
];
const cols = [{ field: 'name' }, { field: 'code' }];
const grid = async (p: Record<string, unknown> = {}, d: unknown = org()) =>
  make({ columns: cols, ...p }, d);
const settle = async (el: G) => {
  await el.updateComplete;
  await el.updateComplete;
  await treeDelay(0);
};
const rowEl = (el: G, id: string) => treeRow(el, id)!;
const exp = (el: G) => [...el.getExpansionState().expanded].sort();
void [rowEl, treeClickToggle];

// ------------------------------------------------------------------ A13-F01
test('TREE-A13-F01 defaults apply on first render, later changes are ignored, remount re-applies', async () => {
  const el = await grid({ defaultExpandedKeys: ['a', 'b'], defaultSelectedKeys: ['c'], selectionMode: 'multiple' });
  await settle(el);
  expect(exp(el)).toEqual(['a', 'b']);
  expect(el.getSelectedKeys()).toEqual(['c']);
  el.defaultExpandedKeys = ['a1'];
  await settle(el);
  expect(exp(el)).toEqual(['a', 'b']);
  el.remove();
  const again = await grid({ defaultExpandedKeys: ['a1', 'a'] });
  await settle(again);
  expect(exp(again)).toEqual(['a', 'a1']);
});
test('TREE-A13-F01 unknown default keys are ignored with one warning; sort and focus defaults apply', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const el = await grid({
    defaultExpandedKeys: ['nope', 'b'],
    defaultSortModel: [{ colId: 'name', sort: 'desc' }],
    defaultFocusedKey: 'c',
  });
  await settle(el);
  expect(exp(el)).toEqual(['b']);
  expect(el.getRows().map((r: any) => r.key)[0]).toBe('c');
  expect(warn.mock.calls.flat().join(' ')).toMatch(/nope/);
  warn.mockRestore();
});
test('TREE-A13-F01 onExpandedChange and onSelectionChange report the full next set after user actions', async () => {
  const exps: any[] = [];
  const sels: any[] = [];
  const el = await grid({
    defaultExpandedKeys: ['a'],
    selectionMode: 'multiple',
    getRowKey: (r: any) => r.id,
    onExpandedChange: (d: unknown) => exps.push(d),
    onSelectionChange: (d: unknown) => sels.push(d),
  });
  await settle(el);
  exps.length = 0;
  await treeClickToggle(el, 'b');
  expect(exps.at(-1)).toMatchObject({ nextKeys: expect.arrayContaining(['a', 'b']), key: 'b', expanded: true, source: 'user' });
  el.selectRows(['c']);
  await settle(el);
  expect(sels.at(-1).nextKeys).toEqual(['c']);
});

// ------------------------------------------------------------------ A13-F02
test('TREE-A13-F02 controlled expansion mirrors the prop; handlers get next keys and source', async () => {
  const seen: any[] = [];
  const el = await grid({ expandedKeys: ['a'], onExpandedChange: (d: unknown) => seen.push(d) });
  await settle(el);
  expect(exp(el)).toEqual(['a']);
  await treeClickToggle(el, 'b');
  await settle(el);
  expect(seen).toEqual([{ nextKeys: ['a', 'b'], key: 'b', expanded: true, source: 'user' }]);
  expect(exp(el)).toEqual(['a']);
  el.expandedKeys = ['a', 'b'];
  await settle(el);
  expect(exp(el)).toEqual(['a', 'b']);
  expect(seen).toHaveLength(1);
  el.expandedKeys = [];
  await settle(el);
  expect(exp(el)).toEqual([]);
});
test('TREE-A13-F02 selection is controlled independently', async () => {
  const seen: any[] = [];
  const el = await grid({ selectionMode: 'multiple', selectedKeys: ['c'], onSelectionChange: (d: unknown) => seen.push(d) });
  await settle(el);
  expect(el.getSelectedKeys()).toEqual(['c']);
  el.toggleRowSelection('a');
  await settle(el);
  expect(el.getSelectedKeys()).toEqual(['c']);
  expect(seen.at(-1).nextKeys.sort()).toEqual(['a', 'c']);
  await treeClickToggle(el, 'a');
  await settle(el);
  expect(exp(el)).toContain('a');
  el.selectedKeys = ['a', 'c'];
  await settle(el);
  expect(el.getSelectedKeys().sort()).toEqual(['a', 'c']);
});
test('TREE-A13-F02 switching controlled to uncontrolled warns exactly once', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const el = await grid({ expandedKeys: ['a'] });
  await settle(el);
  el.expandedKeys = undefined;
  await settle(el);
  el.expandedKeys = ['a'];
  await settle(el);
  el.expandedKeys = undefined;
  await settle(el);
  const hits = warn.mock.calls.filter((c) => /controlled and uncontrolled/.test(c.join(' ')));
  expect(hits).toHaveLength(1);
  warn.mockRestore();
});
