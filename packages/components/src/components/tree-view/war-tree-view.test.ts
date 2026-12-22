import { describe, expect, it, vi } from 'vitest';
import {
  data,
  mount,
  rows,
  keys,
  row,
  focused,
  part,
  press,
  focus,
  click,
} from './tree-view-test-kit.js';
import type { WarTreeItem, WarTreeView } from './war-tree-view.js';

describe('war-tree-view data and ARIA', () => {
  it('draws nested items with level, position and one tab stop', async () => {
    const tree = await mount({ defaultExpandedKeys: ['src'] });
    expect(keys(tree)).toEqual(['src', 'app', 'arbol', 'docs', 'off', 'web']);
    const app = row(tree, 'app');
    expect(app.getAttribute('aria-level')).toBe('2');
    expect(app.getAttribute('aria-posinset')).toBe('1');
    expect(app.getAttribute('aria-setsize')).toBe('2');
    expect(app.hasAttribute('aria-expanded')).toBe(false);
    expect(row(tree, 'src').getAttribute('aria-expanded')).toBe('true');
    expect(rows(tree).filter((r) => r.tabIndex === 0)).toHaveLength(1);
    const root = tree.shadowRoot!.querySelector('[role=tree]')!;
    expect(root.getAttribute('aria-label')).toBe('Tree');
  });

  it('builds the tree from a flat list with parent keys', async () => {
    const tree = await mount({
      parentField: 'boss',
      items: [
        { id: 1, label: 'Ana' },
        { id: 2, label: 'Luis', boss: 1 },
      ],
      defaultExpandDepth: 1,
    });
    expect(keys(tree)).toEqual(['1', '2']);
    expect(row(tree, '2').getAttribute('aria-level')).toBe('2');
  });

  it('reads a nested list written inside the element', async () => {
    document.body.innerHTML = `<war-tree-view><ul>
      <li data-key="a" data-expanded>Animals<ul>
        <li data-key="c"><a href="#cat">Cat</a></li></ul></li>
      <li data-key="p" data-disabled>Plants</li></ul></war-tree-view>`;
    const tree = document.querySelector('war-tree-view')!;
    await tree.updateComplete;
    await vi.waitFor(() => expect(keys(tree)).toEqual(['a', 'c', 'p']));
    expect(part(tree, 'c', 'link').getAttribute('href')).toBe('#cat');
    expect(row(tree, 'p').getAttribute('aria-disabled')).toBe('true');
  });

  it('keeps values set before the element is defined', async () => {
    const element = document.createElement('war-tree-view-late');
    Object.assign(element, { items: data() });
    document.body.append(element);
    const { WarTreeView } = await import('./war-tree-view.js');
    customElements.define('war-tree-view-late', class extends WarTreeView {});
    const tree = element as WarTreeView;
    await tree.updateComplete;
    expect(rows(tree)).toHaveLength(4);
  });

  it('refuses script addresses and shows an empty message', async () => {
    const tree = await mount({
      items: [{ id: 'x', label: 'X', href: 'javascript:alert(1)' }],
    });
    expect(row(tree, 'x').querySelector('a')).toBeNull();
    tree.items = [];
    await tree.updateComplete;
    expect(tree.shadowRoot!.querySelector('[role=tree]')).toBeNull();
    expect(tree.shadowRoot!.textContent).toContain('No items');
  });
});

