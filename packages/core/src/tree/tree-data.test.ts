import { describe, expect, it, vi } from 'vitest';
import { TreeDataModel, keyToDomId } from './index.js';

type Item = Record<string, unknown>;

const make = (options: ConstructorParameters<typeof TreeDataModel<Item>>[0]) =>
  new TreeDataModel<Item>(options);

const sample: Item[] = [
  {
    id: 'docs',
    label: 'Documents',
    children: [
      { id: 'docs/a', label: 'A', children: [] },
      { id: 'docs/b', label: 'B' },
      { id: 'docs/c', label: 'C', children: null },
    ],
  },
  { id: 'media', label: 'Media', children: [{ id: 'm1', label: 'M1' }] },
];

describe('TREE-A01-F01 hierarchical binding', () => {
  it('reads id, label and children by default', () => {
    const model = make({ data: sample });
    expect(model.roots.map((n) => [n.key, n.label])).toEqual([
      ['docs', 'Documents'],
      ['media', 'Media'],
    ]);
    expect(model.getNode('docs/b')?.depth).toBe(1);
    expect(model.getNode('docs/b')?.parent?.key).toBe('docs');
    expect(model.errors).toEqual([]);
  });

  it('preserves array order and positions at every level', () => {
    const model = make({ data: sample });
    const docs = model.getNode('docs');
    expect(docs?.children.map((n) => n.key)).toEqual([
      'docs/a',
      'docs/b',
      'docs/c',
    ]);
    expect(docs?.children.map((n) => n.index)).toEqual([0, 1, 2]);
    expect(model.roots.map((n) => n.index)).toEqual([0, 1]);
  });

  it('treats empty, missing and null children as leaves', () => {
    const model = make({ data: sample });
    for (const key of ['docs/a', 'docs/b', 'docs/c']) {
      expect(model.getNode(key)?.children).toEqual([]);
    }
    expect(model.expand('docs/a')).toBe(false);
    expect(model.expand('docs')).toBe(true);
  });

  it('lists visible nodes in order, honoring expansion', () => {
    const model = make({ data: sample });
    expect(model.visible().map((n) => n.key)).toEqual(['docs', 'media']);
    model.expand('docs');
    expect(model.visible().map((n) => n.key)).toEqual([
      'docs',
      'docs/a',
      'docs/b',
      'docs/c',
      'media',
    ]);
    model.collapseAll();
    model.expandAll();
    expect(model.visible()).toHaveLength(5);
  });

  it('renders the empty state for null, undefined and []', () => {
    expect(make({ data: null }).roots).toEqual([]);
    expect(make({ data: undefined }).roots).toEqual([]);
    expect(make({}).roots).toEqual([]);
    const empty = make({ data: [] });
    expect(empty.roots).toEqual([]);
    expect(empty.errors).toEqual([]);
    const model = make({ data: sample });
    model.setData(null);
    expect(model.size).toBe(0);
  });

  it('reports non-object items as invalid nodes and keeps the rest', () => {
    const data = [
      { id: 'a', label: 'A' },
      'text',
      null,
      7,
      [],
      { id: 'b', label: 'B' },
    ] as unknown as Item[];
    const model = make({ data });
    expect(model.roots.map((n) => n.key)).toEqual(['a', 'b']);
    expect(model.roots.map((n) => n.index)).toEqual([0, 1]);
    expect(model.errors.map((e) => [e.code, e.paths])).toEqual([
      ['INVALID_NODE', ['1']],
      ['INVALID_NODE', ['2']],
      ['INVALID_NODE', ['3']],
      ['INVALID_NODE', ['4']],
    ]);
  });

  it('reports data that is not an array without throwing', () => {
    const model = make({ data: {} as unknown as Item[] });
    expect(model.roots).toEqual([]);
    expect(model.errors[0]?.code).toBe('INVALID_NODE');
  });

  it('handles deep trees', () => {
    const levels = 60;
    let node: Item = { id: `n${levels - 1}`, label: 'leaf' };
    for (let i = levels - 2; i >= 0; i--) {
      node = { id: `n${i}`, label: `l${i}`, children: [node] };
    }
    const model = make({ data: [node] });
    expect(model.size).toBe(levels);
    expect(model.getNode('n59')?.depth).toBe(59);
  });

  it('skips items that contain themselves', () => {
    const loop: Item = { id: 'loop', label: 'Loop' };
    loop['children'] = [loop];
    const model = make({ data: [loop] });
    expect(model.size).toBe(1);
    expect(model.errors[0]?.code).toBe('INVALID_NODE');
  });

  it('supports a custom children accessor', () => {
    const data: Item[] = [{ id: 'a', label: 'A', kids: [{ id: 'b', label: 'B' }] }];
    expect(make({ data, nodeChildren: 'kids' }).getNode('b')?.depth).toBe(1);
    expect(
      make({ data, nodeChildren: (i) => i['kids'] }).getNode('b')?.depth,
    ).toBe(1);
  });
});

