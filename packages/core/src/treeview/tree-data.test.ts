import { describe, expect, it, vi } from 'vitest';
import {
  TreeData,
  createDataAdapter,
  createFlatAdapter,
  createHierarchicalAdapter,
  normalizeKey,
  type TreeDataAdapter,
  type TreeDataAdapterConfig,
  type TreeDataError,
} from './index.js';

interface Item {
  id: string;
  parent: string | null;
  name: string;
}

const seed = (): Map<string, Item> =>
  new Map<string, Item>(
    (
      [
        { id: 'p', parent: null, name: 'P' },
        { id: 'p1', parent: 'p', name: 'P1' },
        { id: 'q', parent: null, name: 'Q' },
      ] satisfies Item[]
    ).map((item) => [item.id, item]),
  );

function mapConfig(
  model: Map<string, Item>,
  calls: string[] = [],
): TreeDataAdapterConfig<Item> {
  const rows = (): Item[] => [...model.values()];
  return {
    getRoots: () => rows().filter((i) => i.parent === null),
    getChildren: (item) => {
      calls.push(item.id);
      return rows().filter((i) => i.parent === item.id);
    },
    getKey: (item) => item.id,
    getLabel: (item) => item.name,
    hasChildren: (item) => rows().some((i) => i.parent === item.id),
  };
}

interface Nested {
  id: string;
  name: string;
  children?: Nested[];
}

/** Checks every adapter must pass; returns the keys it exposes. */
async function expectConformance<T>(
  adapter: TreeDataAdapter<T>,
): Promise<string[]> {
  const seen: string[] = [];
  const visit = async (item: T): Promise<void> => {
    const key = adapter.getKey(item);
    expect(adapter.getKey(item)).toBe(key);
    expect(seen).not.toContain(String(key));
    seen.push(String(key));
    const kids = await adapter.getChildren(item);
    expect(Array.isArray(kids)).toBe(true);
    if (adapter.hasChildren) {
      expect(adapter.hasChildren(item)).toBe(kids.length > 0);
    }
    for (const kid of kids) await visit(kid);
  };
  const roots = await adapter.getRoots();
  expect(roots.length).toBeGreaterThan(0);
  for (const root of roots) await visit(root);

  const listener = vi.fn();
  const off = adapter.subscribe(listener);
  adapter.notify();
  adapter.notify(['p']);
  expect(listener).toHaveBeenNthCalledWith(1, undefined);
  expect(listener).toHaveBeenNthCalledWith(2, ['p']);
  off();
  adapter.notify();
  expect(listener).toHaveBeenCalledTimes(2);
  return seen.sort();
}

