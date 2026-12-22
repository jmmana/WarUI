import { describe, expect, it, vi } from 'vitest';
import {
  mount,
  rows,
  keys,
  row,
  part,
  press,
  focus,
  click,
} from './tree-view-test-kit.js';

describe('war-tree-view selection', () => {
  it('selects one node and never a disabled one', async () => {
    const tree = await mount();
    const seen = vi.fn();
    tree.addEventListener('war-selection-change', (event) =>
      seen((event as CustomEvent).detail.selectedKeys),
    );
    await click(tree, row(tree, 'docs'));
    await click(tree, row(tree, 'off'));
    expect(seen.mock.calls).toEqual([[['docs']]]);
    expect(row(tree, 'docs').getAttribute('aria-selected')).toBe('true');
    expect(row(tree, 'src').getAttribute('aria-selected')).toBe('false');
  });

  it('selects several with Ctrl, Shift and Ctrl+A', async () => {
    const tree = await mount({ selectionMode: 'multiple' });
    await click(tree, row(tree, 'src'));
    await click(tree, row(tree, 'web'), { shiftKey: true });
    expect(tree.getSelectedKeys()).toEqual(['src', 'docs', 'web']);
    await click(tree, row(tree, 'docs'), { ctrlKey: true });
    expect(tree.getSelectedKeys()).toEqual(['src', 'web']);
    tree.clearSelection();
    await focus(tree, 'src');
    await press(tree, 'ArrowDown', { shiftKey: true });
    expect(tree.getSelectedKeys()).toEqual(['src', 'docs']);
    await press(tree, 'a', { ctrlKey: true });
    expect(tree.getSelectedKeys()).toEqual(['src', 'docs', 'web']);
  });

  it('has no selection state when the mode is none', async () => {
    const tree = await mount({ selectionMode: 'none' });
    await click(tree, row(tree, 'docs'));
    expect(row(tree, 'docs').hasAttribute('aria-selected')).toBe(false);
    expect(tree.getSelectedKeys()).toEqual([]);
  });

  it('keeps a controlled selection until the property changes', async () => {
    const tree = await mount({ selectedKeys: ['web'] });
    await click(tree, row(tree, 'docs'));
    expect(row(tree, 'web').getAttribute('aria-selected')).toBe('true');
    expect(row(tree, 'docs').getAttribute('aria-selected')).toBe('false');
  });
});

describe('war-tree-view checkboxes', () => {
  it('cascades down and shows a mixed parent', async () => {
    const tree = await mount({
      checkboxes: true,
      defaultExpandedKeys: ['src'],
    });
    const seen = vi.fn();
    tree.addEventListener('war-check-change', (event) =>
      seen((event as CustomEvent).detail),
    );
    await click(tree, part(tree, 'app', 'checkbox'));
    expect(row(tree, 'src').getAttribute('aria-checked')).toBe('mixed');
    expect(seen).toHaveBeenLastCalledWith({
      checkedKeys: ['app'],
      mixedKeys: ['src'],
    });
    await focus(tree, 'src');
    await press(tree, ' ');
    await vi.waitFor(async () =>
      expect(await tree.getCheckedKeys()).toEqual(['src', 'app', 'arbol']),
    );
    expect(row(tree, 'arbol').getAttribute('aria-checked')).toBe('true');
  });

  it('checks each node alone in independent mode', async () => {
    const tree = await mount({
      checkboxes: true,
      checkMode: 'independent',
      defaultCheckedKeys: ['src'],
      defaultExpandedKeys: ['src'],
    });
    expect(row(tree, 'src').getAttribute('aria-checked')).toBe('true');
    expect(row(tree, 'app').getAttribute('aria-checked')).toBe('false');
  });

  it('follows controlled checks', async () => {
    const tree = await mount({ checkboxes: true, checkedKeys: ['docs'] });
    await click(tree, part(tree, 'docs', 'checkbox'));
    expect(row(tree, 'docs').getAttribute('aria-checked')).toBe('true');
    tree.checkedKeys = [];
    await tree.updateComplete;
    expect(row(tree, 'docs').getAttribute('aria-checked')).toBe('false');
  });
});

describe('war-tree-view filter', () => {
  it('keeps ancestors, marks the match and ignores accents', async () => {
    const tree = await mount();
    const seen = vi.fn();
    tree.addEventListener('war-filter', (event) =>
      seen((event as CustomEvent).detail),
    );
    tree.filter = 'arbol';
    await tree.updateComplete;
    expect(keys(tree)).toEqual(['src', 'arbol']);
    expect(part(tree, 'arbol', 'match').textContent).toBe('Árbol');
    expect(seen).toHaveBeenLastCalledWith({ query: 'arbol', matches: 1 });
    tree.filter = 'zzz';
    await tree.updateComplete;
    expect(tree.shadowRoot!.textContent).toContain('No matches');
    tree.filter = '';
    await tree.updateComplete;
    expect(rows(tree)).toHaveLength(4);
  });
});
