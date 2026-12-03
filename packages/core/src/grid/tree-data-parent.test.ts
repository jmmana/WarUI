import { expect, it, vi } from 'vitest';
import { GridConfigError } from './create-grid.js';
import { createTreeData } from './tree-data.js';

type Emp = { id: number | string; parentId: number | string | null };
const base = (): Emp[] => [
  { id: 1, parentId: null },
  { id: 2, parentId: 1 },
  { id: 3, parentId: 1 },
  { id: 4, parentId: 2 },
];
const make = (rows: Emp[], extra = {}) =>
  createTreeData<Emp>({
    rowData: rows,
    treeDataMode: 'parentId',
    defaultExpanded: true,
    ...extra,
  });
const shape = (t: ReturnType<typeof make>) =>
  t
    .getRows()
    .map((r) => `${r.id}:${r.level}`)
    .sort();

it('builds the same tree for shuffled and sorted input', () => {
  const sorted = make(base());
  const shuffled = make([base()[3]!, base()[2]!, base()[0]!, base()[1]!]);
  expect(shape(shuffled)).toEqual(shape(sorted));
  expect(sorted.getRows().map((r) => r.id)).toEqual(['1', '2', '4', '3']);
  expect(sorted.getRole()).toBe('treegrid');
});

it('honours rootParentValue and coerces id types', () => {
  const zero = make(
    [
      { id: 1, parentId: 0 },
      { id: '2', parentId: 1 },
      { id: 3, parentId: '2' },
    ],
    { rootParentValue: 0 },
  );
  expect(zero.getRows().map((r) => r.level)).toEqual([1, 2, 3]);
  const empty = make([{ id: 1, parentId: '' }], { rootParentValue: '' });
  expect(empty.getRows()).toHaveLength(1);
  expect(make([{ id: 1, parentId: 0 }]).getOrphanIds()).toEqual(['1']);
});

it('handles orphans per mode and fires onOrphanRows', () => {
  const rows = [...base(), { id: 9, parentId: 77 }, { id: 10, parentId: 9 }];
  const spy = vi.fn();
  const asRoot = make(rows, { onOrphanRows: spy });
  expect(spy).toHaveBeenCalledWith(['9']);
  expect(asRoot.getRows().find((r) => r.id === '10')?.level).toBe(2);
  const hide = make(rows, { orphanHandling: 'hide' });
  expect(hide.getRows().map((r) => r.id)).not.toContain('9');
  expect(hide.getRows().map((r) => r.id)).not.toContain('10');
  expect(hide.getOrphanIds()).toEqual(['9']);
  const err = make(rows, { orphanHandling: 'error' });
  expect(err.getIssues().some((i) => i.code === 'orphan')).toBe(true);
  expect(err.getRows().map((r) => r.id)).not.toContain('9');
  expect(() => make([], { orphanHandling: 'x' })).toThrow(GridConfigError);
});

it('treats a self-parent and a cycle as orphans without hanging', () => {
  const self = make([{ id: 5, parentId: 5 }]);
  expect(self.getOrphanIds()).toEqual(['5']);
  const cycle = make([
    { id: 1, parentId: 2 },
    { id: 2, parentId: 1 },
  ]);
  expect(cycle.getOrphanIds()).toEqual(['1']);
  expect(cycle.getRows().map((r) => r.id)).toEqual(['1', '2']);
});

it('builds 10,000 rows within budget and keeps parents after children', () => {
  const rows: Emp[] = Array.from({ length: 10000 }, (_, i) => ({
    id: i + 1,
    parentId: i === 0 ? null : Math.floor((i - 1) / 2) + 1,
  })).reverse();
  const start = performance.now();
  const t = make(rows);
  expect(performance.now() - start).toBeLessThan(2000);
  expect(t.getRows()).toHaveLength(10000);
  expect(t.getOrphanIds()).toEqual([]);
});
