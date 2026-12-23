import { describe, expect, it, vi } from 'vitest';
import {
  createTree,
  emitClick,
  emitKey,
  focus,
  getKeys,
  getPart,
  getRow,
} from './tree-view-test-kit.js';
import type { WarTreeMove, WarTreeView } from './war-tree-view.js';

const getButton = (tree: WarTreeView, name: string) =>
  tree.shadowRoot!.querySelector<HTMLButtonElement>(`[part~="${name}"]`)!;

async function createMoveTree(props: Partial<WarTreeView> = {}) {
  const tree = await createTree({
    moveMode: true,
    defaultExpandedKeys: ['src', 'docs'],
    ...props,
  });
  await vi.waitFor(() => expect(getButton(tree, 'move-start')).not.toBeNull());
  const moves: WarTreeMove[] = [];
  tree.addEventListener('war-node-move', (event) =>
    moves.push((event as CustomEvent<WarTreeMove>).detail),
  );
  return { tree, moves };
}

const tap = async (tree: WarTreeView, key: string) =>
  emitClick(tree, getPart(tree, key, 'label'));
const press = async (tree: WarTreeView, name: string) => {
  getButton(tree, name).click();
  await tree.updateComplete;
  await tree.updateComplete;
};
const announced = () =>
  document.querySelector('[data-war-live-region="polite"]')!.textContent;
const expectAnnounced = (text: string) =>
  vi.waitFor(() => expect(announced()).toContain(text));

describe('war-tree-view move mode (TREE-A22-F25)', () => {
  it('moves a node with taps alone, announcing each step', async () => {
    const { tree, moves } = await createMoveTree();
    await tap(tree, 'app');
    await press(tree, 'move-start');
    await expectAnnounced('App.ts picked up');
    await tap(tree, 'docs');
    await expectAnnounced('Inside docs');
    expect(getRow(tree, 'docs').dataset.drop).toBe('inside');
    await press(tree, 'move-inside');
    expect(moves).toMatchObject([{ key: 'app', parentKey: 'docs', index: 1 }]);
    await expectAnnounced('App.ts moved to docs');
    expect(getKeys(tree)).toEqual([
      'src',
      'arbol',
      'docs',
      'guide',
      'app',
      'off',
      'web',
    ]);
  });

  it('does not select or activate the tapped target', async () => {
    const { tree } = await createMoveTree();
    const selected = vi.fn();
    const activated = vi.fn();
    await tap(tree, 'app');
    await press(tree, 'move-start');
    tree.addEventListener('war-selection-change', selected);
    tree.addEventListener('war-activate', activated);
    await tap(tree, 'guide');
    expect(selected).not.toHaveBeenCalled();
    expect(activated).not.toHaveBeenCalled();
  });

  it('picks up, navigates and drops with the keyboard', async () => {
    const { tree, moves } = await createMoveTree();
    await focus(tree, 'app');
    await emitKey(tree, 'Enter');
    await expectAnnounced('App.ts picked up');
    await emitKey(tree, 'ArrowDown');
    await expectAnnounced('After Árbol.ts');
    await emitKey(tree, 'ArrowUp', { shiftKey: true });
    await expectAnnounced('Before Árbol.ts');
    await emitKey(tree, 'ArrowDown', { shiftKey: true });
    await emitKey(tree, 'Enter');
    await vi.waitFor(() => expect(moves).toHaveLength(1));
    expect(moves[0]).toMatchObject({ key: 'app', parentKey: 'src', index: 1 });
  });

  it.each(['Escape', 'Backspace'])('cancels with %s', async (key) => {
    const { tree, moves } = await createMoveTree();
    await focus(tree, 'app');
    await emitKey(tree, 'Enter');
    await emitKey(tree, 'ArrowDown');
    await emitKey(tree, key);
    await expectAnnounced('Move cancelled');
    expect(moves).toEqual([]);
    expect(getButton(tree, 'move-start')).not.toBeNull();
    expect(getRow(tree, 'app').hasAttribute('data-moving')).toBe(false);
  });

  it('cancels with the Cancel button', async () => {
    const { tree, moves } = await createMoveTree();
    await focus(tree, 'app');
    await press(tree, 'move-start');
    await press(tree, 'move-cancel');
    expect(moves).toEqual([]);
    expect(getButton(tree, 'move-start')).not.toBeNull();
  });

  it('loads a lazy target before moving a node inside it', async () => {
    const loadChildren = vi.fn(() =>
      Promise.resolve([{ id: 'old', label: 'Old' }]),
    );
    const { tree, moves } = await createMoveTree({
      items: [
        { id: 'a', label: 'A', hasChildren: false },
        { id: 'lazy', label: 'Lazy', hasChildren: true },
      ],
      loadChildren,
    });
    await focus(tree, 'a');
    await tree.beginMove();
    expect(await tree.completeMove('lazy', 'inside')).toBe(true);
    expect(loadChildren).toHaveBeenCalledOnce();
    expect(moves[0]).toMatchObject({ key: 'a', parentKey: 'lazy', index: 1 });
  });

  it('moves every selected node together, in order', async () => {
    const { tree, moves } = await createMoveTree({
      selectionMode: 'multiple',
      defaultSelectedKeys: ['app', 'arbol'],
    });
    await focus(tree, 'arbol');
    await tree.beginMove();
    await expectAnnounced('2 nodes picked up');
    await tree.completeMove('docs', 'inside');
    expect(moves.map((move) => [move.key, move.index])).toEqual([
      ['app', 1],
      ['arbol', 2],
    ]);
    await expectAnnounced('2 nodes moved');
  });

  it('refuses a disabled node and a target inside the moved one', async () => {
    const { tree, moves } = await createMoveTree();
    expect(await tree.beginMove('off')).toBe(false);
    expect(await tree.beginMove('src')).toBe(true);
    expect(await tree.completeMove('app', 'after')).toBe(false);
    expect(moves).toEqual([]);
  });

  it('honours canDrop and a cancelled war-node-move', async () => {
    const { tree } = await createMoveTree({ canDrop: () => false });
    await tree.beginMove('app');
    expect(await tree.completeMove('docs', 'inside')).toBe(false);
    await expectAnnounced('not allowed');
    tree.canDrop = undefined;
    tree.addEventListener('war-node-move', (event) => event.preventDefault());
    expect(await tree.completeMove('docs', 'inside')).toBe(false);
  });

  it('can leave the buttons to the application', async () => {
    const tree = await createTree({ moveTargetPicker: 'none' });
    expect(await tree.beginMove('web')).toBe(true);
    expect(tree.shadowRoot!.querySelector('[part="move-bar"]')).toBeNull();
    expect(await tree.completeMove('docs', 'before')).toBe(true);
    expect(getKeys(tree)).toEqual(['src', 'web', 'docs', 'off']);
  });
});
