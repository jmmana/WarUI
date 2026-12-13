/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-type-assertion, @typescript-eslint/require-await */
import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-data-list.js';
import type { WarDataList } from './war-data-list.js';
import {
  buildGroups,
  buildIndex,
  buildTree,
  deserializeGrouping,
  filterTree,
  flattenTree,
  indexLetter,
  initialCollapsed,
  planGroups,
  serializeGrouping,
  triState,
} from './grouping.js';

const people = [
  { id: 1, name: 'Ana', dept: 'Eng', age: 30 },
  { id: 2, name: 'Bob', dept: 'Ops', age: 25 },
  { id: 3, name: 'Cy', dept: 'Eng', age: 41 },
  { id: 4, name: 'Dee', dept: null, age: 0 },
  { id: 5, name: 'Éva', dept: 'Ops', age: 19 },
];
const field = (item: unknown, name: string) =>
  (item as Record<string, unknown>)[name] ?? '';
const create = (props: Record<string, unknown> = {}) => {
  const list = document.createElement(
    'war-data-list',
  ) as unknown as WarDataList;
  list.itemKey = 'id';
  list.textField = 'name';
  list.items = people;
  Object.assign(list, props);
  document.body.append(list);
  return list;
};
const settle = async (list: WarDataList) => {
  for (let i = 0; i < 4; i++) {
    await Promise.resolve();
    await list.updateComplete;
  }
};
const q = (list: WarDataList, selector: string) => [
  ...list.shadowRoot!.querySelectorAll<HTMLElement>(selector),
];
afterEach(() => {
  document.body.replaceChildren();
});

describe('grouping module', () => {
  it('groups by field with empty bucket last and numeric zero as a key', () => {
    const groups = buildGroups(people, { groupBy: 'dept', field });
    expect(groups.map((g) => g.label)).toEqual(['Eng', 'Ops', 'Ungrouped']);
    expect(groups[0]!.indexes).toEqual([0, 2]);
    const zero = buildGroups(people, { groupBy: 'age', field });
    expect(zero.some((g) => g.key === 0 && !g.empty)).toBe(true);
    const bools = buildGroups([{ v: false }, { v: false }, { v: '' }], {
      groupBy: 'v',
      field,
    });
    expect(bools.map((g) => [g.key, g.empty])).toEqual([
      [false, false],
      [undefined, true],
    ]);
  });
  it('supports function keys, labels, exceptions and ordering', () => {
    const warn = vi.fn();
    const groups = buildGroups(people, {
      groupBy: (item) => {
        const person = item as { id: number; age: number };
        if (person.id === 2) throw new Error('boom');
        return {
          key: person.age > 28 ? 'old' : 'young',
          label: person.age > 28 ? 'Senior' : 'Junior',
        };
      },
      field,
      order: 'desc',
      warn,
    });
    expect(groups.map((g) => g.label)).toEqual([
      'Junior',
      'Senior',
      'Ungrouped',
    ]);
    expect(warn).toHaveBeenCalled();
    const custom = buildGroups(people, {
      groupBy: 'dept',
      field,
      comparator: (a, b) =>
        a.label === 'Ops' ? -1 : b.label === 'Ops' ? 1 : 0,
      emptyPosition: 'first',
    });
    expect(custom.map((g) => g.label)).toEqual(['Ungrouped', 'Ops', 'Eng']);
    const nan = vi.fn();
    buildGroups(people, {
      groupBy: 'dept',
      field,
      comparator: () => NaN,
      warn: nan,
    });
    expect(nan).toHaveBeenCalled();
  });
  it('sorts items inside groups only', () => {
    const groups = buildGroups(people, {
      groupBy: 'dept',
      field,
      itemComparator: (a, b) =>
        (b as { age: number }).age - (a as { age: number }).age,
    });
    expect(groups[0]!.indexes).toEqual([2, 0]);
  });
  it('nests groups and plans collapse', () => {
    const groups = buildGroups(people, {
      groupBy: ['dept', (i) => ((i as { age: number }).age > 20 ? 'a' : 'b')],
      field,
    });
    expect(groups[0]!.children.length).toBe(1);
    expect(groups[0]!.count).toBe(2);
    const plan = planGroups(groups, new Set([groups[0]!.id]));
    expect(plan.filter((p) => p.type === 'header').length).toBeGreaterThan(0);
    expect(plan.filter((p) => p.type === 'item').length).toBe(3);
    expect(initialCollapsed(groups, 'except-first').has(groups[0]!.id)).toBe(
      false,
    );
    expect(initialCollapsed(groups, 'all').size).toBeGreaterThan(2);
  });
  it('builds index entries with diacritic folding', () => {
    expect(indexLetter('Éva')).toBe('E');
    expect(indexLetter('42')).toBe('#');
    const groups = buildGroups(people, { groupBy: 'name', field });
    const index = buildIndex(groups, { alphabet: ['A', 'B', 'Z'] });
    expect(index.map((e) => e.disabled)).toEqual([false, false, true]);
  });
  it('builds trees from children and parent ids with cycle protection', () => {
    const nested = [{ id: 1, kids: [{ id: 2, kids: [{ id: 3 }] }] }, { id: 4 }];
    const roots = buildTree(nested, {
      getKey: (i) => (i as { id: number }).id,
      childrenOf: (i) => (i as { kids?: unknown[] }).kids,
    });
    expect(flattenTree(roots, new Set([1, 2])).map((n) => n.key)).toEqual([
      1, 2, 3, 4,
    ]);
    expect(flattenTree(roots, new Set()).map((n) => n.key)).toEqual([1, 4]);
    const flat = [
      { id: 1, p: null },
      { id: 2, p: 1 },
      { id: 3, p: 2 },
      { id: 8, p: 9 },
      { id: 9, p: 8 },
    ];
    const warn = vi.fn();
    const tree = buildTree(flat, {
      getKey: (i) => (i as { id: number }).id,
      parentOf: (i) => (i as { p: number | null }).p,
      warn,
    });
    expect(tree.map((n) => n.key)).toEqual(
      [1, 8, 9].filter((k) => tree.some((n) => n.key === k)),
    );
    expect(tree[0]!.children[0]!.children[0]!.level).toBe(2);
    expect(warn).toHaveBeenCalled();
  });
  it('filters trees preserving ancestors and computes tri-state and serialization', () => {
    const roots = buildTree([{ id: 1, kids: [{ id: 2 }, { id: 3 }] }], {
      getKey: (i) => (i as { id: number }).id,
      childrenOf: (i) => (i as { kids?: unknown[] }).kids,
    });
    const filtered = filterTree(roots, (i) => (i as { id: number }).id === 3);
    expect(filtered.nodes[0]!.children.map((c) => c.key)).toEqual([3]);
    expect([...filtered.ancestors]).toEqual([1]);
    expect(triState([1, 2], new Set([1]))).toBe('indeterminate');
    expect(triState([1, 2], new Set([1, 2]))).toBe('checked');
    expect(triState([], new Set())).toBe('unchecked');
    const text = serializeGrouping({
      groupBy: ['dept'],
      collapsed: ['x'],
      expanded: [1],
    });
    expect(deserializeGrouping(text)?.collapsed).toEqual(['x']);
    expect(deserializeGrouping('{"version":2}')).toBeUndefined();
    expect(deserializeGrouping('nope')).toBeUndefined();
  });
});

