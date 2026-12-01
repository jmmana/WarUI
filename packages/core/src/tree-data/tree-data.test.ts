import { describe, expect, it } from 'vitest';
import {
  TreeData,
  TreeDataError,
  domId,
  instanceKey,
  type MultiParentPolicy,
  type TreeDataChange,
  type TreeDataErrorInfo,
  type TreeDataOptions,
  type TreeEdge,
  type TreeShape,
  type TreeSource,
} from './index.js';

interface N {
  id: string;
  name?: string;
  children?: N[];
  hasChildren?: boolean;
}

const codeOf = (fn: () => unknown): string | undefined => {
  try {
    fn();
  } catch (error) {
    return error instanceof TreeDataError ? error.code : 'other';
  }
  return undefined;
};

const adjacency = (ids: string[], pairs: [string, string][]): TreeSource<N> => ({
  shape: 'adjacency',
  data: {
    nodes: ids.map((id) => ({ id })),
    edges: pairs.map(([parent, child]) => ({ parent, child })),
  },
});

const dagSource = (): TreeSource<N> =>
  adjacency(
    ['lib', 'button', 'input', 'select', 'icon', 'glyph'],
    [
      ['lib', 'button'],
      ['lib', 'input'],
      ['lib', 'select'],
      ['button', 'icon'],
      ['input', 'icon'],
      ['select', 'icon'],
      ['icon', 'glyph'],
    ],
  );

const dag = (options: TreeDataOptions<N> = {}) =>
  new TreeData<N>(dagSource(), { multiParentPolicy: 'duplicate', ...options });

const sample = (): TreeSource<N> => ({
  shape: 'hierarchical',
  data: [
    {
      id: 'docs',
      name: 'Docs',
      children: [
        { id: 'a', name: 'A' },
        { id: 'b', name: 'B', children: [{ id: 'c', name: 'C' }] },
      ],
    },
    { id: 'archive', name: 'Archive', hasChildren: true },
  ],
});

const expandAll = (m: TreeData<N>) => {
  for (const i of m.instances()) m.expand(i.instanceKey);
};