describe('TREE-A01-F02 key accessor', () => {
  it('resolves dotted path keys', () => {
    const model = make({
      data: [{ meta: { id: 'x' }, label: 'X' }],
      nodeKey: 'meta.id',
    });
    expect(model.getNode('x')?.label).toBe('X');
  });

  it('resolves function keys with the parent key', () => {
    const data: Item[] = [
      { code: 'a', label: 'A', children: [{ code: 'x', label: 'X' }] },
      { code: 'b', label: 'B', children: [{ code: 'x', label: 'X' }] },
    ];
    const model = make({
      data,
      nodeKey: (item, parentKey) => `${parentKey ?? ''}/${String(item['code'])}`,
    });
    expect(model.errors).toEqual([]);
    expect(model.getNode('/a/x')).toBeDefined();
    expect(model.getNode('/b/x')).toBeDefined();
  });

  it('builds composite keys from several fields', () => {
    const model = make({
      data: [{ type: 'user', code: '7', label: 'Ann' }],
      nodeKey: (item) => `${String(item['type'])}:${String(item['code'])}`,
    });
    expect(model.getNode('user:7')?.label).toBe('Ann');
  });

  it('accepts 0 and the empty string as keys and normalizes lookups', () => {
    const model = make({
      data: [
        { id: 0, label: 'zero' },
        { id: '', label: 'empty' },
      ],
    });
    expect(model.errors).toEqual([]);
    expect(model.getNode(0)?.label).toBe('zero');
    expect(model.getNode('0')?.label).toBe('zero');
    expect(model.getNode('')?.label).toBe('empty');
  });

  it('emits DUPLICATE_KEY with both paths and drops the later one by default', () => {
    const onDataError = vi.fn();
    const model = make({
      data: [
        { id: 'a', label: 'first' },
        { id: 'b', label: 'B', children: [{ id: 'a', label: 'second' }] },
      ],
      onDataError,
    });
    expect(model.errors).toEqual([
      expect.objectContaining({
        code: 'DUPLICATE_KEY',
        key: 'a',
        paths: ['0', '1/0'],
      }),
    ]);
    expect(onDataError).toHaveBeenCalledTimes(1);
    expect(model.getNode('a')?.label).toBe('first');
    expect(model.size).toBe(2);
  });

  it('applies firstWins and lastWins', () => {
    const data: Item[] = [
      { id: 'a', label: 'first' },
      { id: 'b', label: 'B', children: [{ id: 'a', label: 'second' }] },
    ];
    const first = make({ data, duplicateKeyPolicy: 'firstWins' });
    expect(first.getNode('a')?.label).toBe('first');
    expect(first.errors).toHaveLength(1);

    const last = make({ data, duplicateKeyPolicy: 'lastWins' });
    expect(last.getNode('a')?.label).toBe('second');
    expect(last.roots.map((n) => n.key)).toEqual(['b']);
    expect(last.roots[0]?.index).toBe(0);
    expect(last.getNode('b')?.children.map((n) => n.key)).toEqual(['a']);
    expect(last.errors).toHaveLength(1);
  });

  it('does not evict an ancestor under lastWins', () => {
    const model = make({
      data: [{ id: 'a', label: 'A', children: [{ id: 'a', label: 'inner' }] }],
      duplicateKeyPolicy: 'lastWins',
    });
    expect(model.getNode('a')?.label).toBe('A');
    expect(model.size).toBe(1);
  });

  it('emits MISSING_KEY for undefined keys and skips the node', () => {
    const model = make({ data: [{ label: 'x' }, { id: 'ok', label: 'ok' }] });
    expect(model.roots.map((n) => n.key)).toEqual(['ok']);
    expect(model.errors).toEqual([
      expect.objectContaining({ code: 'MISSING_KEY', paths: ['0'] }),
    ]);
  });

  it('reports MISSING_KEY when a key function throws', () => {
    const boom = new Error('boom');
    const model = make({
      data: [{ label: 'x' }],
      nodeKey: () => {
        throw boom;
      },
    });
    expect(model.size).toBe(0);
    expect(model.errors[0]).toMatchObject({ code: 'MISSING_KEY', cause: boom });
  });

  it('reports MISSING_KEY when a dotted path passes through null', () => {
    const model = make({ data: [{ meta: null, label: 'x' }], nodeKey: 'meta.id' });
    expect(model.errors[0]?.code).toBe('MISSING_KEY');
  });

  it('sanitizes keys into valid, collision-free DOM ids', () => {
    expect(keyToDomId('abc-1')).toBe('war-tree-node-abc-1');
    expect(keyToDomId('a b/c')).toBe('war-tree-node-a_20_b_2f_c');
    expect(keyToDomId('')).toBe('war-tree-node-');
    expect(keyToDomId('a_b')).not.toBe(keyToDomId('a b'));
    expect(keyToDomId('<x>"', 'p')).toMatch(/^p-[A-Za-z0-9_-]+$/);
  });
});