describe('F19 custom data adapter', () => {
  it('passes the conformance checks for the reference and custom adapters', async () => {
    const custom = createDataAdapter<Item>(mapConfig(seed()));
    const flat = createFlatAdapter([...seed().values()], {
      key: 'id',
      parentKey: 'parent',
      label: 'name',
    });
    const nested = createHierarchicalAdapter<Nested>(
      [
        { id: 'p', name: 'P', children: [{ id: 'p1', name: 'P1' }] },
        { id: 'q', name: 'Q' },
      ],
      { key: 'id', label: 'name', children: 'children' },
    );
    const expected = ['p', 'p1', 'q'];
    expect(await expectConformance(custom)).toEqual(expected);
    expect(await expectConformance(flat)).toEqual(expected);
    expect(await expectConformance(nested)).toEqual(expected);
  });

  it('renders the same tree from the flat shape and the custom adapter', async () => {
    const model = seed();
    const viaAdapter = new TreeData<Item>({
      dataAdapter: createDataAdapter(mapConfig(model)),
    });
    const viaFlat = new TreeData<Item>({
      dataShape: 'flat',
      data: [...model.values()],
      key: 'id',
      parentKey: 'parent',
      label: 'name',
    });
    for (const tree of [viaAdapter, viaFlat]) {
      await tree.load();
      await tree.loadChildren('p');
    }
    const shape = (tree: TreeData<Item>) =>
      tree
        .getRoots()
        .flatMap((r) => [r, ...(tree.getDescendants(r.key) ?? [])])
        .map((n) => [n.key, n.label, n.depth]);
    expect(shape(viaAdapter)).toEqual(shape(viaFlat));
    expect(shape(viaAdapter)).toHaveLength(3);
  });

  it('gives dataAdapter precedence over data and warns when both are supplied', async () => {
    const warn = vi.fn();
    const tree = new TreeData<Item>({
      dataAdapter: createDataAdapter(mapConfig(seed())),
      data: [{ id: 'x', parent: null, name: 'X' }],
      dataShape: 'flat',
      onWarn: warn,
    });
    await tree.load();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(tree.getNode('x')).toBeNull();
    expect(tree.getNode('p')).not.toBeNull();

    const quiet = vi.fn();
    new TreeData<Item>({
      dataAdapter: createDataAdapter(mapConfig(seed())),
      onWarn: quiet,
    });
    expect(quiet).not.toHaveBeenCalled();
  });

  it('accepts promises from getRoots and getChildren', async () => {
    const model = seed();
    const sync = mapConfig(model);
    const tree = new TreeData<Item>({
      dataAdapter: createDataAdapter<Item>({
        ...sync,
        getRoots: () => Promise.resolve(sync.getRoots() as Item[]),
        getChildren: (item) => Promise.resolve(sync.getChildren(item) as Item[]),
      }),
    });
    await tree.load();
    expect(tree.getRoots().map((n) => n.key)).toEqual(['p', 'q']);
    expect((await tree.loadChildren('p'))?.map((n) => n.key)).toEqual(['p1']);
  });

  it('notify() with no keys reconciles everything that is loaded', async () => {
    const model = seed();
    const calls: string[] = [];
    const adapter = createDataAdapter(mapConfig(model, calls));
    const onChange = vi.fn();
    const tree = new TreeData<Item>({ dataAdapter: adapter, onChange });
    await tree.load();
    await tree.loadChildren('p');
    await tree.loadChildren('q');
    const before = tree.getNode('p');
    calls.length = 0;
    model.set('r', { id: 'r', parent: null, name: 'R' });
    model.delete('p1');
    adapter.notify();
    await vi.waitFor(() => expect(calls.sort()).toEqual(['p', 'q']));
    await vi.waitFor(() => expect(tree.getNode('p1')).toBeNull());
    expect(tree.getNode('r')).not.toBeNull();
    expect(tree.getNode('p')).toBe(before);
  });

  it('notify(keys) only reconciles the given keys', async () => {
    const model = seed();
    const calls: string[] = [];
    const adapter = createDataAdapter(mapConfig(model, calls));
    const onChange = vi.fn();
    const tree = new TreeData<Item>({ dataAdapter: adapter, onChange });
    await tree.load();
    await tree.loadChildren('p');
    await tree.loadChildren('q');
    calls.length = 0;
    onChange.mockClear();
    model.set('p2', { id: 'p2', parent: 'p', name: 'P2' });
    adapter.notify(['p']);
    await vi.waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(calls).toEqual(['p']);
    expect(tree.getChildren('p')?.map((n) => n.key)).toEqual(['p1', 'p2']);
  });

  it('reports a failing getChildren and keeps the previous children', async () => {
    let fail = false;
    const model = seed();
    const base = mapConfig(model);
    const errors: TreeDataError[] = [];
    const tree = new TreeData<Item>({
      dataAdapter: createDataAdapter<Item>({
        ...base,
        getChildren: (item) => {
          if (fail) throw new Error('boom');
          return base.getChildren(item);
        },
      }),
      onDataError: (e) => {
        errors.push(e);
      },
    });
    await tree.load();
    await tree.loadChildren('p');
    fail = true;
    expect(await tree.loadChildren('p')).toBeNull();
    expect(errors).toMatchObject([{ code: 'load-failed', key: 'p' }]);
    expect(tree.getChildren('p')?.map((n) => n.key)).toEqual(['p1']);
  });

  it('follows the key an adapter returns on each load', async () => {
    let n = 0;
    const item = { name: 'x' };
    const tree = new TreeData<{ name: string }>({
      dataAdapter: createDataAdapter<{ name: string }>({
        getRoots: () => [item],
        getChildren: () => [],
        getKey: () => `k${n++}`,
      }),
    });
    await tree.load();
    expect(tree.getNode('k0')).not.toBeNull();
    await tree.reconcile();
    expect(tree.getNode('k0')).toBeNull();
    expect(tree.getNode('k1')).not.toBeNull();
    expect(tree.getRoots()).toHaveLength(1);
  });
});

