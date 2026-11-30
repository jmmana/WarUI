import { describe, expect, it, vi } from 'vitest';
import { buildTreeData, treeNodeDomId } from './tree-data.js';

type Raw = Record<string, unknown>;

const labels = (nodes: readonly { label: string }[]) =>
  nodes.map((n) => n.label);

describe('buildTreeData: nested data (F01)', () => {
  const data: Raw[] = [
    {
      id: 'a',
      label: 'A',
      children: [
        { id: 'a1', label: 'A1', children: [] },
        { id: 'a2', label: 'A2', children: null },
        { id: 'a3', label: 'A3' },
      ],
    },
    { id: 'b', label: 'B' },
  ];

  it('reads id, label and children by default and keeps array order', () => {
    const tree = buildTreeData(data);
    expect(labels(tree.roots)).toEqual(['A', 'B']);
    expect(labels(tree.roots[0]?.children ?? [])).toEqual(['A1', 'A2', 'A3']);
    expect(tree.getNode('a2')?.parent?.key).toBe('a');
    expect(tree.size).toBe(5);
    expect(tree.errors).toEqual([]);
  });

  it('treats empty, null and missing children as leaves', () => {
    const tree = buildTreeData(data);
    for (const key of ['a1', 'a2', 'a3', 'b']) {
      expect(tree.getNode(key)?.children).toEqual([]);
    }
    expect(tree.getNode('a')?.children.length).toBe(3);
  });

  it('renders the empty state for null, undefined and empty arrays', () => {
    for (const input of [null, undefined, []]) {
      const tree = buildTreeData<Raw>(input);
      expect(tree.roots).toEqual([]);
      expect(tree.errors).toEqual([]);
    }
  });

  it('reports non-array data without throwing', () => {
    const tree = buildTreeData({ id: 'x' } as unknown as Raw[]);
    expect(tree.roots).toEqual([]);
    expect(tree.errors).toEqual([{ code: 'INVALID_DATA' }]);
  });

  it('reports non-object items as invalid nodes and keeps the rest', () => {
    const tree = buildTreeData<unknown>([
      { id: 'a', label: 'A', children: [7, { id: 'a1', label: 'A1' }] },
      null,
      'text',
      [],
    ]);
    expect(labels(tree.roots)).toEqual(['A']);
    expect(labels(tree.roots[0]?.children ?? [])).toEqual(['A1']);
    expect(tree.errors).toEqual([
      { code: 'INVALID_NODE', path: '0/0' },
      { code: 'INVALID_NODE', path: '1' },
      { code: 'INVALID_NODE', path: '2' },
      { code: 'INVALID_NODE', path: '3' },
    ]);
  });

  it('binds very deep trees', () => {
    let node: Raw = { id: 'n59', label: 'n59' };
    for (let i = 58; i >= 0; i--) {
      node = { id: `n${i}`, label: `n${i}`, children: [node] };
    }
    const tree = buildTreeData([node]);
    let depth = 0;
    for (let n = tree.roots[0]; n; n = n.children[0]) depth++;
    expect(depth).toBe(60);
    expect(tree.getNode('n59')?.depth).toBe(59);
  });

  it('breaks circular references instead of looping', () => {
    const a: Raw = { id: 'a', label: 'A' };
    a.children = [a];
    const tree = buildTreeData([a]);
    expect(tree.roots[0]?.children).toEqual([]);
    expect(tree.errors).toEqual([{ code: 'CIRCULAR_REFERENCE', path: '0/0' }]);
  });

  it('computes aria level, set size and position', () => {
    const tree = buildTreeData(data);
    const a3 = tree.getNode('a3');
    expect(a3?.depth).toBe(1);
    expect(a3?.setSize).toBe(3);
    expect(a3?.posInSet).toBe(3);
    expect(tree.getNode('b')?.setSize).toBe(2);
    expect(tree.getNode('b')?.posInSet).toBe(2);
  });

  it('reads a custom children field', () => {
    const tree = buildTreeData([{ id: 'a', label: 'A', kids: [{ id: 'b', label: 'B' }] }], {
      nodeChildren: 'kids',
    });
    expect(tree.getNode('b')?.depth).toBe(1);
  });
});

