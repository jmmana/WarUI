import type { WarTreeSelectionDetail } from './war-tree-view.js';
import { describe, expect, it, vi } from 'vitest';
import {
  createTree,
  getRows,
  getKeys,
  getRow,
  getPart,
  emitKey,
  focus,
  emitClick,
} from './tree-view-test-kit.js';

describe('war-tree-view selection', () => {
  it('selects one node and never a disabled one', async () => {
    const tree = await createTree();
    const seen = vi.fn();
    tree.addEventListener('war-selection-change', (event) => {
      seen((event as CustomEvent<WarTreeSelectionDetail>).detail.selectedKeys);
    });
    await emitClick(tree, getRow(tree, 'docs'));
    await emitClick(tree, getRow(tree, 'off'));
    expect(seen.mock.calls).toEqual([[['docs']]]);
    expect(getRow(tree, 'docs').getAttribute('aria-selected')).toBe('true');
    expect(getRow(tree, 'src').getAttribute('aria-selected')).toBe('false');
  });

  it('selects several with Ctrl, Shift and Ctrl+A', async () => {
    const tree = await createTree({ selectionMode: 'multiple' });
    await emitClick(tree, getRow(tree, 'src'));
    await emitClick(tree, getRow(tree, 'web'), { shiftKey: true });
    expect(tree.getSelectedKeys()).toEqual(['src', 'docs', 'web']);
    await emitClick(tree, getRow(tree, 'docs'), { ctrlKey: true });
    expect(tree.getSelectedKeys()).toEqual(['src', 'web']);
    tree.clearSelection();
    await focus(tree, 'src');
    await emitKey(tree, 'ArrowDown', { shiftKey: true });
    expect(tree.getSelectedKeys()).toEqual(['src', 'docs']);
    await emitKey(tree, 'a', { ctrlKey: true });
    expect(tree.getSelectedKeys()).toEqual(['src', 'docs', 'web']);
  });

  it('has no selection state when the mode is none', async () => {
    const tree = await createTree({ selectionMode: 'none' });
    await emitClick(tree, getRow(tree, 'docs'));
    expect(getRow(tree, 'docs').hasAttribute('aria-selected')).toBe(false);
    expect(tree.getSelectedKeys()).toEqual([]);
  });

  it('keeps a controlled selection until the property changes', async () => {
    const tree = await createTree({ selectedKeys: ['web'] });
    await emitClick(tree, getRow(tree, 'docs'));
    expect(getRow(tree, 'web').getAttribute('aria-selected')).toBe('true');
    expect(getRow(tree, 'docs').getAttribute('aria-selected')).toBe('false');
  });
});

describe('war-tree-view checkboxes', () => {
  it('cascades down and shows a mixed parent', async () => {
    const tree = await createTree({
      checkboxes: true,
      defaultExpandedKeys: ['src'],
    });
    const seen = vi.fn();
    tree.addEventListener('war-check-change', (event) => {
      seen((event as CustomEvent<unknown>).detail);
    });
    await emitClick(tree, getPart(tree, 'app', 'checkbox'));
    expect(getRow(tree, 'src').getAttribute('aria-checked')).toBe('mixed');
    expect(seen).toHaveBeenLastCalledWith({
      checkedKeys: ['app'],
      mixedKeys: ['src'],
      indeterminateKeys: ['src'],
      pendingKeys: [],
      key: 'app',
      item: expect.objectContaining({ id: 'app' }) as unknown,
      action: 'check',
      source: 'user',
    });
    await focus(tree, 'src');
    await emitKey(tree, ' ');
    await vi.waitFor(async () =>
      expect(await tree.getCheckedKeys()).toEqual(['src', 'app', 'arbol']),
    );
    expect(getRow(tree, 'arbol').getAttribute('aria-checked')).toBe('true');
  });

  it('checks each node alone in independent mode', async () => {
    const tree = await createTree({
      checkboxes: true,
      checkMode: 'independent',
      defaultCheckedKeys: ['src'],
      defaultExpandedKeys: ['src'],
    });
    expect(getRow(tree, 'src').getAttribute('aria-checked')).toBe('true');
    expect(getRow(tree, 'app').getAttribute('aria-checked')).toBe('false');
  });

  it('follows controlled checks', async () => {
    const tree = await createTree({ checkboxes: true, checkedKeys: ['docs'] });
    await emitClick(tree, getPart(tree, 'docs', 'checkbox'));
    expect(getRow(tree, 'docs').getAttribute('aria-checked')).toBe('true');
    tree.checkedKeys = [];
    await tree.updateComplete;
    expect(getRow(tree, 'docs').getAttribute('aria-checked')).toBe('false');
  });
});

describe('war-tree-view filter', () => {
  it('keeps ancestors, marks the match and ignores accents', async () => {
    const tree = await createTree();
    const seen = vi.fn();
    tree.addEventListener('war-filter', (event) => {
      seen((event as CustomEvent<unknown>).detail);
    });
    tree.filter = 'arbol';
    await tree.updateComplete;
    expect(getKeys(tree)).toEqual(['src', 'arbol']);
    expect(getPart(tree, 'arbol', 'match').textContent).toBe('Árbol');
    expect(seen).toHaveBeenLastCalledWith({ query: 'arbol', matches: 1 });
    tree.filter = 'zzz';
    await tree.updateComplete;
    expect(tree.shadowRoot!.textContent).toContain('No matches');
    tree.filter = '';
    await tree.updateComplete;
    expect(getRows(tree)).toHaveLength(4);
  });
});
