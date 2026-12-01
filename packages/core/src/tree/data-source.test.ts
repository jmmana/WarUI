import { describe, expect, it } from 'vitest';
import {
  buildTreeData,
  TreeData,
  type TreeDataError,
  type TreeDataNode,
} from './data-source.js';

const keys = <T>(nodes: readonly TreeDataNode<T>[]) => nodes.map((n) => n.key);

interface Row {
  id: string;
  parentId: string | null;
  position?: number | string;
}
const row = (
  id: string,
  parentId: string | null,
  position?: number | string,
): Row => (position === undefined ? { id, parentId } : { id, parentId, position });

describe('adjacency source (F07)', () => {
  const nodes = ['a', 'b', 'c', 'd'].map((id) => ({ id }));
  const edges = [
    { from: 'a', to: 'b' },
    { from: 'a', to: 'c' },
    { from: 'c', to: 'd' },
  ];

  it('treats nodes without incoming edges as roots', () => {
    const tree = buildTreeData({ dataShape: 'adjacency', nodes, edges });
    expect(keys(tree.roots)).toEqual(['a']);
    expect(keys(tree.roots[0]?.children ?? [])).toEqual(['b', 'c']);
    expect(tree.nodes.get('d')?.parent?.key).toBe('c');
    expect(tree.nodes.get('d')?.depth).toBe(2);
  });

  it('restricts the display to rootKeys', () => {
    const tree = buildTreeData({
      dataShape: 'adjacency',
      nodes,
      edges,
      rootKeys: ['c'],
    });
    expect(keys(tree.roots)).toEqual(['c']);
    expect(tree.nodes.has('b')).toBe(false);
    expect(tree.nodes.has('d')).toBe(true);
  });

  it('auto-detects roots when rootKeys is empty', () => {
    const tree = buildTreeData({
      dataShape: 'adjacency',
      nodes,
      edges,
      rootKeys: [],
    });
    expect(keys(tree.roots)).toEqual(['a']);
  });

  it('emits DANGLING_EDGE for unknown nodes and ignores the edge', () => {
    const errors: TreeDataError[] = [];
    const data = new TreeData({ dataShape: 'adjacency', nodes, edges });
    data.onDataError((e) => errors.push(e));
    data.setOptions({ edges: [...edges, { from: 'a', to: 'zzz' }] });
    expect(errors.map((e) => e.code)).toEqual(['DANGLING_EDGE']);
    expect(errors[0]?.fatal).toBe(false);
    expect(data.getDiagnostics()[0]?.keys).toEqual(['a', 'zzz']);
    expect(keys(data.roots)).toEqual(['a']);
  });

  it('orders siblings by edgeOrder, otherwise by edge array order', () => {
    const ranked = [
      { from: 'a', to: 'b', rank: 2 },
      { from: 'a', to: 'c', rank: 1 },
    ];
    const by = buildTreeData({
      dataShape: 'adjacency',
      nodes,
      edges: ranked,
      edgeOrder: 'rank',
    });
    expect(keys(by.nodes.get('a')?.children ?? [])).toEqual(['c', 'b']);
    const plain = buildTreeData({ dataShape: 'adjacency', nodes, edges: ranked });
    expect(keys(plain.nodes.get('a')?.children ?? [])).toEqual(['b', 'c']);
  });

  it('reparents when an edge is added', () => {
    const data = new TreeData({ dataShape: 'adjacency', nodes, edges });
    const before = data.get('b');
    data.setOptions({ edges: [...edges, { from: 'b', to: 'd' }] });
    expect(data.get('d')?.parent?.key).toBe('b');
    expect(keys(data.get('c')?.children ?? [])).toEqual([]);
    expect(data.get('b')?.key).toBe(before?.key);
    expect(
      data.getDiagnostics().map((d) => d.code),
    ).toEqual(['MULTIPLE_PARENTS']);
  });

  it('turns the target into a root when its edge is deleted', () => {
    const tree = buildTreeData({
      dataShape: 'adjacency',
      nodes,
      edges: edges.slice(0, 2),
    });
    expect(keys(tree.roots)).toEqual(['a', 'd']);
  });

  it('reports duplicate edges and self-loops', () => {
    const tree = buildTreeData({
      dataShape: 'adjacency',
      nodes,
      edges: [...edges, { from: 'a', to: 'b' }, { from: 'd', to: 'd' }],
    });
    expect(tree.diagnostics.map((d) => d.code)).toEqual([
      'DUPLICATE_EDGE',
      'CYCLE',
    ]);
    expect(keys(tree.nodes.get('a')?.children ?? [])).toEqual(['b', 'c']);
    expect(tree.nodes.get('d')?.parent?.key).toBe('c');
  });

  it('shows every node as a root for an empty edges array', () => {
    const tree = buildTreeData({ dataShape: 'adjacency', nodes, edges: [] });
    expect(keys(tree.roots)).toEqual(['a', 'b', 'c', 'd']);
    expect(tree.diagnostics).toEqual([]);
  });
});