describe('buildTreeData: key accessor (F02)', () => {
  it('resolves field and dotted-path keys', () => {
    const byField = buildTreeData([{ uuid: 'u1', label: 'A' }], {
      nodeKey: 'uuid',
    });
    expect(byField.getNode('u1')?.label).toBe('A');
    const byPath = buildTreeData([{ meta: { id: 'm1' }, label: 'A' }], {
      nodeKey: 'meta.id',
    });
    expect(byPath.getNode('m1')?.label).toBe('A');
  });

  it('resolves function keys and passes the parent key', () => {
    const data: Raw[] = [
      { type: 'a', code: 1, label: 'A', children: [{ type: 'k', code: 1, label: 'K' }] },
      { type: 'b', code: 1, label: 'B', children: [{ type: 'k', code: 1, label: 'K' }] },
    ];
    const tree = buildTreeData(data, {
      nodeKey: (item, parentKey) =>
        `${parentKey ? `${parentKey}/` : ''}${String(item['type'])}:${String(item['code'])}`,
    });
    expect(tree.errors).toEqual([]);
    expect(tree.getNode('a:1/k:1')?.label).toBe('K');
    expect(tree.getNode('b:1/k:1')?.label).toBe('K');
  });

  it('accepts 0 and the empty string as keys', () => {
    const tree = buildTreeData([
      { id: 0, label: 'zero' },
      { id: '', label: 'empty' },
    ]);
    expect(tree.errors).toEqual([]);
    expect(tree.getNode(0)?.label).toBe('zero');
    expect(tree.getNode('')?.label).toBe('empty');
  });

  it('reports a missing key and keeps the node under a synthetic key', () => {
    const tree = buildTreeData([{ meta: null, label: 'A' }], {
      nodeKey: 'meta.id',
    });
    expect(tree.errors).toEqual([{ code: 'MISSING_KEY', path: '0' }]);
    expect(tree.roots[0]?.key).toBe('#0');
    const objectKey = buildTreeData([{ id: {}, label: 'A' }]);
    expect(objectKey.errors[0]?.code).toBe('MISSING_KEY');
  });

  it('reports a throwing key function as a missing key', () => {
    const tree = buildTreeData([{ label: 'A' }], {
      nodeKey: () => {
        throw new Error('boom');
      },
    });
    expect(tree.errors[0]).toMatchObject({
      code: 'MISSING_KEY',
      path: '0',
      message: 'boom',
    });
    expect(labels(tree.roots)).toEqual(['A']);
  });

  const dup: Raw[] = [
    { id: 'x', label: 'first', children: [{ id: 'c', label: 'c' }] },
    { id: 'x', label: 'second', children: [{ id: 'd', label: 'd' }] },
  ];

  it('drops the later duplicate by default and lists both paths', () => {
    const tree = buildTreeData(dup);
    expect(labels(tree.roots)).toEqual(['first']);
    expect(tree.errors).toEqual([
      { code: 'DUPLICATE_KEY', key: 'x', paths: ['0', '1'] },
    ]);
    expect(tree.getNode('d')).toBeUndefined();
    expect(tree.roots[0]?.setSize).toBe(1);
  });

  it('keeps the first with firstWins', () => {
    const tree = buildTreeData(dup, { duplicateKeyPolicy: 'firstWins' });
    expect(labels(tree.roots)).toEqual(['first']);
    expect(tree.errors).toHaveLength(1);
  });

  it('keeps the last with lastWins and forgets the removed subtree', () => {
    const tree = buildTreeData(dup, { duplicateKeyPolicy: 'lastWins' });
    expect(labels(tree.roots)).toEqual(['second']);
    expect(tree.getNode('x')?.label).toBe('second');
    expect(tree.getNode('c')).toBeUndefined();
    expect(tree.getNode('d')?.label).toBe('d');
    expect(tree.errors).toHaveLength(1);
    expect(tree.size).toBe(2);
  });

  it('keeps the ancestor when a descendant reuses its key under lastWins', () => {
    const tree = buildTreeData([{ id: 'a', label: 'A', children: [{ id: 'a', label: 'inner' }] }], {
      duplicateKeyPolicy: 'lastWins',
    });
    expect(tree.getNode('a')?.label).toBe('A');
    expect(tree.errors).toHaveLength(1);
  });

  it('treats the same key under different parents as a duplicate', () => {
    const tree = buildTreeData([
      { id: 'a', label: 'A', children: [{ id: 'k', label: 'K1' }] },
      { id: 'b', label: 'B', children: [{ id: 'k', label: 'K2' }] },
    ]);
    expect(tree.errors).toEqual([
      { code: 'DUPLICATE_KEY', key: 'k', paths: ['0/0', '1/0'] },
    ]);
  });

  it('turns keys into valid unique DOM ids', () => {
    const id = treeNodeDomId('a b/ü');
    expect(id).toBe('war-tree-a_20_b_2f__fc_');
    expect(id).toMatch(/^[A-Za-z][\w-]*$/);
    expect(treeNodeDomId('a_b')).not.toBe(treeNodeDomId('a b'));
    expect(treeNodeDomId('1', 'x')).toBe('x-1');
  });
});

