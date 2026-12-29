import { describe, expect, it, vi } from 'vitest';
import {
  createTree,
  emitClick,
  emitKey,
  focus,
  getFocused,
  getKeys,
  getPart,
  getRow,
} from './tree-view-test-kit.js';
import type { WarTreeView } from './war-tree-view.js';

const getLog = (tree: WarTreeView, ...names: string[]) => {
  const log: [string, Record<string, unknown>][] = [];
  for (const name of names)
    tree.addEventListener(`war-${name}`, (event) =>
      log.push([name, (event as CustomEvent<Record<string, unknown>>).detail]),
    );
  return log;
};
const settle = async (tree: WarTreeView) => {
  await new Promise((resolve) => setTimeout(resolve, 5));
  await tree.updateComplete;
};

describe('war-tree-view expansion methods and events', () => {
  it('returns whether it changed and can be refused', async () => {
    const tree = await createTree();
    const log = getLog(tree, 'before-expand', 'expand', 'expanded-change');
    expect(tree.expand('src')).toBe(true);
    expect(tree.expand('src')).toBe(false);
    expect(tree.expand('web')).toBe(false);
    expect(tree.toggle('none')).toBe(false);
    expect(log.map(([name]) => name)).toEqual([
      'before-expand',
      'expanded-change',
      'expand',
    ]);
    expect(log[0]![1]).toMatchObject({ key: 'src', level: 1, reason: 'api' });
    tree.addEventListener('war-before-collapse', (e) => e.preventDefault());
    expect(tree.collapse('src')).toBe(false);
    expect(tree.isExpanded('src')).toBe(true);
  });

  it('asks only when controlled, and takes a set', async () => {
    const tree = await createTree({ expandedKeys: new Set(['docs']) });
    const log = getLog(tree, 'expand', 'expanded-change');
    expect(getKeys(tree)).toContain('guide');
    tree.expand('src');
    expect(tree.isExpanded('src')).toBe(false);
    expect(log[0]![1]).toMatchObject({ reason: 'api', key: 'src' });
    tree.expandedKeys = log[0]![1].expandedKeys as string[];
    await tree.updateComplete;
    expect(log.map(([name]) => name)).toEqual(['expanded-change', 'expand']);
  });

  it('changes everything with one event, and a depth', async () => {
    const tree = await createTree({ showExpandAllButtons: true });
    await settle(tree);
    const log = getLog(tree, 'expanded-change', 'expand');
    tree.expandAll();
    expect(log).toHaveLength(1);
    expect(log[0]![1]).toMatchObject({ reason: 'expandAll' });
    tree.expandToDepth(0);
    expect(tree.getExpandedKeys()).toEqual([]);
    tree.expandToDepth(1, { rootKey: 'none' });
    expect(tree.getExpandedKeys()).toEqual([]);
    expect(
      tree.shadowRoot!.querySelectorAll('[part="expand-action"]'),
    ).toHaveLength(2);
  });

  it('follows the trigger option and the asterisk option', async () => {
    const tree = await createTree({
      expandTrigger: 'click',
      collapseOnTriggerWhenExpanded: false,
      selectOnExpandClick: false,
      expandSiblingsOnAsterisk: false,
    });
    await settle(tree);
    await emitClick(tree, getPart(tree, 'src', 'label'));
    await emitClick(tree, getPart(tree, 'src', 'label'));
    expect(tree.isExpanded('src')).toBe(true);
    expect(tree.getSelectedKeys()).toEqual([]);
    await focus(tree, 'docs');
    await emitKey(tree, '*');
    expect(tree.isExpanded('docs')).toBe(false);
    tree.expandTrigger = 'toggle';
    await emitClick(tree, getPart(tree, 'docs', 'label'));
    expect(tree.isExpanded('docs')).toBe(false);
  });
});