describe('multi-parent policies (F22)', () => {
  it('renders the shared node in every location with deterministic keys', () => {
    const keys = (m: TreeData<N>) =>
      m.getInstances('icon').map((i) => i.instanceKey);
    expect(keys(dag())).toEqual([
      'lib/button/icon',
      'lib/input/icon',
      'lib/select/icon',
    ]);
    expect(keys(dag())).toEqual(keys(dag()));
    expect(dag().getInstances('glyph')).toHaveLength(3);
    expect(dag().instances()).toHaveLength(10);
  });

  it('rejects with the error policy and keeps the first edge with firstEdge', () => {
    expect(codeOf(() => new TreeData<N>(dagSource()))).toBe('multiParent');
    const first = dag({ multiParentPolicy: 'firstEdge' });
    expect(first.getInstances('icon').map((i) => i.instanceKey)).toEqual([
      'lib/button/icon',
    ]);
  });

  it('handles diamond graphs', () => {
    const diamond = adjacency(
      ['A', 'B', 'C', 'D'],
      [
        ['A', 'B'],
        ['A', 'C'],
        ['B', 'D'],
        ['C', 'D'],
      ],
    );
    const dup = new TreeData<N>(diamond, { multiParentPolicy: 'duplicate' });
    expect(dup.getInstances('D').map((i) => i.instanceKey)).toEqual([
      'A/B/D',
      'A/C/D',
    ]);
    const first = new TreeData<N>(diamond, { multiParentPolicy: 'firstEdge' });
    expect(first.getInstances('D')).toHaveLength(1);
  });

  it('disallows cycles in every policy', () => {
    const cyclic = adjacency(
      ['r', 'a', 'b'],
      [
        ['r', 'a'],
        ['a', 'b'],
        ['b', 'a'],
      ],
    );
    for (const policy of ['error', 'firstEdge', 'duplicate'] as const)
      expect(
        codeOf(
          () => new TreeData<N>(cyclic, { multiParentPolicy: policy }),
        ),
      ).toBe('cycle');
    const self = adjacency(['a'], [['a', 'a']]);
    expect(codeOf(() => new TreeData<N>(self))).toBe('cycle');
    const flat: TreeSource<{ id: string; parentId: string }> = {
      shape: 'flat',
      data: [
        { id: 'a', parentId: 'b' },
        { id: 'b', parentId: 'a' },
      ],
    };
    expect(codeOf(() => new TreeData(flat))).toBe('cycle');
  });

  it('escapes separators so instance keys stay unambiguous', () => {
    expect(instanceKey(['r', 'a/b'])).toBe('r/a\\/b');
    expect(instanceKey(['r', 'a', 'b'])).not.toBe(instanceKey(['r', 'a/b']));
    expect(domId('r/a')).not.toBe(domId('r_2f_a'));
  });

  it('caps the number of instances for very wide fan-in', () => {
    const ids = ['r'];
    const edges: [string, string][] = [
      ['r', 'x0'],
      ['r', 'y0'],
    ];
    for (let i = 0; i < 30; i++) ids.push(`x${i}`, `y${i}`);
    for (let i = 0; i < 29; i++)
      for (const p of ['x', 'y'])
        for (const c of ['x', 'y']) edges.push([`${p}${i}`, `${c}${i + 1}`]);
    const source = adjacency(ids, edges);
    expect(
      codeOf(
        () =>
          new TreeData<N>(source, {
            multiParentPolicy: 'duplicate',
            maxInstances: 100,
          }),
      ),
    ).toBe('instanceLimit');
  });

  it('tracks selection per instance or per data key', () => {
    const perInstance = dag();
    perInstance.select('lib/button/icon');
    expect(perInstance.isSelected('lib/button/icon')).toBe(true);
    expect(perInstance.isSelected('lib/input/icon')).toBe(false);

    const perKey = dag({ selectionTracking: 'key' });
    perKey.select('lib/button/icon');
    expect(perKey.isSelected('lib/input/icon')).toBe(true);
    expect(perKey.isSelected('lib/select/icon')).toBe(true);
    expect(perKey.getSelected()).toEqual(['icon']);
    expect(perKey.select('missing')).toBe(false);
  });

  it('shows data edits in every instance and gives distinct DOM ids', () => {
    const m = dag();
    expandAll(m);
    const changes: TreeDataChange[] = [];
    m.on('dataChange', (c) => changes.push(c));
    expect(m.updateItem('icon', { name: 'Icon 2' })).toBe(true);
    expect(changes).toEqual([{ updated: ['icon'] }]);
    const rows = m.rows();
    const icons = rows.filter((r) => r.key === 'icon');
    expect(icons).toHaveLength(3);
    expect(icons.every((r) => r.item.name === 'Icon 2')).toBe(true);
    expect(icons.every((r) => r.alsoIn === 2)).toBe(true);
    expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
  });
});