describe('TREE-A01-F03 label accessor', () => {
  it('reads a field path or calls a function', () => {
    const data: Item[] = [{ id: '1', first: 'Ada', last: 'Lovelace' }];
    expect(make({ data, nodeLabel: 'first' }).roots[0]?.label).toBe('Ada');
    expect(
      make({
        data,
        nodeLabel: (i) => `${String(i['last'])}, ${String(i['first'])}`,
      }).roots[0]?.label,
    ).toBe('Lovelace, Ada');
  });

  it('converts non-strings and keeps empty strings', () => {
    const model = make({
      data: [
        { id: '1', label: 42 },
        { id: '2', label: '' },
      ],
    });
    expect(model.roots.map((n) => n.label)).toEqual(['42', '']);
  });

  it('renders null and undefined labels as empty and warns', () => {
    const onWarn = vi.fn();
    const model = make({
      data: [
        { id: '1', label: null },
        { id: '2' },
      ],
      onWarn,
    });
    expect(model.roots.map((n) => n.label)).toEqual(['', '']);
    expect(onWarn).toHaveBeenCalledTimes(2);
  });

  it('overrides only the accessible name with nodeAriaLabel', () => {
    const data: Item[] = [{ id: '1', label: 'Ada', title: 'CEO' }];
    const plain = make({ data });
    expect(plain.roots[0]?.ariaLabel).toBe('Ada');
    const rich = make({
      data,
      nodeAriaLabel: (item, node) => `${node.label}, ${String(item['title'])}`,
    });
    expect(rich.roots[0]?.label).toBe('Ada');
    expect(rich.roots[0]?.ariaLabel).toBe('Ada, CEO');
    expect(make({ data, nodeAriaLabel: 'title' }).roots[0]?.ariaLabel).toBe(
      'CEO',
    );
    expect(make({ data, nodeAriaLabel: 'missing' }).roots[0]?.ariaLabel).toBe(
      'Ada',
    );
  });

  it('keeps markup-like labels as plain text', () => {
    const text = '<img src=x onerror=alert(1)>';
    const model = make({ data: [{ id: '1', label: text }] });
    expect(model.roots[0]?.label).toBe(text);
    expect(model.roots[0]?.ariaLabel).toBe(text);
  });

  it('keeps long unbroken and right-to-left labels untouched', () => {
    const long = 'x'.repeat(500);
    const rtl = 'שלום עולם';
    const model = make({
      data: [
        { id: '1', label: long },
        { id: '2', label: rtl },
      ],
    });
    expect(model.roots.map((n) => n.label)).toEqual([long, rtl]);
  });

  it('keeps expansion and selection when nodeLabel changes', () => {
    const model = make({ data: sample });
    model.expand('docs');
    model.select('docs/b');
    model.setOptions({ nodeLabel: (item) => String(item['id']).toUpperCase() });
    expect(model.getNode('docs/b')?.label).toBe('DOCS/B');
    expect(model.isExpanded('docs')).toBe(true);
    expect(model.selectedKey).toBe('docs/b');
    expect(model.visible().map((n) => n.key)).toEqual([
      'docs',
      'docs/a',
      'docs/b',
      'docs/c',
      'media',
    ]);
  });
});