describe('war-tree-view reveal, selection, search and saved state', () => {
  it('reveals, or says where it was stopped', async () => {
    const tree = await createTree();
    expect(await tree.revealNode('guide')).toEqual({
      found: true,
      expandedKeys: ['docs'],
    });
    expect(getFocused(tree)).toBeUndefined();
    tree.addEventListener('war-before-expand', (e) => e.preventDefault());
    expect(await tree.revealNode('app')).toMatchObject({
      found: false,
      blockedAt: 'src',
    });
  });

  it('opens the way to the selection and closes what it opened', async () => {
    const tree = await createTree({
      autoExpandOnSelect: 'ancestors',
      collapsePreviousOnSelect: true,
    });
    await settle(tree);
    tree.selectedKeys = ['app'];
    await settle(tree);
    expect(tree.getExpandedKeys()).toEqual(['src']);
    tree.selectedKeys = ['guide'];
    await settle(tree);
    expect(tree.getExpandedKeys()).toEqual(['docs']);
  });

  it('opens matches and restores what was open', async () => {
    const tree = await createTree({ searchQuery: '' });
    tree.expand('docs');
    tree.searchQuery = 'arbol';
    await settle(tree);
    await settle(tree);
    expect(tree.getExpandedKeys().sort()).toEqual(['docs', 'src']);
    expect(getPart(tree, 'arbol', 'match').textContent).toBe('Árbol');
    tree.searchQuery = '';
    await settle(tree);
    expect(tree.getExpandedKeys()).toEqual(['docs']);
  });

  it('saves and restores, ignoring another version', async () => {
    const persistExpansion = { storageKey: 'k', debounce: 0 };
    localStorage.clear();
    const first = await createTree({ persistExpansion });
    await settle(first);
    first.expand('src');
    await settle(first);
    await settle(first);
    await vi.waitFor(() =>
      expect(localStorage.getItem('k')).toBe('{"version":1,"keys":["src"]}'),
    );
    first.remove();
    const second = await createTree({ persistExpansion });
    await settle(second);
    expect(getKeys(second)).toContain('app');
    const third = await createTree({
      persistExpansion: { ...persistExpansion, version: 2 },
      defaultExpandedKeys: ['docs'],
    });
    await settle(third);
    expect(third.getExpandedKeys()).toEqual(['docs']);
    third.clearPersistedExpansion();
    expect(localStorage.getItem('k')).toBeNull();
  });
});

describe('war-tree-view data, loading and movement', () => {
  it('keeps or prunes keys of new data and repairs the focus', async () => {
    const tree = await createTree({ defaultExpandedKeys: ['src', 'docs'] });
    const log = getLog(tree, 'stale-keys', 'expanded-change');
    await focus(tree, 'guide');
    tree.items = tree.items.filter((item) => item.id !== 'docs');
    await settle(tree);
    expect(log[0]![1]).toMatchObject({ keys: ['docs'], policy: 'prune' });
    expect(log[1]![1]).toMatchObject({
      reason: 'dataUpdate',
      expandedKeys: ['src'],
    });
    expect(getFocused(tree)).not.toBe('guide');
  });

  it('loads before opening everything, and marks an empty branch', async () => {
    const loadChildren = vi.fn(() => Promise.resolve([]));
    const tree = await createTree({
      items: [{ id: 'a', label: 'A', hasChildren: true }],
      loadChildren,
    });
    tree.expandAll({ includeUnloaded: true });
    await vi.waitFor(() =>
      expect(getRow(tree, 'a').textContent).toContain('Empty'),
    );
    expect(loadChildren).toHaveBeenCalledTimes(1);
    expect(getRow(tree, 'a').hasAttribute('aria-expanded')).toBe(false);
  });

  it('shows a loader that throws as an error to retry', async () => {
    const tree = await createTree({
      items: [{ id: 'a', label: 'A', hasChildren: true }],
      loadChildren: () => {
        throw new Error('no');
      },
    });
    tree.expand('a');
    await vi.waitFor(() =>
      expect(getPart(tree, 'a', 'retry').getAttribute('tabindex')).toBe('0'),
    );
  });

  it('says once when a movement of no length ends', async () => {
    const tree = await createTree({ animation: { duration: 0 } });
    await settle(tree);
    const log = getLog(tree, 'expand-transition-end');
    tree.expand('src');
    await settle(tree);
    tree.collapse('src');
    await settle(tree);
    expect(log.map(([, d]) => d.expanded)).toEqual([true, false]);
  });
});
