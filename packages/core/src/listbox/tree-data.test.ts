import { describe, expect, it } from 'vitest';
import {
  TreeDataStore,
  type TreeDataChange,
  type TreeDataConfig,
  type TreeDataKey,
  type TreeDataStateChange,
} from './tree-data.js';

interface Item {
  id: number | string;
  name: string;
  children?: Item[];
}

const tree = (): Item[] => [
  {
    id: 1,
    name: 'A',
    children: [
      { id: 2, name: 'A1' },
      { id: 3, name: 'A2' },
      { id: 4, name: 'A3' },
    ],
  },
  { id: 5, name: 'B', children: [{ id: 6, name: 'B1' }] },
  { id: 7, name: 'C' },
];

const make = (
  items: Item[] = tree(),
  config: Partial<TreeDataConfig<Item>> = {},
): TreeDataStore<Item> =>
  new TreeDataStore<Item>(items, {
    key: 'id',
    label: 'name',
    development: false,
    ...config,
  });

const nums = (keys: readonly TreeDataKey[]): number[] =>
  keys.map(Number).sort((a, b) => a - b);

const change = (
  store: TreeDataStore<Item>,
  items: Item[],
): TreeDataChange => {
  const detail = store.setData(items);
  if (!detail) throw new Error('expected a data change');
  return detail;
};

/** Fresh copy of the items without the given ids. */
const without = (items: readonly Item[], ...ids: number[]): Item[] =>
  items
    .filter((item) => !ids.includes(item.id as number))
    .map((item) =>
      item.children
        ? { ...item, children: without(item.children, ...ids) }
        : { ...item },
    );

/** Immutable rename: copies the path and keeps every other reference. */
const rename = (items: readonly Item[], id: number, name: string): Item[] =>
  items.map((item) => {
    if (item.id === id) return { ...item, name };
    if (!item.children) return item;
    const children = rename(item.children, id, name);
    return children.some((child, i) => child !== item.children?.[i])
      ? { ...item, children }
      : item;
  });

describe('F10 immutable updates', () => {
  it('does not re-evaluate subtrees whose reference is unchanged', () => {
    const calls: number[] = [];
    const data = tree();
    const store = make(data, {
      immutable: true,
      key: (item) => {
        calls.push(item.id as number);
        return item.id;
      },
    });
    calls.length = 0;
    const detail = change(store, rename(data, 2, 'renamed'));
    expect(calls).toEqual([1, 2]);
    expect(detail.visited).toBe(2);
    expect(detail.skipped).toBe(5);
    expect(nums(detail.updated)).toEqual([1, 2]);
    expect(detail.added).toEqual([]);
    expect(detail.removed).toEqual([]);
    expect(store.getNode(2)?.item?.name).toBe('renamed');
  });

  it('evaluates every node and reports the same result in deep mode', () => {
    const data = tree();
    const store = make(data, { immutable: false });
    const detail = change(store, rename(data, 2, 'renamed'));
    expect(detail.visited).toBe(7);
    expect(detail.skipped).toBe(0);
    expect(nums(detail.updated)).toEqual([1, 2]);
  });

  it('keeps expansion, selection and focus when data is replaced', () => {
    const data = tree();
    const store = make(data, { immutable: true });
    store.setState('expanded', 1, true);
    store.setState('selected', 2, true);
    store.setFocused(3);
    const detail = change(store, rename(data, 4, 'x'));
    expect(store.stateKeys('expanded')).toEqual([1]);
    expect(store.stateKeys('selected')).toEqual([2]);
    expect(store.focused).toBe(3);
    expect(detail.stateDropped).toEqual([]);
    expect(detail.activeDescendant).toBe(3);
  });

  it('fires dataChange once per assignment and not for the same reference', () => {
    const events: TreeDataChange[] = [];
    const data = tree();
    const store = make(data, {
      immutable: true,
      onDataChange: (detail) => events.push(detail),
    });
    expect(store.setData(data)).toBeUndefined();
    expect(events).toHaveLength(0);
    store.data = rename(data, 7, 'c');
    expect(events).toHaveLength(1);
    expect(nums(events[0]?.updated ?? [])).toEqual([7]);
  });

  it('treats a new reference with identical content by mode', () => {
    const immutable = make(tree(), { immutable: true });
    const a = change(immutable, tree());
    expect(a.updated).toHaveLength(7);
    expect(a.visited).toBe(7);

    const deep = make(tree(), { immutable: false });
    const b = change(deep, tree());
    expect(b.updated).toEqual([]);
    expect(b.added).toEqual([]);
    expect(b.removed).toEqual([]);
    expect(b.visited).toBe(7);
  });

  it('detects in-place mutation in development mode', () => {
    const leaf: Item = { id: 2, name: 'A1' };
    const data: Item[] = [{ id: 1, name: 'A', children: [leaf] }];
    const warnings: string[] = [];
    const store = make(data, {
      immutable: true,
      development: true,
      onWarn: (message) => warnings.push(message),
    });
    leaf.name = 'changed';
    expect(store.setData(data)).toBeUndefined();
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('mutated in place');
  });

  it('detects in-place mutation behind a reused reference', () => {
    const leaf: Item = { id: 2, name: 'A1' };
    const data: Item[] = [{ id: 1, name: 'A', children: [leaf] }];
    const warnings: string[] = [];
    const store = make(data, {
      immutable: true,
      development: true,
      onWarn: (message) => warnings.push(message),
    });
    leaf.name = 'changed';
    const detail = change(store, [...data]);
    expect(detail.updated).toEqual([]);
    expect(warnings).toHaveLength(1);
  });

  it('stays silent outside development mode', () => {
    const leaf: Item = { id: 2, name: 'A1' };
    const data: Item[] = [{ id: 1, name: 'A', children: [leaf] }];
    const warnings: string[] = [];
    const store = make(data, {
      immutable: true,
      development: false,
      onWarn: (message) => warnings.push(message),
    });
    leaf.name = 'changed';
    store.setData(data);
    expect(warnings).toEqual([]);
  });
});