describe('F20 key type normalisation', () => {
  it('normalises keys per mode', () => {
    expect(normalizeKey(7, 'strict')).toEqual({ ok: true, key: 7 });
    expect(normalizeKey(7, 'string')).toEqual({ ok: true, key: '7' });
    expect(normalizeKey(7n, 'string')).toEqual({ ok: true, key: '7' });
    expect(normalizeKey('007', 'string')).toEqual({ ok: true, key: '007' });
    expect(normalizeKey('007', 'number')).toEqual({ ok: true, key: 7 });
    expect(normalizeKey(7n, 'number')).toEqual({ ok: true, key: 7 });
  });

  it('rejects keys that cannot be parsed in number mode', () => {
    for (const bad of [NaN, Infinity, 'abc', '', ' ', 2n ** 60n, null, {}]) {
      expect(normalizeKey(bad, 'number').ok).toBe(false);
    }
    expect(normalizeKey(null, 'strict').ok).toBe(false);
  });

  interface CsvRow {
    id: number;
    parent_id: string | null;
    name: string;
  }
  const csv: CsvRow[] = [
    { id: 1, parent_id: null, name: 'Company' },
    { id: 2, parent_id: '1', name: 'Engineering' },
    { id: 3, parent_id: '1', name: 'Design' },
    { id: 4, parent_id: '2', name: 'Platform' },
  ];
  const build = (keyType: 'strict' | 'string' | 'number') => {
    const adapter = createFlatAdapter(csv, {
      key: 'id',
      parentKey: 'parent_id',
      label: 'name',
      keyType,
    });
    return { adapter, tree: new TreeData<CsvRow>({ dataAdapter: adapter, keyType }) };
  };

  it('strict mode turns mismatched parent links into orphans', async () => {
    const { adapter, tree } = build('strict');
    await tree.load();
    expect(adapter.orphans.map((r) => r.id)).toEqual([2, 3, 4]);
    expect(tree.getRoots()).toHaveLength(4);
  });

  it('string and number modes assemble the tree', async () => {
    for (const mode of ['string', 'number'] as const) {
      const { adapter, tree } = build(mode);
      await tree.load();
      expect(adapter.orphans).toHaveLength(0);
      expect(tree.getRoots()).toHaveLength(1);
      const descendants = await tree.getDescendants(adapter.orphans.length ? 0 : (tree.getRoots()[0]?.key ?? 0), {
        includeUnloaded: true,
      });
      expect(descendants).toHaveLength(3);
    }
  });

  it('getNode accepts either key form when coercion is active', async () => {
    const asString = build('string').tree;
    await asString.load();
    expect(asString.getNode(1)).toBe(asString.getNode('1'));
    expect(asString.getNode(1)).not.toBeNull();
    const asNumber = build('number').tree;
    await asNumber.load();
    expect(asNumber.getNode('1')).toBe(asNumber.getNode(1));
    expect(asNumber.getNode('abc')).toBeNull();
    const strict = build('strict').tree;
    await strict.load();
    expect(strict.getNode('1')).toBeNull();
    expect(strict.getNode(1)).not.toBeNull();
  });

  it('reports a dataError for keys number mode cannot parse', async () => {
    const errors: TreeDataError[] = [];
    const tree = new TreeData<Item>({
      keyType: 'number',
      onDataError: (e) => {
        errors.push(e);
      },
      dataAdapter: createDataAdapter<Item>({
        getRoots: () => [
          { id: 'abc', parent: null, name: 'bad' },
          { id: '12', parent: null, name: 'good' },
        ],
        getChildren: () => [],
        getKey: (item) => item.id,
      }),
    });
    await tree.load();
    expect(errors).toMatchObject([{ code: 'invalid-key', key: 'abc' }]);
    expect(tree.getRoots().map((n) => n.key)).toEqual([12]);

    const flatErrors: TreeDataError[] = [];
    createFlatAdapter([{ id: 'x', parent: null, name: 'x' }], {
      key: 'id',
      parentKey: 'parent',
      keyType: 'number',
      onDataError: (e) => {
        flatErrors.push(e);
      },
    });
    expect(flatErrors).toHaveLength(1);
  });

  it('does not create duplicate identities when 7 and "7" collide', async () => {
    const errors: TreeDataError[] = [];
    const adapter = createFlatAdapter(
      [
        { id: 7 as number | string, parent: null, name: 'a' },
        { id: '7', parent: null, name: 'b' },
      ],
      {
        key: 'id',
        parentKey: 'parent',
        keyType: 'string',
        onDataError: (e) => {
          errors.push(e);
        },
      },
    );
    expect(await adapter.getRoots()).toHaveLength(1);
    expect(errors).toMatchObject([{ code: 'duplicate-key' }]);
  });
});

