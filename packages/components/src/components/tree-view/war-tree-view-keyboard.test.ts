import { describe, expect, it, vi } from 'vitest';
import {
  mount,
  rows,
  keys,
  focused,
  press,
  focus,
} from './tree-view-test-kit.js';

describe('war-tree-view keyboard', () => {
  it('walks, opens, closes and jumps', async () => {
    const tree = await mount();
    await focus(tree, 'src');
    await press(tree, 'ArrowRight');
    expect(keys(tree)).toContain('app');
    await press(tree, 'ArrowRight');
    expect(focused(tree)).toBe('app');
    await press(tree, 'ArrowDown');
    expect(focused(tree)).toBe('arbol');
    await press(tree, 'ArrowLeft');
    expect(focused(tree)).toBe('src');
    await press(tree, 'ArrowLeft');
    expect(rows(tree)).toHaveLength(4);
    await press(tree, 'End');
    expect(focused(tree)).toBe('web');
    await press(tree, 'Home');
    expect(focused(tree)).toBe('src');
  });

  it('mirrors Left and Right in right-to-left text', async () => {
    const tree = await mount();
    tree.style.direction = 'rtl';
    await focus(tree, 'src');
    await press(tree, 'ArrowLeft');
    expect(keys(tree)).toContain('app');
  });

  it('opens every sibling with * and finds by typing', async () => {
    const tree = await mount();
    await focus(tree, 'src');
    await press(tree, '*');
    expect(rows(tree)).toHaveLength(7);
    await press(tree, 'a');
    expect(focused(tree)).toBe('app');
    await press(tree, 'a');
    expect(focused(tree)).toBe('arbol');
  });

  it('activates with Enter and lets the application keep the link', async () => {
    const tree = await mount();
    const seen = vi.fn();
    tree.addEventListener('war-activate', (event) => {
      seen((event as CustomEvent).detail.key);
      event.preventDefault();
    });
    await focus(tree, 'web');
    await press(tree, 'Enter');
    expect(seen).toHaveBeenCalledWith('web');
    expect(tree.getSelectedKeys()).toEqual([]);
  });
});