describe('F11 diff reconciliation', () => {
  it('reports added, removed, moved and updated nodes', () => {
    const store = make();
    const next: Item[] = [
      {
        id: 1,
        name: 'A',
        children: [
          { id: 2, name: 'A1' },
          { id: 4, name: 'A3' },
          { id: 6, name: 'B1' },
        ],
      },
      { id: 5, name: 'B', children: [{ id: 8, name: 'B2' }] },
      { id: 7, name: 'C!' },
    ];
    const detail = change(store, next);
    expect(detail.added).toEqual([8]);
    expect(detail.removed).toEqual([3]);
    expect(detail.moved).toEqual([{ key: 6, fromParent: 5, toParent: 1 }]);
    expect(nums(detail.updated)).toEqual([1, 5, 7]);
  });

  it('keeps state of surviving nodes and lists dropped state', () => {
    const store = make();
    store.setState('expanded', 1, true);
    store.setState('selected', 2, true);
    store.setState('selected', 3, true);
    store.setState('checked', 6, true);
    const detail = change(store, without(tree(), 3));
    expect(store.stateKeys('selected')).toEqual([2]);
    expect(store.stateKeys('expanded')).toEqual([1]);
    expect(store.stateKeys('checked')).toEqual([6]);
    expect(detail.stateDropped).toEqual([3]);
  });

  it('drops a category that is not preserved', () => {
    const store = make(tree(), { preserveState: { selection: false } });
    store.setState('expanded', 1, true);
    store.setState('selected', 2, true);
    const detail = change(store, rename(tree(), 7, 'x'));
    expect(store.stateKeys('selected')).toEqual([]);
    expect(store.stateKeys('expanded')).toEqual([1]);
    expect(detail.stateDropped).toEqual([2]);
  });

  it('keeps remaining multi-selection when some selected nodes are removed', () => {
    const store = make();
    for (const key of [2, 3, 6]) store.setState('selected', key, true);
    change(store, without(tree(), 3, 6));
    expect(store.stateKeys('selected')).toEqual([2]);
  });

  it('keeps state of a node moved into a collapsed parent', () => {
    const store = make();
    store.setState('selected', 6, true);
    const next = without(tree(), 6);
    next[0]?.children?.push({ id: 6, name: 'B1' });
    const detail = change(store, next);
    expect(detail.moved).toEqual([{ key: 6, fromParent: 5, toParent: 1 }]);
    expect(store.getState('selected', 6)).toBe(true);
    expect(store.getState('expanded', 1)).toBe(false);
  });

  it('moves focus to the next sibling first', () => {
    const store = make();
    store.setFocused(3);
    const detail = change(store, without(tree(), 3));
    expect(detail.focus).toEqual({ from: 3, to: 4, via: 'nextSibling' });
    expect(store.focused).toBe(4);
    expect(detail.activeDescendant).toBe(4);
    expect(detail.announcement).toContain('A3');
  });

  it('moves focus to the previous sibling when there is no next one', () => {
    const store = make();
    store.setFocused(4);
    const detail = change(store, without(tree(), 4));
    expect(detail.focus).toEqual({ from: 4, to: 3, via: 'previousSibling' });
  });

  it('moves focus to the parent when no sibling survives', () => {
    const store = make();
    store.setFocused(3);
    const detail = change(store, without(tree(), 2, 3, 4));
    expect(detail.focus).toEqual({ from: 3, to: 1, via: 'parent' });
    expect(store.focused).toBe(1);
  });

  it('clears focus when the whole dataset is replaced', () => {
    const store = make();
    store.setState('selected', 2, true);
    store.setFocused(3);
    const detail = change(store, [{ id: 100, name: 'new' }]);
    expect(detail.focus).toEqual({ from: 3, to: undefined, via: 'none' });
    expect(store.focused).toBeUndefined();
    expect(store.stateKeys('selected')).toEqual([]);
    expect(detail.announcement).toContain('cleared');
  });

  it('makes no announcement when focus is not affected', () => {
    const store = make();
    store.setFocused(2);
    const detail = change(store, without(tree(), 7));
    expect(detail.focus).toBeUndefined();
    expect(detail.announcement).toBeUndefined();
  });

  it('keeps the scroll anchor, or falls back like focus', () => {
    const store = make();
    store.setScrollAnchor(3);
    const kept = change(store, rename(tree(), 7, 'x'));
    expect(kept.scrollAnchor).toBe(3);
    const moved = change(store, without(tree(), 3));
    expect(moved.scrollAnchor).toBe(4);
  });
});

