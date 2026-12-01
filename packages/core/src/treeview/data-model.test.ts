import { describe, expect, it, vi } from 'vitest';

vi.mock('../listbox/dev.js', () => ({ isDevelopment: () => true }));

import {
  buildTree,
  TreeDataException,
  type TreeDataNode,
} from './data-model.js';

interface Dir {
  id: string;
  subfolders?: Dir[];
  files?: Dir[];
  kids?: unknown;
}

const shape = <T>(nodes: readonly TreeDataNode<T>[]): unknown[] =>
  nodes.map((n) => [n.key, shape(n.children)]);

const folders: Dir[] = [
  {
    id: 'src',
    subfolders: [{ id: 'lib', files: [{ id: 'util.ts' }] }],
    files: [{ id: 'index.ts' }, { id: 'main.ts' }],
  },
  { id: 'assets', files: [{ id: 'logo.svg' }] },
];

describe('F04 nodeChildren', () => {
  it('reads the children field, default "children"', () => {
    const data = [{ id: 'a', children: [{ id: 'b' }] }];
    expect(shape(buildTree(data, { nodeKey: 'id' }).roots)).toEqual([
      ['a', [['b', []]]],
    ]);
    const custom = buildTree(folders, {
      nodeKey: 'id',
      nodeChildren: 'subfolders',
    });
    expect(shape(custom.roots)).toEqual([
      ['src', [['lib', []]]],
      ['assets', []],
    ]);
  });

  it('accepts a function returning fresh arrays and keeps keys', () => {
    const run = (filesFirst: boolean) =>
      buildTree(folders, {
        nodeKey: 'id',
        nodeChildren: (d: Dir) => {
          const s = d.subfolders ?? [];
          const f = d.files ?? [];
          return filesFirst ? [...f, ...s] : [...s, ...f];
        },
      });
    const a = run(false);
    const b = run(true);
    expect(a.roots[0]?.children.map((n) => n.key)).toEqual([
      'lib',
      'index.ts',
      'main.ts',
    ]);
    expect(b.roots[0]?.children.map((n) => n.key)).toEqual([
      'index.ts',
      'main.ts',
      'lib',
    ]);
    expect(a.roots.map((n) => n.key)).toEqual(b.roots.map((n) => n.key));
  });

  it('turns folders holding only files into leaves when files are left out', () => {
    const { roots } = buildTree(folders, {
      nodeKey: 'id',
      nodeChildren: (d: Dir) => d.subfolders,
    });
    expect(roots[1]?.hasChildren).toBe(false);
    expect(roots[0]?.hasChildren).toBe(true);
  });

  it('handles null, undefined and the same array instance', () => {
    const shared = [{ id: 'x' }];
    const item = { id: 'a', kids: shared };
    const first = buildTree([item], { nodeKey: 'id', nodeChildren: 'kids' });
    const second = buildTree([item], {
      nodeKey: 'id',
      nodeChildren: (i: typeof item) => i.kids,
    });
    expect(first.errors).toEqual([]);
    expect(shape(second.roots)).toEqual([['a', [['x', []]]]]);
    expect(shared).toHaveLength(1);
    expect(
      buildTree([{ id: 'n', kids: null }], {
        nodeKey: 'id',
        nodeChildren: 'kids',
      }).errors,
    ).toEqual([]);
  });

  it('converts a non-array iterable such as a Set', () => {
    const data: Dir[] = [{ id: 'a', kids: new Set([{ id: 'b' }]) }];
    const { roots, errors } = buildTree(data, {
      nodeKey: 'id',
      nodeChildren: 'kids',
    });
    expect(errors).toEqual([]);
    expect(shape(roots)).toEqual([['a', [['b', []]]]]);
  });

  it('reports INVALID_CHILDREN and treats the node as a leaf', () => {
    const onDataError = vi.fn();
    const data: Dir[] = [{ id: 'a', kids: 'oops' }, { id: 'b' }];
    const { roots, errors } = buildTree(data, {
      nodeKey: 'id',
      nodeChildren: 'kids',
      onDataError,
    });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatchObject({ code: 'INVALID_CHILDREN', key: 'a' });
    expect(onDataError).toHaveBeenCalledTimes(1);
    expect(roots[0]?.hasChildren).toBe(false);
    const fn = buildTree([{ id: 'z' }], {
      nodeKey: 'id',
      nodeChildren: (() => 5) as never,
    });
    expect(fn.errors[0]?.code).toBe('INVALID_CHILDREN');
  });

  it('survives a circular reference produced by the accessor', () => {
    const a: Dir = { id: 'a' };
    const { roots, errors } = buildTree([a], {
      nodeKey: 'id',
      nodeChildren: () => [a],
    });
    expect(roots[0]?.children).toEqual([]);
    expect(errors[0]).toMatchObject({ code: 'CYCLE', key: 'a' });
  });

  it('recomputes setSize and posInSet when the children change', () => {
    const build = (withFiles: boolean) =>
      buildTree(folders, {
        nodeKey: 'id',
        nodeChildren: (d: Dir) =>
          withFiles ? [...(d.subfolders ?? []), ...(d.files ?? [])] : d.subfolders,
      }).roots[0];
    expect(build(true)?.children.map((n) => [n.posInSet, n.setSize])).toEqual([
      [1, 3],
      [2, 3],
      [3, 3],
    ]);
    expect(build(false)?.children.map((n) => [n.posInSet, n.setSize])).toEqual([
      [1, 1],
    ]);
  });
});

