import { describe, expect, it, vi } from 'vitest';
import {
  getData,
  createTree,
  getRows,
  getKeys,
  getRow,
  getFocused,
  getPart,
  emitKey,
  focus,
  emitClick,
} from './tree-view-test-kit.js';
import type {
  WarTreeItem,
  WarTreeView,
  WarTreeExpandedDetail,
} from './war-tree-view.js';

describe('war-tree-view data and ARIA', () => {
  it('draws nested items with level, position and one tab stop', async () => {
    const tree = await createTree({ defaultExpandedKeys: ['src'] });
    expect(getKeys(tree)).toEqual([
      'src',
      'app',
      'arbol',
      'docs',
      'off',
      'web',
    ]);
    const app = getRow(tree, 'app');
    expect(app.getAttribute('aria-level')).toBe('2');
    expect(app.getAttribute('aria-posinset')).toBe('1');
    expect(app.getAttribute('aria-setsize')).toBe('2');
    expect(app.hasAttribute('aria-expanded')).toBe(false);
    expect(getRow(tree, 'src').getAttribute('aria-expanded')).toBe('true');
    expect(getRows(tree).filter((r) => r.tabIndex === 0)).toHaveLength(1);
    const root = tree.shadowRoot!.querySelector('[role=tree]')!;
    expect(root.getAttribute('aria-label')).toBe('Tree');
  });

  it('builds the tree from a flat list with parent keys', async () => {
    const tree = await createTree({
      parentField: 'boss',
      items: [
        { id: 1, label: 'Ana' },
        { id: 2, label: 'Luis', boss: 1 },
      ],
      defaultExpandDepth: 1,
    });
    expect(getKeys(tree)).toEqual(['1', '2']);
    expect(getRow(tree, '2').getAttribute('aria-level')).toBe('2');
  });

  it('reads a nested list written inside the element', async () => {
    document.body.innerHTML = `<war-tree-view><ul>
      <li data-key="a" data-expanded>Animals<ul>
        <li data-key="c"><a href="#cat">Cat</a></li></ul></li>
      <li data-key="p" data-disabled>Plants</li></ul></war-tree-view>`;
    const tree = document.querySelector('war-tree-view')!;
    await tree.updateComplete;
    await vi.waitFor(() => expect(getKeys(tree)).toEqual(['a', 'c', 'p']));
    expect(getPart(tree, 'c', 'link').getAttribute('href')).toBe('#cat');
    expect(getRow(tree, 'p').getAttribute('aria-disabled')).toBe('true');
  });

  it('keeps values set before the element is defined', async () => {
    const element = document.createElement('war-tree-view-late');
    Object.assign(element, { items: getData() });
    document.body.append(element);
    const { WarTreeView } = await import('./war-tree-view.js');
    customElements.define('war-tree-view-late', class extends WarTreeView {});
    const tree = element as WarTreeView;
    await tree.updateComplete;
    expect(getRows(tree)).toHaveLength(4);
  });

  it('refuses script addresses and shows an empty message', async () => {
    const tree = await createTree({
      items: [{ id: 'x', label: 'X', href: 'javascript:alert(1)' }],
    });
    expect(getRow(tree, 'x').querySelector('a')).toBeNull();
    tree.items = [];
    await tree.updateComplete;
    expect(tree.shadowRoot!.querySelector('[role=tree]')).toBeNull();
    expect(tree.shadowRoot!.textContent).toContain('No items');
  });
});

describe('war-tree-view expansion', () => {
  it('opens with the expander and reports a cancelable event', async () => {
    const tree = await createTree();
    const seen = vi.fn();
    tree.addEventListener('war-expanded-change', (event) => {
      seen((event as CustomEvent<WarTreeExpandedDetail>).detail.expandedKeys);
      if ((event as CustomEvent<{ key: string }>).detail.key === 'docs')
        event.preventDefault();
    });
    await emitClick(tree, getPart(tree, 'src', 'expander'));
    await emitClick(tree, getPart(tree, 'docs', 'expander'));
    expect(seen).toHaveBeenNthCalledWith(1, ['src']);
    expect(getKeys(tree)).toEqual([
      'src',
      'app',
      'arbol',
      'docs',
      'off',
      'web',
    ]);
  });

  it('only asks for changes when the application controls it', async () => {
    const tree = await createTree({ expandedKeys: [] });
    tree.expand('src');
    await tree.updateComplete;
    expect(getRows(tree)).toHaveLength(4);
    tree.expandedKeys = ['src'];
    await tree.updateComplete;
    expect(getRows(tree)).toHaveLength(6);
  });

  it('takes method calls before the first update', async () => {
    const tree = document.createElement('war-tree-view');
    tree.items = getData();
    document.body.append(tree);
    tree.expand('src');
    await tree.updateComplete;
    expect(getRows(tree)).toHaveLength(6);
  });

  it('expands all, collapses all and reveals a deep node', async () => {
    const tree = await createTree();
    tree.expandAll();
    await tree.updateComplete;
    expect(getRows(tree)).toHaveLength(7);
    tree.collapseAll();
    await tree.updateComplete;
    expect(getRows(tree)).toHaveLength(4);
    expect(await tree.reveal('guide')).toBe(true);
    expect(getFocused(tree)).toBe('guide');
    expect(await tree.reveal('nothing')).toBe(false);
  });
});