describe('war-tree-view expansion', () => {
  it('opens with the expander and reports a cancelable event', async () => {
    const tree = await mount();
    const seen = vi.fn();
    tree.addEventListener('war-expanded-change', (event) => {
      seen((event as CustomEvent).detail.expandedKeys);
      if ((event as CustomEvent).detail.key === 'docs') event.preventDefault();
    });
    await click(tree, part(tree, 'src', 'expander'));
    await click(tree, part(tree, 'docs', 'expander'));
    expect(seen).toHaveBeenNthCalledWith(1, ['src']);
    expect(keys(tree)).toEqual(['src', 'app', 'arbol', 'docs', 'off', 'web']);
  });

  it('only asks for changes when the application controls it', async () => {
    const tree = await mount({ expandedKeys: [] });
    tree.expand('src');
    await tree.updateComplete;
    expect(rows(tree)).toHaveLength(4);
    tree.expandedKeys = ['src'];
    await tree.updateComplete;
    expect(rows(tree)).toHaveLength(6);
  });

  it('takes method calls before the first update', async () => {
    const tree = document.createElement('war-tree-view');
    tree.items = data();
    document.body.append(tree);
    tree.expand('src');
    await tree.updateComplete;
    expect(rows(tree)).toHaveLength(6);
  });

  it('expands all, collapses all and reveals a deep node', async () => {
    const tree = await mount();
    tree.expandAll();
    await tree.updateComplete;
    expect(rows(tree)).toHaveLength(7);
    tree.collapseAll();
    await tree.updateComplete;
    expect(rows(tree)).toHaveLength(4);
    expect(await tree.reveal('guide')).toBe(true);
    expect(focused(tree)).toBe('guide');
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
    const tree = await mount({
      items: lazy,
      loadChildren,
      checkboxes: true,
      defaultCheckedKeys: ['root'],
    });
    await focus(tree, 'root');
    await press(tree, 'ArrowRight');
    expect(row(tree, 'root').getAttribute('aria-busy')).toBe('true');
    finish([{ id: 'kid', label: 'Kid', hasChildren: false }]);
    await vi.waitFor(() => expect(keys(tree)).toEqual(['root', 'kid']));
    expect(row(tree, 'kid').getAttribute('aria-checked')).toBe('true');
    expect(row(tree, 'kid').hasAttribute('aria-expanded')).toBe(false);
  });

  it('shows an error with Retry on the node', async () => {
    const loadChildren = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue([{ id: 'kid', label: 'Kid' }]);
    const tree = await mount({ items: lazy, loadChildren });
    const failed = vi.fn();
    tree.addEventListener('war-load-error', failed);
    tree.expand('root');
    await vi.waitFor(() => expect(failed).toHaveBeenCalled());
    await tree.updateComplete;
    await click(tree, part(tree, 'root', 'retry'));
    await vi.waitFor(() => expect(keys(tree)).toEqual(['root', 'kid']));
  });

  it('drops an answer for data that was replaced', async () => {
    let finish!: (items: WarTreeItem[]) => void;
    let signal!: AbortSignal;
    const tree = await mount({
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
    await vi.waitFor(() => expect(keys(tree)).toEqual(['root', 'fresh']));
    expect(firstSignal.aborted).toBe(true);
  });
});

describe('war-tree-view templates, virtual rows and moves', () => {
  it('uses a custom template and per-node slots', async () => {
    const tree = await mount({
      folderIcons: true,
      renderNode: (item, state) => `${item.label} (${state.level})`,
    });
    expect(part(tree, 'docs', 'label').textContent).toBe('docs (1)');
    expect(part(tree, 'docs', 'icon').querySelector('slot')!.name).toBe(
      'icon-docs',
    );
  });

  it('draws only part of ten thousand rows', async () => {
    const items = Array.from({ length: 10_000 }, (_, i) => ({
      id: i,
      label: `Item ${i}`,
    }));
    const tree = await mount({ items });
    expect(rows(tree).length).toBeLessThan(60);
    expect(row(tree, '0').getAttribute('aria-setsize')).toBe('10000');
    await focus(tree, '0');
    await press(tree, 'End');
    expect(focused(tree)).toBe('9999');
    expect(rows(tree).length).toBeLessThan(60);
  });

  it('moves a node with Alt and the arrows, unless canceled', async () => {
    const tree = await mount({ reorderable: true });
    await focus(tree, 'docs');
    await press(tree, 'ArrowUp', { altKey: true });
    expect(keys(tree).slice(0, 2)).toEqual(['docs', 'src']);
    await press(tree, 'ArrowDown', { altKey: true });
    await press(tree, 'ArrowRight', { altKey: true });
    expect(row(tree, 'docs').getAttribute('aria-level')).toBe('2');
    expect(focused(tree)).toBe('docs');
    tree.addEventListener('war-node-move', (event) => event.preventDefault());
    await press(tree, 'ArrowLeft', { altKey: true });
    expect(row(tree, 'docs').getAttribute('aria-level')).toBe('2');
  });

  it('moves a node by dragging, never into itself', async () => {
    const tree = await mount({ reorderable: true });
    const moves = vi.fn();
    tree.addEventListener('war-node-move', (event) =>
      moves((event as CustomEvent).detail),
    );
    const drag = async (from: string, to: string) => {
      const fire = (key: string, type: string) => {
        const event = new MouseEvent(type, {
          bubbles: true,
          cancelable: true,
          clientY: 0.5,
        });
        row(tree, key).dispatchEvent(event);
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