describe('F05 nodeHasChildren', () => {
  interface Dept {
    id: string;
    childCount: number;
    children?: Dept[];
  }
  const depts: Dept[] = [
    { id: 'eng', childCount: 3 },
    { id: 'hr', childCount: 0 },
  ];

  it('marks unloaded branches as parents', () => {
    const { roots } = buildTree(depts, {
      nodeKey: 'id',
      nodeHasChildren: (d: Dept) => d.childCount > 0,
    });
    expect(roots.map((n) => n.hasChildren)).toEqual([true, false]);
    expect(roots[0]?.children).toEqual([]);
  });

  it('derives parent status from the children array when not set', () => {
    const { roots } = buildTree(depts, { nodeKey: 'id' });
    expect(roots.map((n) => n.hasChildren)).toEqual([false, false]);
    const loaded = buildTree([{ id: 'a', childCount: 0, children: [depts[1]!] }], {
      nodeKey: 'id',
    });
    expect(loaded.roots[0]?.hasChildren).toBe(true);
  });

  it('accepts a field path and coerces truthy values', () => {
    const { roots } = buildTree(depts, {
      nodeKey: 'id',
      nodeHasChildren: 'childCount',
    });
    expect(roots.map((n) => n.hasChildren)).toEqual([true, false]);
  });

  it('ignores loaded children and warns when it returns false', () => {
    const onWarn = vi.fn();
    const data: Dept[] = [
      { id: 'a', childCount: 0, children: [{ id: 'b', childCount: 0 }] },
    ];
    const { roots } = buildTree(data, {
      nodeKey: 'id',
      nodeHasChildren: () => false,
      onWarn,
    });
    expect(roots[0]?.hasChildren).toBe(false);
    expect(roots[0]?.children).toEqual([]);
    expect(onWarn).toHaveBeenCalledTimes(1);
  });

  it('uses loaded children for rendering when it returns true', () => {
    const data: Dept[] = [
      { id: 'a', childCount: 1, children: [{ id: 'b', childCount: 0 }] },
    ];
    const { roots } = buildTree(data, {
      nodeKey: 'id',
      nodeHasChildren: (d: Dept) => d.childCount > 0,
    });
    expect(roots[0]?.hasChildren).toBe(true);
    expect(roots[0]?.children.map((n) => n.key)).toEqual(['b']);
  });

  it('reflects a changed childCount on rebuild', () => {
    const accessor = (d: Dept) => d.childCount > 0;
    const first = buildTree(depts, { nodeKey: 'id', nodeHasChildren: accessor });
    const target = depts[0];
    if (target) target.childCount = 0;
    const second = buildTree(depts, { nodeKey: 'id', nodeHasChildren: accessor });
    expect(first.roots[0]?.hasChildren).toBe(true);
    expect(second.roots[0]?.hasChildren).toBe(false);
  });
});