describe('war-tree-view lazy loading', () => {
  const lazy = [{ id: 'root', label: 'Root' }];

  it('loads on expand, shows the state and passes the check down', async () => {
    let finish!: (items: WarTreeItem[]) => void;
    const loadChildren = vi.fn(
      () => new Promise<WarTreeItem[]>((resolve) => (finish = resolve)),
    );
    const tree = await createTree({
      items: lazy,
      loadChildren,
      checkboxes: true,
      defaultCheckedKeys: ['root'],
    });
    await focus(tree, 'root');
    await emitKey(tree, 'ArrowRight');
    expect(getRow(tree, 'root').getAttribute('aria-busy')).toBe('true');
    finish([{ id: 'kid', label: 'Kid', hasChildren: false }]);
    await vi.waitFor(() => expect(getKeys(tree)).toEqual(['root', 'kid']));
    expect(getRow(tree, 'kid').getAttribute('aria-checked')).toBe('true');
    expect(getRow(tree, 'kid').hasAttribute('aria-expanded')).toBe(false);
  });

  it('shows an error with Retry on the node', async () => {
    const loadChildren = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue([{ id: 'kid', label: 'Kid' }]);
    const tree = await createTree({ items: lazy, loadChildren });
    const failed = vi.fn();
    tree.addEventListener('war-load-error', failed);
    tree.expand('root');
    await vi.waitFor(() => expect(failed).toHaveBeenCalled());
    await tree.updateComplete;
    await emitClick(tree, getPart(tree, 'root', 'retry'));
    await vi.waitFor(() => expect(getKeys(tree)).toEqual(['root', 'kid']));
  });

  it('drops an answer for data that was replaced', async () => {
    let finish!: (items: WarTreeItem[]) => void;
    let signal!: AbortSignal;
    const tree = await createTree({
      items: lazy,
      loadChildren: (_item, context) => {
        signal = context.signal;
        return new Promise<WarTreeItem[]>((resolve) => (finish = resolve));
      },
    });
    tree.expand('root');
    const first = finish;
    const firstSignal = signal;
    tree.items = [{ id: 'root', label: 'New root' }];
    await tree.updateComplete;
    first([{ id: 'stale', label: 'Stale' }]);
    finish([{ id: 'fresh', label: 'Fresh' }]);
    await vi.waitFor(() => expect(getKeys(tree)).toEqual(['root', 'fresh']));
    expect(firstSignal.aborted).toBe(true);
  });
});

describe('war-tree-view templates, virtual rows and moves', () => {
  it('uses a custom template and per-node slots', async () => {
    const tree = await createTree({
      folderIcons: true,
      renderNode: (item, state) => `${item.label} (${state.level})`,
    });
    expect(getPart(tree, 'docs', 'label').textContent).toBe('docs (1)');
    expect(getPart(tree, 'docs', 'icon').querySelector('slot')!.name).toBe(
      'icon-docs',
    );
  });

  it('draws only part of ten thousand rows', async () => {
    const items = Array.from({ length: 10_000 }, (_, i) => ({
      id: i,
      label: `Item ${i}`,
    }));
    const tree = await createTree({ items });
    expect(getRows(tree).length).toBeLessThan(60);
    expect(getRow(tree, '0').getAttribute('aria-setsize')).toBe('10000');
    await focus(tree, '0');
    await emitKey(tree, 'End');
    expect(getFocused(tree)).toBe('9999');
    expect(getRows(tree).length).toBeLessThan(60);
  });

  it('moves a node with Alt and the arrows, unless canceled', async () => {
    const tree = await createTree({ reorderable: true });
    await focus(tree, 'docs');
    await emitKey(tree, 'ArrowUp', { altKey: true });
    expect(getKeys(tree).slice(0, 2)).toEqual(['docs', 'src']);
    await emitKey(tree, 'ArrowDown', { altKey: true });
    await emitKey(tree, 'ArrowRight', { altKey: true });
    expect(getRow(tree, 'docs').getAttribute('aria-level')).toBe('2');
    expect(getFocused(tree)).toBe('docs');
    tree.addEventListener('war-node-move', (event) => event.preventDefault());
    await emitKey(tree, 'ArrowLeft', { altKey: true });
    expect(getRow(tree, 'docs').getAttribute('aria-level')).toBe('2');
  });

  it('moves a node by dragging, never into itself', async () => {
    const tree = await createTree({ reorderable: true });
    const moves = vi.fn();
    tree.addEventListener('war-node-move', (event) => {
      moves((event as CustomEvent<unknown>).detail);
    });
    const drag = async (from: string, to: string) => {
      const fire = (key: string, type: string) => {
        const event = new MouseEvent(type, {
          bubbles: true,
          cancelable: true,
          clientY: 0.5,
        });
        getRow(tree, key).dispatchEvent(event);
      };
      fire(from, 'dragstart');
      fire(to, 'dragover');
      fire(to, 'drop');
      await tree.updateComplete;
    };
    await drag('web', 'web');
    expect(moves).not.toHaveBeenCalled();
    await drag('web', 'docs');
    expect(moves).toHaveBeenCalledWith(
      expect.objectContaining({ key: 'web', parentKey: 'docs', index: 1 }),
    );
  });
});