describe('war-data-list grouping', () => {
  it('renders headers, groups and fires groupsChange', async () => {
    const list = create();
    const seen: unknown[] = [];
    list.addEventListener('groupsChange', (e) =>
      seen.push((e as CustomEvent).detail.keys),
    );
    list.groupBy = 'dept';
    await settle(list);
    const headers = q(list, '[role="heading"]');
    expect(headers.map((h) => h.textContent?.trim())).toEqual([
      'Eng',
      'Ops',
      'Ungrouped',
    ]);
    const group = q(list, '[role="group"]')[0]!;
    expect(group.getAttribute('aria-labelledby')).toBe(headers[0]!.id);
    expect(seen[0]).toEqual(['Eng', 'Ops', undefined]);
    list.groupBy = null;
    await settle(list);
    expect(q(list, '[role="heading"]').length).toBe(0);
  });
  it('uses the empty label, count, summary and custom header template', async () => {
    const list = create({
      groupBy: 'dept',
      emptyGroupLabel: 'None',
      showGroupCount: true,
      groupSummary: (c: { items: unknown[] }) => `sum ${c.items.length}`,
    });
    await settle(list);
    const text = q(list, '[role="heading"]').map((h) =>
      h.textContent.replace(/\s+/g, ' ').trim(),
    );
    expect(text[2]).toContain('None');
    expect(text[0]).toContain('2');
    expect(text[0]).toContain('sum 2');
    list.groupHeaderTemplate = () => {
      throw new Error('x');
    };
    await settle(list);
    expect(q(list, '[role="heading"]')[0]!.textContent).toContain('Eng');
  });
  it('collapses groups, expand all and initial rules', async () => {
    const list = create({ groupBy: 'dept', collapsibleGroups: true });
    await settle(list);
    expect(q(list, '[role="listitem"]').length).toBe(5);
    const id = list.getGroups()[0]!.id;
    list.toggleGroup(id);
    await settle(list);
    expect(q(list, '[role="listitem"]').length).toBe(3);
    expect(q(list, '.group-toggle')[0]!.getAttribute('aria-expanded')).toBe(
      'false',
    );
    list.collapseAllGroups();
    await settle(list);
    expect(q(list, '[role="listitem"]').length).toBe(0);
    list.expandAllGroups();
    await settle(list);
    expect(q(list, '[role="listitem"]').length).toBe(5);
    const initial = create({
      groupBy: 'dept',
      collapsibleGroups: true,
      groupInitialCollapse: 'all',
    });
    await settle(initial);
    expect(q(initial, '[role="listitem"]').length).toBe(0);
  });
  it('restores serialized grouping state and keeps it across refresh', async () => {
    const list = create({ groupBy: 'dept', collapsibleGroups: true });
    await settle(list);
    list.toggleGroup(list.getGroups()[1]!.id);
    const state = list.getGroupingState();
    list.items = [...people];
    await settle(list);
    expect(list.isGroupCollapsed(list.getGroups()[1]!.id)).toBe(true);
    const other = create();
    expect(other.setGroupingState(state)).toBe(true);
    await settle(other);
    expect(other.getGroups().length).toBe(3);
    expect(other.setGroupingState('bad')).toBe(false);
  });
  it('renders the index bar and group selection tri-state', async () => {
    const list = create({
      groupBy: 'name',
      indexBar: true,
      selectionMode: 'multiple',
      groupSelection: true,
    });
    await settle(list);
    expect(q(list, '.index-letter').length).toBeGreaterThan(3);
    const list2 = create({
      groupBy: 'dept',
      selectionMode: 'multiple',
      groupSelection: true,
    });
    await settle(list2);
    const id = list2.getGroups()[0]!.id;
    list2.selectKeys([1]);
    expect(list2.getGroupSelectionState(id)).toBe('indeterminate');
    list2.toggleGroupSelection(id);
    expect(list2.getGroupSelectionState(id)).toBe('checked');
  });
});