describe('F06 flat source', () => {
  interface Row {
    id: number | string;
    parent: number | string | null | undefined;
  }
  const row = (id: Row['id'], parent: Row['parent']): Row => ({ id, parent });
  const flat = {
    nodeKey: 'id',
    dataShape: 'flat',
    parentKey: 'parent',
  } as const;
  const rows: Row[] = [
    row(1, null),
    row(2, 1),
    row(3, 1),
    row(4, 2),
    row(5, null),
    row(6, 5),
  ];

  it('builds the same tree for any row order', () => {
    const expected = shape(buildTree(rows, flat).roots);
    expect(expected).toEqual([
      [1, [[2, [[4, []]]], [3, []]]],
      [5, [[6, []]]],
    ]);
    const reversed = shape(buildTree([...rows].reverse(), flat).roots);
    // Sibling order follows input order; compare as sets of structure.
    const sorted = (list: unknown[]): unknown[] =>
      [...list].sort((a, b) =>
        String((a as unknown[])[0]).localeCompare(String((b as unknown[])[0])),
      );
    const norm = (list: unknown[]): unknown[] =>
      sorted(list).map((n) => [(n as unknown[])[0], norm((n as unknown[])[1] as unknown[])]);
    expect(norm(reversed)).toEqual(norm(expected));
  });

  it('computes depth and aria positions', () => {
    const { roots } = buildTree(rows, flat);
    const leaf = roots[0]?.children[0]?.children[0];
    expect(leaf?.depth).toBe(2);
    expect(roots[0]?.children.map((n) => [n.posInSet, n.setSize])).toEqual([
      [1, 2],
      [2, 2],
    ]);
    expect(roots.map((n) => [n.posInSet, n.setSize])).toEqual([
      [1, 2],
      [2, 2],
    ]);
  });

  it('treats null, undefined and rootParentValue as roots', () => {
    const data = [row('a', undefined), row('b', ''), row('c', 0), row('d', 'a')];
    const none = buildTree(data, { ...flat, orphanPolicy: 'drop-silent' });
    expect(none.roots.map((n) => n.key)).toEqual(['a']);
    const empty = buildTree(data, { ...flat, rootParentValue: '' });
    expect(empty.roots.map((n) => n.key)).toEqual(['a', 'b']);
    const zero = buildTree(data, { ...flat, rootParentValue: 0 });
    expect(zero.roots.map((n) => n.key)).toEqual(['a', 'c']);
  });

  it('lets rootParentValue win when it is also a valid id', () => {
    const { roots } = buildTree([row(0, null), row(1, 0)], {
      ...flat,
      rootParentValue: 0,
    });
    expect(roots.map((n) => n.key)).toEqual([0, 1]);
  });

  it('matches number and string forms of the same id', () => {
    const { roots, errors } = buildTree([row(1, null), row(2, '1')], flat);
    expect(errors).toEqual([]);
    expect(shape(roots)).toEqual([[1, [[2, []]]]]);
  });

  describe('orphanPolicy', () => {
    const data = [row(1, null), row(2, 99), row(3, 2)];

    it('promoteToRoot keeps the orphan and its subtree', () => {
      const { roots, errors } = buildTree(data, flat);
      expect(shape(roots)).toEqual([
        [1, []],
        [2, [[3, []]]],
      ]);
      expect(errors).toEqual([
        expect.objectContaining({ code: 'ORPHAN', key: 2, parentKey: 99 }),
      ]);
    });

    it('drop removes the orphan subtree and reports only the orphan', () => {
      const { roots, errors } = buildTree(data, { ...flat, orphanPolicy: 'drop' });
      expect(shape(roots)).toEqual([[1, []]]);
      expect(errors.map((e) => [e.code, e.key])).toEqual([['ORPHAN', 2]]);
    });

    it('drop-silent emits nothing', () => {
      const { roots, errors } = buildTree(data, {
        ...flat,
        orphanPolicy: 'drop-silent',
      });
      expect(shape(roots)).toEqual([[1, []]]);
      expect(errors).toEqual([]);
    });

    it('error reports and throws', () => {
      const onDataError = vi.fn();
      expect(() =>
        buildTree(data, { ...flat, orphanPolicy: 'error', onDataError }),
      ).toThrow(TreeDataException);
      expect(onDataError).toHaveBeenCalledWith(
        expect.objectContaining({ code: 'ORPHAN', key: 2, parentKey: 99 }),
      );
    });
  });

  it('skips a self-parent row and a two-node cycle', () => {
    const { roots, errors } = buildTree(
      [row('s', 's'), row('a', 'b'), row('b', 'a'), row('ok', null)],
      flat,
    );
    expect(roots.map((n) => n.key)).toEqual(['ok']);
    expect(errors.map((e) => [e.code, e.key])).toEqual([
      ['CYCLE', 's'],
      ['CYCLE', 'a'],
      ['CYCLE', 'b'],
    ]);
  });

  it('reports duplicate keys and keeps the first row', () => {
    const { roots, errors } = buildTree([row(1, null), row('1', null)], flat);
    expect(roots).toHaveLength(1);
    expect(errors[0]?.code).toBe('DUPLICATE_KEY');
  });

  it('builds 10,000 rows, including a 10,000-deep chain, without recursion', () => {
    const chain: Row[] = Array.from({ length: 10_000 }, (_, i) =>
      row(i, i === 0 ? null : i - 1),
    );
    const { roots, errors } = buildTree([...chain].reverse(), flat);
    expect(errors).toEqual([]);
    expect(roots).toHaveLength(1);
    let node = roots[0];
    let depth = 0;
    while (node?.children[0]) {
      node = node.children[0];
      depth++;
    }
    expect(depth).toBe(9_999);
    expect(node?.depth).toBe(9_999);
  });
});