describe('remapKey (F23)', () => {
  const setup = () => {
    const m = new TreeData<N>(sample());
    m.addNodes([{ id: 'tmp', name: 'New' }], 'docs');
    m.addNodes([{ id: 'kid', name: 'Kid' }], 'tmp');
    m.expand('docs');
    m.expand('docs/tmp');
    m.select('docs/tmp');
    m.focus('docs/tmp');
    return m;
  };

  it('moves index, references and view state together', () => {
    const m = setup();
    const changes: TreeDataChange[] = [];
    m.on('dataChange', (c) => changes.push(c));
    expect(m.remapKey('tmp', 'real')).toBe(true);
    expect(changes).toEqual([{ remapped: [{ from: 'tmp', to: 'real' }] }]);
    expect(m.getItem('tmp')).toBeUndefined();
    expect(m.getItem('real')).toEqual({ id: 'real', name: 'New' });
    expect(m.getSelected()).toEqual(['docs/real']);
    expect(m.getFocused()).toBe('docs/real');
    expect(m.getExpanded().sort()).toEqual(['docs', 'docs/real']);
    expect(m.getInstances('kid')[0]?.instanceKey).toBe('docs/real/kid');
    const edges = m.exportData({ shape: 'adjacency' }).data;
    expect(edges).toMatchObject({
      edges: expect.arrayContaining([
        { parent: 'docs', child: 'real' },
        { parent: 'real', child: 'kid' },
      ]),
    });
    expect(m.rows().map((r) => r.key)).toEqual([
      'docs',
      'a',
      'b',
      'real',
      'kid',
      'archive',
    ]);
  });

  it('supports chains of remaps', () => {
    const m = setup();
    expect(m.remapKey('tmp', 'srv')).toBe(true);
    expect(m.remapKey('srv', 'final')).toBe(true);
    expect(m.getSelected()).toEqual(['docs/final']);
    expect(m.getInstances('kid')[0]?.instanceKey).toBe('docs/final/kid');
  });

  it('remaps per-key selection', () => {
    const m = new TreeData<N>(sample(), { selectionTracking: 'key' });
    m.addNodes([{ id: 'tmp' }]);
    m.select('tmp');
    m.remapKey('tmp', 'real');
    expect(m.getSelected()).toEqual(['real']);
  });

  it('emits dataError and changes nothing on conflicts', () => {
    const m = setup();
    const errors: TreeDataErrorInfo[] = [];
    const changes: TreeDataChange[] = [];
    m.on('dataError', (e) => errors.push(e));
    m.on('dataChange', (c) => changes.push(c));
    expect(m.remapKey('tmp', 'docs')).toBe(false);
    expect(errors).toMatchObject([{ code: 'keyConflict', key: 'docs' }]);
    expect(m.remapKey('nope', 'x')).toBe(false);
    expect(errors[1]?.code).toBe('unknownNode');
    expect(changes).toEqual([]);
    expect(m.getItem('tmp')).toBeDefined();
    expect(m.getSelected()).toEqual(['docs/tmp']);
  });

  it('adds duplicates as errors and removes a node with its state', () => {
    const m = setup();
    const errors: TreeDataErrorInfo[] = [];
    m.on('dataError', (e) => errors.push(e));
    expect(m.addNodes([{ id: 'a' }], 'docs')).toBe(false);
    expect(errors[0]?.code).toBe('duplicateKey');
    const changes: TreeDataChange[] = [];
    m.on('dataChange', (c) => changes.push(c));
    expect(m.removeNode('tmp')).toBe(true);
    expect(changes).toEqual([{ removed: ['tmp', 'kid'] }]);
    expect(m.getSelected()).toEqual([]);
    expect(m.getFocused()).toBeUndefined();
    expect(m.getItem('kid')).toBeUndefined();
  });
});

