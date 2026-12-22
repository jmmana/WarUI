import { describe, expect, it, vi } from 'vitest';
import {
  createTree,
  getRows,
  getKeys,
  getFocused,
  emitKey,
  focus,
} from './tree-view-test-kit.js';

describe('war-tree-view keyboard', () => {
  it('walks, opens, closes and jumps', async () => {
    const tree = await createTree();
    await focus(tree, 'src');
    await emitKey(tree, 'ArrowRight');
    expect(getKeys(tree)).toContain('app');
    await emitKey(tree, 'ArrowRight');
    expect(getFocused(tree)).toBe('app');
    await emitKey(tree, 'ArrowDown');
    expect(getFocused(tree)).toBe('arbol');
    await emitKey(tree, 'ArrowLeft');
    expect(getFocused(tree)).toBe('src');
    await emitKey(tree, 'ArrowLeft');
    expect(getRows(tree)).toHaveLength(4);
    await emitKey(tree, 'End');
    expect(getFocused(tree)).toBe('web');
    await emitKey(tree, 'Home');
    expect(getFocused(tree)).toBe('src');
  });

  it('keeps the focus on the parent when its branch closes', async () => {
    const tree = await createTree({ defaultExpandedKeys: ['src'] });
    await focus(tree, 'app');
    tree.collapseAll();
    await tree.updateComplete;
    expect(getFocused(tree)).toBe('src');
  });

  it('mirrors Left and Right in right-to-left text', async () => {
    const tree = await createTree();
    tree.style.direction = 'rtl';
    await focus(tree, 'src');
    await emitKey(tree, 'ArrowLeft');
    expect(getKeys(tree)).toContain('app');
  });

  it('opens every sibling with * and finds by typing', async () => {
    const tree = await createTree();
    await focus(tree, 'src');
    await emitKey(tree, '*');
    expect(getRows(tree)).toHaveLength(7);
    await emitKey(tree, 'a');
    expect(getFocused(tree)).toBe('app');
    await emitKey(tree, 'a');
    expect(getFocused(tree)).toBe('arbol');
  });

  it('activates with Enter and lets the application keep the link', async () => {
    const tree = await createTree();
    const seen = vi.fn();
    tree.addEventListener('war-activate', (event) => {
      seen((event as CustomEvent<{ key: string }>).detail.key);
      event.preventDefault();
    });
    await focus(tree, 'web');
    await emitKey(tree, 'Enter');
    expect(seen).toHaveBeenCalledWith('web');
    expect(tree.getSelectedKeys()).toEqual([]);
  });
});
