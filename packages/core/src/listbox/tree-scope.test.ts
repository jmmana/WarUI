import { describe, expect, it, vi } from 'vitest';
import { ScopeModel, TreeModel } from './index.js';

interface Item {
  name: string;
  kind?: string;
  kids?: Item[];
  lazy?: boolean;
}

const data: Item[] = [
  {
    name: 'Fruit',
    kids: [
      { name: 'Apple', kids: [{ name: 'Fuji' }, { name: 'Gala' }] },
      { name: 'Banana' },
    ],
  },
  { name: 'Veg', kids: [{ name: 'Carrot' }] },
];

const tree = (config = {}) =>
  new TreeModel<Item>(data, { children: 'kids', label: 'name', ...config });
const names = (rows: { node: { label: string } }[]) =>
  rows.map((r) => r.node.label);

describe('TreeModel', () => {
  it('shows roots only until expanded', () => {
    const t = tree();
    expect(names(t.rows())).toEqual(['Fruit', 'Veg']);
    t.expand('0');
    expect(names(t.rows())).toEqual(['Fruit', 'Apple', 'Banana', 'Veg']);
    t.toggle('0');
    expect(names(t.rows())).toEqual(['Fruit', 'Veg']);
  });

  it('keeps ancestors of matches and expands them', () => {
    const rows = tree().rows('gala');
    expect(names(rows)).toEqual(['Fruit', 'Apple', 'Gala']);
    expect(rows.map((r) => r.matched)).toEqual([false, false, true]);
    expect(rows.map((r) => r.expanded)).toEqual([true, true, false]);
  });

  it('flattens matches with breadcrumbs', () => {
    const rows = tree().rows('a', { flat: true });
    const gala = rows.find((r) => r.node.label === 'Gala');
    expect(gala?.breadcrumb).toEqual(['Fruit', 'Apple']);
    expect(rows.every((r) => r.matched)).toBe(true);
  });

  it('applies selectable levels', () => {
    expect(tree().isSelectable(tree().find('0') as never)).toBe(false);
    const t = tree({ selectable: 'all' });
    expect(t.isSelectable(t.find('0') as never)).toBe(true);
    const levels = tree({ selectable: [1] });
    expect(levels.isSelectable(levels.find('0/0') as never)).toBe(true);
    expect(levels.isSelectable(levels.find('0/0/0') as never)).toBe(false);
  });

  it('assigns stable ids and depths', () => {
    const node = tree().find('0/0/1');
    expect(node?.label).toBe('Gala');
    expect(node?.depth).toBe(2);
  });

  it('loads lazy children on expand', async () => {
    const loadChildren = vi.fn(() => Promise.resolve([{ name: 'Leaf' }]));
    const t = new TreeModel<Item>([{ name: 'Root', lazy: true }], {
      children: 'kids',
      label: 'name',
      hasLazyChildren: (i) => i.lazy === true,
      loadChildren,
    });
    expect(t.rows()[0]?.hasChildren).toBe(true);
    t.expand('0');
    expect(t.rows()[0]?.loading).toBe(true);
    await vi.waitFor(() => expect(names(t.rows())).toEqual(['Root', 'Leaf']));
    expect(t.isSelectable(t.find('0') as never)).toBe(false);
  });

  it('reports load errors and retries on the next expand', async () => {
    let fail = true;
    const t = new TreeModel<Item>([{ name: 'Root', lazy: true }], {
      children: 'kids',
      label: 'name',
      hasLazyChildren: () => true,
      loadChildren: () =>
        fail
          ? Promise.reject(new Error('x'))
          : Promise.resolve([{ name: 'ok' }]),
    });
    t.expand('0');
    await vi.waitFor(() => expect(t.rows()[0]?.error).toBeInstanceOf(Error));
    fail = false;
    t.collapse('0');
    t.expand('0');
    await vi.waitFor(() => expect(names(t.rows())).toEqual(['Root', 'ok']));
  });
});

describe('ScopeModel', () => {
  const items = [
    { n: 'ann', k: 'user' },
    { n: 'bob', k: 'user' },
    { n: 'docs', k: 'page' },
  ];
  const make = (onScopeChange?: () => void) =>
    new ScopeModel<(typeof items)[number]>({
      scopes: [
        { id: 'all', label: 'All' },
        {
          id: 'user',
          label: 'Users',
          prefix: 'user:',
          filter: (i) => i.k === 'user',
        },
        {
          id: 'page',
          label: 'Pages',
          prefix: '@',
          filter: (i) => i.k === 'page',
        },
      ],
      ...(onScopeChange ? { onScopeChange } : {}),
    });

  it('filters by the active scope and counts others', () => {
    const s = make();
    s.select('user');
    expect(s.apply(items)).toHaveLength(2);
    expect(s.counts(items).map((c) => c.count)).toEqual([3, 2, 1]);
  });

  it('parses prefix tokens and selects the scope', () => {
    const s = make();
    expect(s.parse('USER: an')).toEqual({
      scope: 'user',
      query: 'an',
      matchedPrefix: 'user:',
    });
    expect(s.active).toBe('user');
    expect(s.parse('@doc').query).toBe('doc');
    expect(s.active).toBe('page');
    expect(s.parse('plain')).toEqual({ scope: 'page', query: 'plain' });
  });

  it('suggests another scope when the active one is empty', () => {
    const s = make();
    s.select('page');
    expect(s.suggest([items[0] as never])?.count).toBe(1);
    expect(s.suggest(items)).toBeUndefined();
  });

  it('steps through scopes, wraps and ignores unknown ids', () => {
    const onChange = vi.fn();
    const s = make(onChange);
    expect(s.step(-1)).toBe('page');
    expect(s.step(1)).toBe('all');
    expect(s.select('nope')).toBe(false);
    expect(onChange).toHaveBeenCalledTimes(2);
  });
});
