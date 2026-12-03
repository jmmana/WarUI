import { expect, it, vi } from 'vitest';
import { GridConfigError } from './create-grid.js';
import { createTreeData } from './tree-data.js';

type Node = { id: string; children?: Node[] | null; items?: Node[] };
const data = (): Node[] => [
  {
    id: 'a',
    children: [{ id: 'a1', children: [{ id: 'a11' }] }, { id: 'a2', children: [] }],
  },
  { id: 'b' },
  { id: 'c', children: null },
];
const getRowId = (r: Node) => r.id;
const ids = (t: ReturnType<typeof createTreeData<Node>>) =>
  t.getRows().map((r) => r.id);

it('shows toggles only for rows with non-empty children', () => {
  const t = createTreeData({ rowData: data(), getRowId });
  expect(t.getRole()).toBe('treegrid');
  expect(t.getRows().map((r) => [r.id, r.hasChildren, r.level])).toEqual([
    ['a', true, 1],
    ['b', false, 1],
    ['c', false, 1],
  ]);
  t.expand('a');
  expect(ids(t)).toEqual(['a', 'a1', 'a2', 'b', 'c']);
  expect(t.getRows()[2]?.hasChildren).toBe(false);
  t.expand('a1');
  expect(t.getRows()[2]?.level).toBe(3);
  t.collapse('a');
  expect(ids(t)).toEqual(['a', 'b', 'c']);
});

it('does not mutate the source', () => {
  const rows = data();
  const before = JSON.stringify(rows);
  const t = createTreeData({ rowData: rows, getRowId, defaultExpanded: true });
  t.toggle('a');
  expect(JSON.stringify(rows)).toBe(before);
});

it('changes childrenField at runtime and turns the tree off', () => {
  const rows: Node[] = [{ id: 'x', items: [{ id: 'y' }] }];
  const t = createTreeData({ rowData: rows, getRowId });
  const changed = vi.fn();
  t.onChange(changed);
  expect(t.getRows()[0]?.hasChildren).toBe(false);
  t.setChildrenField('items');
  t.expand('x');
  expect(ids(t)).toEqual(['x', 'y']);
  t.setTreeData(false);
  expect(t.getRole()).toBe('grid');
  expect(ids(t)).toEqual(['x']);
  expect(changed).toHaveBeenCalled();
  expect(() => t.setChildrenField('')).toThrow(GridConfigError);
});

it('detects cycles and duplicate ids without hanging', () => {
  const warn = vi.fn();
  const a: Node = { id: 'a', children: [] };
  const b: Node = { id: 'b', children: [a] };
  a.children = [b];
  const t = createTreeData({
    rowData: [a, { id: 'z', children: [{ id: 'a' }] }],
    getRowId,
    development: true,
    onWarning: warn,
  });
  t.expand('a');
  expect(ids(t)).toEqual(['a', 'b', 'z']);
  expect(t.getIssues().map((i) => i.code)).toEqual(['cycle', 'duplicate-id']);
  expect(warn).toHaveBeenCalledTimes(2);
});

it('handles very deep nesting', () => {
  const root: Node = { id: '0', children: [] };
  let cur = root;
  for (let i = 1; i <= 5000; i++) {
    const n: Node = { id: String(i), children: [] };
    cur.children = [n];
    cur = n;
  }
  const t = createTreeData({ rowData: [root], getRowId, defaultExpanded: true });
  expect(t.getRows()).toHaveLength(5001);
  expect(t.getRows().at(-1)?.level).toBe(5001);
});

it('treats null rowData as empty and validates options', () => {
  expect(createTreeData({ rowData: null, getRowId }).getRows()).toEqual([]);
  expect(() =>
    createTreeData({ rowData: [], getRowId: 1 as never }),
  ).toThrow(GridConfigError);
});