describe('exportData (F24)', () => {
  it.each(['hierarchical', 'flat', 'adjacency'] as TreeShape[])(
    'round-trips the %s shape with the same structure and order',
    (shape) => {
      const m = new TreeData<N>(sample());
      m.addNodes([{ id: 'z', name: 'Z' }], 'b', 0);
      const exported = m.exportData({ shape });
      const again = new TreeData(exported);
      expect(again.exportData({ shape }).data).toEqual(exported.data);
      expect(again.instances().map((i) => i.instanceKey)).toEqual(
        m.instances().map((i) => i.instanceKey),
      );
    },
  );

  it('marks unloaded branches with hasChildren and nothing else', () => {
    const m = new TreeData<N>(sample());
    const flat = m.exportData({ shape: 'flat' }).data as Record<
      string,
      unknown
    >[];
    expect(flat.find((n) => n.id === 'archive')).toMatchObject({
      hasChildren: true,
      parentId: null,
    });
    expect(flat.find((n) => n.id === 'a')).not.toHaveProperty('hasChildren');
    expect(flat.map((n) => n.id)).toEqual(['docs', 'a', 'b', 'c', 'archive']);
  });

  it('follows the accessors and lets options override field names', () => {
    const source: TreeSource<{ uid: string; kids?: unknown[] }> = {
      shape: 'hierarchical',
      data: [{ uid: 'r', kids: [{ uid: 'c' }] }],
    };
    const m = new TreeData(source, {
      accessors: { key: 'uid', children: 'kids' },
    });
    expect(m.exportData().data).toEqual([{ uid: 'r', kids: [{ uid: 'c' }] }]);
    expect(m.exportData({ fields: { children: 'items' } }).data).toEqual([
      { uid: 'r', items: [{ uid: 'c' }] },
    ]);
    expect(m.exportData({ shape: 'flat', fields: { parentId: 'up' } }).data).toEqual(
      [
        { uid: 'r', up: null },
        { uid: 'c', up: 'r' },
      ],
    );
  });

  it('requires a mapper or field for function accessors', () => {
    const m = new TreeData<N>(sample(), { accessors: { key: (n) => n.id } });
    expect(codeOf(() => m.exportData())).toBe('exportMapper');
    expect(m.exportData({ fields: { key: 'id' } }).data).toHaveLength(2);
    const mapped = m.exportData({
      shape: 'flat',
      mapper: (item, ctx) => ({ code: ctx.key, name: item.name }),
    }).data as Record<string, unknown>[];
    expect(mapped[1]).toEqual({ code: 'a', name: 'A', parentId: 'docs' });
  });

  it('handles multi-parent models per shape', () => {
    const m = dag();
    expect(codeOf(() => m.exportData({ shape: 'flat' }))).toBe(
      'multiParentExport',
    );
    const flat = m.exportData({ shape: 'flat', onMultiParent: 'firstEdge' })
      .data as Record<string, unknown>[];
    expect(flat.filter((n) => n.id === 'icon')).toEqual([
      { id: 'icon', parentId: 'button' },
    ]);
    const again = new TreeData(m.exportData({ shape: 'adjacency' }), {
      multiParentPolicy: 'duplicate',
    });
    expect(again.instances().map((i) => i.instanceKey)).toEqual(
      m.instances().map((i) => i.instanceKey),
    );
  });

  it('adds view state only when asked', () => {
    const m = new TreeData<N>(sample());
    m.expand('docs');
    m.select('docs/a');
    m.focus('docs/a');
    expect(m.exportData()).not.toHaveProperty('view');
    expect(m.exportData({ includeViewState: true }).view).toEqual({
      expanded: ['docs'],
      selected: ['docs/a'],
      focused: 'docs/a',
    });
  });

  it('imports flat sources and rejects unknown parents and duplicate keys', () => {
    const flat: TreeSource<{ id: string; parentId: string | null }> = {
      shape: 'flat',
      data: [
        { id: 'c', parentId: 'r' },
        { id: 'r', parentId: null },
      ],
    };
    expect(new TreeData(flat).instances().map((i) => i.instanceKey)).toEqual([
      'r',
      'r/c',
    ]);
    expect(
      codeOf(
        () =>
          new TreeData({
            shape: 'flat',
            data: [{ id: 'c', parentId: 'zz' }],
          }),
      ),
    ).toBe('unknownNode');
    expect(
      codeOf(
        () =>
          new TreeData({
            shape: 'flat',
            data: [{ id: 'c' }, { id: 'c' }],
          }),
      ),
    ).toBe('duplicateKey');
  });
});

describe('types', () => {
  it('accepts every policy name', () => {
    const policies: MultiParentPolicy[] = ['error', 'firstEdge', 'duplicate'];
    const edge: TreeEdge = { parent: 1, child: 2 };
    expect(policies).toHaveLength(3);
    expect(edge.parent).toBe(1);
  });
});