describe('structural validation (F08)', () => {
  const cyclic = [row('a', 'c'), row('b', 'a'), row('c', 'b')];

  it('breaks a cycle at its entry and keeps the nodes', () => {
    const tree = buildTreeData({ dataShape: 'flat', nodes: cyclic });
    expect(keys(tree.roots)).toEqual(['a']);
    expect(tree.nodes.get('c')?.depth).toBe(2);
    expect(tree.diagnostics).toEqual([
      {
        code: 'CYCLE',
        severity: 'error',
        keys: ['a', 'c', 'b'],
        message: expect.any(String),
      },
    ]);
  });

  it('handles self-references', () => {
    const tree = buildTreeData({
      dataShape: 'flat',
      nodes: [row('a', 'a'), row('b', 'a')],
    });
    expect(keys(tree.roots)).toEqual(['a']);
    expect(tree.diagnostics[0]?.keys).toEqual(['a']);
  });

  it('reports several independent cycles', () => {
    const tree = buildTreeData({
      dataShape: 'flat',
      nodes: [row('a', 'b'), row('b', 'a'), row('c', 'd'), row('d', 'c')],
    });
    expect(tree.diagnostics.filter((d) => d.code === 'CYCLE')).toHaveLength(2);
    expect(keys(tree.roots)).toEqual(['a', 'c']);
  });

  it('keeps the previous data and flags fatal on reject', () => {
    const valid = [row('r', null), row('x', 'r')];
    const data = new TreeData({ dataShape: 'flat', nodes: valid });
    const errors: TreeDataError[] = [];
    data.onDataError((e) => errors.push(e));
    data.setOptions({ nodes: cyclic, cyclePolicy: 'reject' });
    expect(keys(data.roots)).toEqual(['r']);
    expect(errors[0]).toMatchObject({ code: 'CYCLE', fatal: true });
    expect(data.getDiagnostics()[0]?.code).toBe('CYCLE');
  });

  it('applies the orphan policies', () => {
    const nodes = [row('a', null), row('b', 'ghost')];
    const asRoot = buildTreeData({ dataShape: 'flat', nodes });
    expect(keys(asRoot.roots)).toEqual(['a', 'b']);
    expect(asRoot.diagnostics[0]?.code).toBe('ORPHAN');
    const drop = buildTreeData({ dataShape: 'flat', nodes, orphanPolicy: 'drop' });
    expect(keys(drop.roots)).toEqual(['a']);
    expect(drop.nodes.has('b')).toBe(false);
    const reject = buildTreeData({
      dataShape: 'flat',
      nodes,
      orphanPolicy: 'reject',
    });
    expect(reject.rejected).toBe(true);
    expect(reject.errors[0]?.fatal).toBe(true);
  });

  it('applies the duplicate key policies', () => {
    const nodes = [row('x', null, 1), row('x', null, 2)];
    const pos = (policy: 'first' | 'last') =>
      buildTreeData({ dataShape: 'flat', nodes, duplicateKeyPolicy: policy })
        .nodes.get('x')?.item.position;
    expect(pos('first')).toBe(1);
    expect(pos('last')).toBe(2);
    const reject = buildTreeData({
      dataShape: 'flat',
      nodes,
      duplicateKeyPolicy: 'reject',
    });
    expect(reject.rejected).toBe(true);
    expect(reject.diagnostics[0]?.code).toBe('DUPLICATE_KEY');
  });

  it('skips checks and still terminates with validate:false', () => {
    const tree = buildTreeData({
      dataShape: 'flat',
      nodes: cyclic,
      validate: false,
    });
    expect(tree.diagnostics).toEqual([]);
    expect(tree.roots).toEqual([]);
    const shown = buildTreeData({
      dataShape: 'flat',
      nodes: cyclic,
      validate: false,
      rootKeys: ['a'],
    });
    expect(shown.nodes.size).toBe(3);
  });

  it('terminates on 100k nodes that form one cycle', () => {
    const n = 100_000;
    const nodes = Array.from({ length: n }, (_, i) =>
      row(String(i), String((i + n - 1) % n)),
    );
    const tree = buildTreeData({ dataShape: 'flat', nodes });
    expect(tree.diagnostics.filter((d) => d.code === 'CYCLE')).toHaveLength(1);
    expect(tree.nodes.size).toBe(n);
    expect(tree.roots).toHaveLength(1);
  });
});