describe('buildTreeData: label accessor (F03)', () => {
  const people: Raw[] = [
    {
      id: 'p1',
      firstName: 'Ada',
      lastName: 'Lovelace',
      title: 'CEO',
      children: [{ id: 'p2', firstName: 'Alan', lastName: 'Turing', title: 'CTO' }],
    },
  ];

  it('resolves labels from a field path or a function', () => {
    expect(buildTreeData(people, { nodeLabel: 'firstName' }).roots[0]?.label).toBe('Ada');
    const tree = buildTreeData(people, {
      nodeLabel: (item) => `${String(item['lastName'])}, ${String(item['firstName'])}`,
    });
    expect(labels(tree.roots)).toEqual(['Lovelace, Ada']);
    expect(tree.getNode('p2')?.label).toBe('Turing, Alan');
  });

  it('converts non-strings and warns on null or undefined labels', () => {
    const onWarn = vi.fn();
    const tree = buildTreeData(
      [
        { id: 'a', label: 42 },
        { id: 'b', label: null },
        { id: 'c' },
        { id: 'd', label: '' },
      ],
      { onWarn },
    );
    expect(labels(tree.roots)).toEqual(['42', '', '', '']);
    expect(onWarn).toHaveBeenCalledTimes(2);
  });

  it('overrides the accessible name without touching the visible label', () => {
    const tree = buildTreeData(people, {
      nodeLabel: 'firstName',
      nodeAriaLabel: (item, node) => `${node.label}, ${String(item['title'])}`,
    });
    expect(tree.roots[0]?.label).toBe('Ada');
    expect(tree.roots[0]?.ariaLabel).toBe('Ada, CEO');
    expect(buildTreeData(people, { nodeLabel: 'firstName' }).roots[0]?.ariaLabel).toBe('Ada');
    const missing = buildTreeData(people, { nodeLabel: 'firstName', nodeAriaLabel: 'nope' });
    expect(missing.roots[0]?.ariaLabel).toBe('Ada');
  });

  it('keeps labels as literal text, including markup and RTL text', () => {
    const markup = '<img src=x onerror=alert(1)>';
    const tree = buildTreeData([
      { id: 'a', label: markup },
      { id: 'b', label: 'שלום עולם' },
    ]);
    expect(tree.roots[0]?.label).toBe(markup);
    expect(tree.roots[1]?.label).toBe('שלום עולם');
  });

  it('keeps keys stable when the label accessor changes, so key-based state survives', () => {
    const expanded = new Set(['p1']);
    const before = buildTreeData(people, { nodeLabel: 'firstName' });
    const after = buildTreeData(people, { nodeLabel: 'lastName' });
    expect(after.getNode('p1')?.label).toBe('Lovelace');
    for (const key of expanded) {
      expect(after.getNode(key)?.key).toBe(before.getNode(key)?.key);
    }
  });

  it('survives a throwing label function', () => {
    const onWarn = vi.fn();
    const tree = buildTreeData([{ id: 'a' }], {
      nodeLabel: () => {
        throw new Error('bad');
      },
      onWarn,
    });
    expect(tree.roots[0]?.label).toBe('');
    expect(onWarn).toHaveBeenCalled();
  });
});