describe('F21 node lookup and path queries', () => {
  interface Row {
    id: number;
    parent: number | null;
    name: string;
  }
  const rows: Row[] = [
    { id: 1, parent: null, name: 'root' },
    { id: 2, parent: 1, name: 'a' },
    { id: 3, parent: 2, name: 'a1' },
    { id: 4, parent: 1, name: 'b' },
    { id: 5, parent: null, name: 'other' },
  ];
  const make = (extra: { onReveal?: never } = {}) => {
    void extra;
    return new TreeData<Row>({
      dataShape: 'flat',
      data: rows,
      key: 'id',
      parentKey: 'parent',
      label: 'name',
    });
  };

  it('answers node, parent, path and children queries', async () => {
    const tree = make();
    await tree.load();
    await tree.loadChildren(1);
    await tree.loadChildren(2);
    expect(tree.getNode(3)?.label).toBe('a1');
    expect(tree.getParent(3)?.key).toBe(2);
    expect(tree.getParent(1)).toBeNull();
    expect(tree.getPath(3)).toEqual([1, 2, 3]);
    expect(tree.getChildren(1)?.map((n) => n.key)).toEqual([2, 4]);
    expect(tree.getChildren(4)).toEqual([]);
    expect(tree.getDescendants(1)?.map((n) => n.key)).toEqual([2, 3, 4]);
  });

  it('returns null for unknown keys', async () => {
    const tree = make();
    await tree.load();
    expect(tree.getNode(99)).toBeNull();
    expect(tree.getParent(99)).toBeNull();
    expect(tree.getPath(99)).toBeNull();
    expect(tree.getChildren(99)).toBeNull();
    expect(tree.getDescendants(99)).toBeNull();
    expect(await tree.getDescendants(99, { includeUnloaded: true })).toBeNull();
    expect(await tree.revealNode(99)).toBeNull();
  });

  it('getDescendants can include unloaded nodes', async () => {
    const tree = make();
    await tree.load();
    expect(tree.getDescendants(1)).toEqual([]);
    const all = await tree.getDescendants(1, { includeUnloaded: true });
    expect(all?.map((n) => n.key)).toEqual([2, 3, 4]);
  });

  it('looks nodes up without calling the adapter', async () => {
    const big = Array.from({ length: 20000 }, (_, i) => ({
      id: i,
      parent: null as number | null,
      name: `n${i}`,
    }));
    const adapter = createFlatAdapter(big, { key: 'id', parentKey: 'parent' });
    const tree = new TreeData<Row>({ dataAdapter: adapter });
    await tree.load();
    const getKey = vi.spyOn(adapter, 'getKey');
    for (let i = 0; i < 20000; i += 1) tree.getNode(i);
    tree.getNode(-1);
    tree.getPath(19999);
    expect(getKey).not.toHaveBeenCalled();
  });

  it('reveals a node behind an unloaded ancestor chain', async () => {
    const onReveal = vi.fn();
    const tree = new TreeData<Row>({
      dataShape: 'flat',
      data: rows,
      key: 'id',
      parentKey: 'parent',
      label: 'name',
      onReveal,
    });
    await tree.load();
    expect(tree.getNode(3)).toBeNull();
    const node = await tree.revealNode(3);
    expect(node?.label).toBe('a1');
    expect(tree.isExpanded(1)).toBe(true);
    expect(tree.isExpanded(2)).toBe(true);
    expect(tree.isExpanded(5)).toBe(false);
    expect(tree.getPath(3)).toEqual([1, 2, 3]);
    expect(onReveal).toHaveBeenLastCalledWith(node, { focus: false });
    await tree.revealNode(3, { focus: true });
    expect(onReveal).toHaveBeenLastCalledWith(node, { focus: true });
  });

  it('resolves null and reports an error when an ancestor fails to load', async () => {
    const model = seed();
    const base = mapConfig(model);
    const errors: TreeDataError[] = [];
    const onReveal = vi.fn();
    const tree = new TreeData<Item>({
      dataAdapter: createDataAdapter<Item>({
        ...base,
        getChildren: (item) => {
          if (item.id === 'p') throw new Error('offline');
          return base.getChildren(item);
        },
        getAncestorKeys: (key) => (key === 'p1' ? ['p'] : undefined),
      }),
      onDataError: (e) => {
        errors.push(e);
      },
      onReveal,
    });
    await tree.load();
    expect(await tree.revealNode('p1')).toBeNull();
    expect(errors).toMatchObject([{ code: 'load-failed', key: 'p' }]);
    expect(onReveal).not.toHaveBeenCalled();
    expect(tree.isExpanded('p')).toBe(false);
  });
});