describe('F12 stable node identity', () => {
  it('keeps state and live handles across a hard reload', () => {
    const store = make();
    store.setState('expanded', 1, true);
    store.setState('selected', 2, true);
    const handle = store.getNode(2);
    const fresh = tree();
    const detail = change(store, fresh);
    expect(store.stateKeys('expanded')).toEqual([1]);
    expect(store.stateKeys('selected')).toEqual([2]);
    expect(detail.stateDropped).toEqual([]);
    expect(handle?.isAlive).toBe(true);
    expect(handle?.item).toBe(fresh[0]?.children?.[0]);
    expect(handle?.key).toBe(2);
  });

  it('returns a dead handle without throwing for a removed key', () => {
    const store = make();
    const handle = store.getNode(3);
    change(store, without(tree(), 3));
    expect(handle?.isAlive).toBe(false);
    expect(handle?.item).toBeUndefined();
    expect(handle?.parentKey).toBeUndefined();
    expect(store.getNode(3)).toBeUndefined();
  });

  it('revives the handle, but not the state, when a key comes back', () => {
    const store = make();
    store.setState('selected', 3, true);
    const handle = store.getNode(3);
    change(store, without(tree(), 3));
    change(store, tree());
    expect(handle?.isAlive).toBe(true);
    expect(handle?.item?.name).toBe('A2');
    expect(store.getState('selected', 3)).toBe(false);
  });

  it('resolves the parent key live', () => {
    const store = make();
    expect(store.getNode(3)?.parentKey).toBe(1);
    expect(store.getNode(1)?.parentKey).toBeUndefined();
  });

  it('treats a key changing from number to string as the same node', () => {
    const toStrings = (items: readonly Item[]): Item[] =>
      items.map((item) => ({
        ...item,
        id: String(item.id),
        ...(item.children ? { children: toStrings(item.children) } : {}),
      }));
    const store = make();
    store.setState('expanded', 1, true);
    const handle = store.getNode(1);
    const detail = change(store, toStrings(tree()));
    expect(detail.added).toEqual([]);
    expect(detail.removed).toEqual([]);
    expect(store.getState('expanded', 1)).toBe(true);
    expect(store.stateKeys('expanded')).toEqual(['1']);
    expect(handle?.isAlive).toBe(true);
    expect(handle?.key).toBe(1);
  });

  it("does not preserve state across reloads with nodeIdentity 'reference'", () => {
    const store = make(tree(), { nodeIdentity: 'reference' });
    store.setState('expanded', 1, true);
    const handle = store.getNode(1);
    const detail = change(store, tree());
    expect(store.stateKeys('expanded')).toEqual([]);
    expect(detail.stateDropped).toEqual([1]);
    expect(detail.added).toHaveLength(7);
    expect(detail.removed).toHaveLength(7);
    expect(handle?.isAlive).toBe(false);
  });

  it("keeps state in 'reference' mode while the same objects are reused", () => {
    const data = tree();
    const store = make(data, { nodeIdentity: 'reference' });
    store.setState('expanded', 1, true);
    change(store, [...data]);
    expect(store.getState('expanded', 1)).toBe(true);
  });

  it("supports keyless data in 'reference' mode and requires a key otherwise", () => {
    const keyless = new TreeDataStore<{ name: string }>(
      [{ name: 'x' }, { name: 'y' }],
      { nodeIdentity: 'reference', development: false },
    );
    expect(keyless.size).toBe(2);
    expect(
      () => new TreeDataStore<Item>(tree(), { development: false }),
    ).toThrow(TypeError);
  });

  it('emits stateChange for api and data changes but not for a restore', () => {
    const events: TreeDataStateChange[] = [];
    const store = make(tree(), { onStateChange: (e) => events.push(e) });
    store.setState('selected', 3, true);
    expect(events).toEqual([{ kind: 'selected', reason: 'api', keys: [3] }]);
    change(store, tree());
    expect(events).toHaveLength(1);
    change(store, without(tree(), 3));
    expect(events[1]).toEqual({ kind: 'selected', reason: 'data', keys: [3] });
  });

  it('refuses state for unknown keys', () => {
    const store = make();
    expect(store.setState('selected', 99, true)).toBe(false);
    expect(store.setFocused(99)).toBe(false);
    expect(store.getState('selected', 99)).toBe(false);
  });
});