describe('war-data-list tree', () => {
  const nodes = [
    {
      id: 'a',
      name: 'A',
      kids: [
        { id: 'a1', name: 'A1' },
        { id: 'a2', name: 'A2', kids: [{ id: 'a21', name: 'A21' }] },
      ],
    },
    { id: 'b', name: 'B' },
  ];
  const tree = (props: Record<string, unknown> = {}) => {
    const list = create({ treeChildren: 'kids', items: nodes, ...props });
    return list;
  };
  it('expands and collapses with aria attributes', async () => {
    const list = tree();
    await settle(list);
    expect(q(list, '[role="treeitem"]').length).toBe(2);
    list.toggleNode('a');
    await settle(list);
    const items = q(list, '[role="treeitem"]');
    expect(items.length).toBe(4);
    expect(items[1]!.getAttribute('aria-level')).toBe('2');
    expect(items[0]!.getAttribute('aria-expanded')).toBe('true');
    list.expandAllNodes();
    await settle(list);
    expect(q(list, '[role="treeitem"]').length).toBe(5);
    list.collapseAllNodes();
    await settle(list);
    expect(q(list, '[role="treeitem"]').length).toBe(2);
  });
  it('supports keyboard expand, collapse and parent focus', async () => {
    const list = tree({ defaultExpandLevel: 1 });
    await settle(list);
    const first = q(list, '[role="treeitem"]')[0]!;
    first.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }),
    );
    await settle(list);
    expect(list.isNodeExpanded('a')).toBe(false);
    q(list, '[role="treeitem"]')[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    await settle(list);
    expect(list.isNodeExpanded('a')).toBe(true);
  });
  it('builds from parent ids and filters preserving ancestors', async () => {
    const flat = [
      { id: 1, name: 'root', parent: null },
      { id: 2, name: 'mid', parent: 1 },
      { id: 3, name: 'leaf', parent: 2 },
      { id: 4, name: 'other', parent: null },
    ];
    const list = create({
      items: flat,
      treeParentField: 'parent',
      defaultExpandLevel: 5,
    });
    await settle(list);
    expect(q(list, '[role="treeitem"]').length).toBe(4);
    list.setSearchTerm?.('leaf');
    list.flushSearch();
    await settle(list);
    expect(q(list, '[role="treeitem"]').length).toBe(3);
  });
  it('lazy loads children with errors, retry and paging', async () => {
    let calls = 0;
    const loader = vi.fn(async (_item: unknown, ctx: { page: number }) => {
      calls++;
      if (calls === 1) throw new Error('nope');
      return {
        items: [{ id: `c${ctx.page}`, name: `C${ctx.page}` }],
        hasMore: ctx.page === 0,
      };
    });
    const list = create({
      items: [{ id: 'p', name: 'P', lazy: true }],
      treeChildren: 'kids',
      treeHasChildren: (item: unknown) =>
        (item as { lazy?: boolean }).lazy === true,
      treeLoadChildren: loader,
    });
    await settle(list);
    list.toggleNode('p');
    await settle(list);
    expect(q(list, '[role="alert"]').length).toBe(1);
    list.retryChildren('p');
    await settle(list);
    expect(q(list, '[role="treeitem"]').length).toBe(2);
    list.loadMoreChildren('p');
    await settle(list);
    expect(q(list, '[role="treeitem"]').length).toBe(3);
  });
  it('shows expandable detail rows and tri-state node selection', async () => {
    const list = tree({
      detailTemplate: () => 'more',
      selectionMode: 'multiple',
      groupSelection: true,
      defaultExpandLevel: 2,
    });
    await settle(list);
    list.toggleDetail('b');
    await settle(list);
    expect(q(list, '.detail').length).toBe(1);
    list.selectKeys(['a1']);
    expect(list.getNodeSelectionState('a')).toBe('indeterminate');
    list.toggleNodeSelection('a');
    expect(list.getNodeSelectionState('a')).toBe('checked');
    expect(list.revealKey('a21')).toBe(true);
  });
});
