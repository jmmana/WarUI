import { expect, it } from 'vitest';
import { createTreePicker, type TreePickerNode } from './tree-picker.js';

const tree: TreePickerNode[] = [
  {
    id: 'a',
    name: 'Hardware',
    children: [
      { id: 'a1', name: 'Laptops' },
      { id: 'a2', name: 'Phones' },
    ],
  },
  { id: 'b', name: 'Software', lazy: true },
];
it('only allows leaves by default and any node when configured', () => {
  const p = createTreePicker({ treeData: tree });
  expect(p.pick('a')).toEqual({ ok: false, reason: 'not-selectable' });
  expect(p.pick('a1').ok).toBe(true);
  expect(p.pick('zz').reason).toBe('missing');
  const any = createTreePicker({ treeData: tree, selectableNodes: 'any' });
  expect(any.pick('a').ok).toBe(true);
});
it('search keeps ancestors visible and expanded, and display uses names or paths', () => {
  const p = createTreePicker({ treeData: tree, pathDisplay: true });
  expect(p.search('phone')).toEqual({ visible: ['a', 'a2'], expanded: ['a'] });
  expect(p.display('a2')).toBe('Hardware / Phones');
  expect(createTreePicker({ treeData: tree }).display('a2')).toBe('Phones');
});
it('loads lazy children, reports load errors and avoids parent plus child', async () => {
  const p = createTreePicker({
    treeData: tree,
    selectableNodes: 'any',
    multiple: true,
    loadChildren: () => Promise.resolve([{ id: 'b1', name: 'IDE' }]),
  });
  expect((await p.expand('b')).ok).toBe(true);
  p.pick('b1');
  p.pick('b');
  expect(p.value()).toEqual(['b']);
  const bad = createTreePicker({
    treeData: tree,
    loadChildren: () => Promise.reject(new Error('offline')),
  });
  expect(await bad.expand('b')).toEqual({ ok: false, error: 'offline' });
});