describe('sibling order (F09)', () => {
  const rows = [
    row('1', null, 2),
    row('2', null, 1),
    row('3', '1', 9),
    row('4', '1', 5),
  ];

  it('orders within each parent only', () => {
    const tree = buildTreeData({
      dataShape: 'flat',
      nodes: rows,
      nodeOrder: 'position',
    });
    expect(keys(tree.roots)).toEqual(['2', '1']);
    expect(keys(tree.nodes.get('1')?.children ?? [])).toEqual(['4', '3']);
  });

  it('supports descending order', () => {
    const tree = buildTreeData({
      dataShape: 'flat',
      nodes: rows,
      nodeOrder: 'position',
      nodeOrderDirection: 'desc',
    });
    expect(keys(tree.roots)).toEqual(['1', '2']);
    expect(keys(tree.nodes.get('1')?.children ?? [])).toEqual(['3', '4']);
  });

  it('keeps source order for ties and for equal values throughout', () => {
    const nodes = [row('c', null, 1), row('a', null, 1), row('b', null, 1)];
    const asc = buildTreeData({ dataShape: 'flat', nodes, nodeOrder: 'position' });
    expect(keys(asc.roots)).toEqual(['c', 'a', 'b']);
    const desc = buildTreeData({
      dataShape: 'flat',
      nodes,
      nodeOrder: 'position',
      nodeOrderDirection: 'desc',
    });
    expect(keys(desc.roots)).toEqual(['c', 'a', 'b']);
  });

  it('accepts a comparator function', () => {
    const tree = buildTreeData({
      dataShape: 'flat',
      nodes: rows,
      nodeOrder: (a, b) => Number(a.position) - Number(b.position),
    });
    expect(keys(tree.roots)).toEqual(['2', '1']);
  });

  it('sorts missing values last in both directions', () => {
    const nodes = [row('x', null), row('a', null, 2), row('b', null, 1)];
    const asc = buildTreeData({ dataShape: 'flat', nodes, nodeOrder: 'position' });
    expect(keys(asc.roots)).toEqual(['b', 'a', 'x']);
    const desc = buildTreeData({
      dataShape: 'flat',
      nodes,
      nodeOrder: 'position',
      nodeOrderDirection: 'desc',
    });
    expect(keys(desc.roots)).toEqual(['a', 'b', 'x']);
  });

  it('puts numbers before text for mixed values', () => {
    const nodes = [row('t', null, '2'), row('n10', null, 10), row('n1', null, 1)];
    const tree = buildTreeData({ dataShape: 'flat', nodes, nodeOrder: 'position' });
    expect(keys(tree.roots)).toEqual(['n1', 'n10', 't']);
  });

  it('updates aria-posinset values and keeps keys after a reorder', () => {
    const data = new TreeData({ dataShape: 'flat', nodes: rows });
    expect(data.get('1')?.posInSet).toBe(1);
    expect(data.get('2')?.posInSet).toBe(2);
    data.setOptions({ nodeOrder: 'position' });
    expect(data.get('2')?.posInSet).toBe(1);
    expect(data.get('1')?.posInSet).toBe(2);
    expect(data.get('1')?.setSize).toBe(2);
    expect(data.get('4')?.posInSet).toBe(1);
    expect([...keys(data.roots)].sort()).toEqual(['1', '2']);
  });

  it('moves only the edited node among its siblings', () => {
    const data = new TreeData({
      dataShape: 'flat',
      nodes: rows,
      nodeOrder: 'position',
    });
    const parent = data.get('1');
    data.setOptions({
      nodes: rows.map((r) => (r.id === '3' ? { ...r, position: 1 } : r)),
    });
    expect(keys(data.get('1')?.children ?? [])).toEqual(['3', '4']);
    expect(keys(data.roots)).toEqual(['2', '1']);
    expect(data.get('1')?.key).toBe(parent?.key);
  });
});