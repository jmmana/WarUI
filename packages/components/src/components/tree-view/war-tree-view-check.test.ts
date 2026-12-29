import { describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createTree,
  emitClick,
  emitKey,
  focus,
  getPart,
  getRow,
} from './tree-view-test-kit.js';
import type {
  WarTreeCheckDetail,
  WarTreeItem,
  WarTreeView,
} from './war-tree-view.js';

const items = (): WarTreeItem[] => [
  {
    id: 'a',
    label: 'A',
    children: [
      { id: 'a1', label: 'A1' },
      { id: 'a2', label: 'A2' },
    ],
  },
  { id: 'b', label: 'B' },
];
const locked = (): WarTreeItem[] => [
  {
    id: 'plan',
    label: 'Plan',
    children: [
      { id: 'core', label: 'Core', checkDisabled: true },
      { id: 'legacy', label: 'Legacy', checkDisabled: true },
      { id: 'x', label: 'X' },
    ],
  },
];

async function setup(props: Partial<WarTreeView> = {}) {
  const tree = await createTree({
    items: items(),
    checkboxes: true,
    defaultExpandDepth: 3,
    ...props,
  });
  await tree.getCheckedKeys();
  await tree.updateComplete;
  const seen: WarTreeCheckDetail[] = [];
  tree.addEventListener('war-check-change', (event) =>
    seen.push((event as CustomEvent<WarTreeCheckDetail>).detail),
  );
  return { tree, seen };
}
const getState = (tree: WarTreeView, key: string) =>
  getRow(tree, key).getAttribute('aria-checked');
async function click(tree: WarTreeView, key: string, part = 'checkbox') {
  await emitClick(tree, getPart(tree, key, part));
}

describe('war-tree-view checks', () => {
  it('keeps checks and selection apart, one event per action', async () => {
    const { tree, seen } = await setup({ defaultCheckedKeys: ['a1', 'a1'] });
    const selected = vi.fn();
    tree.addEventListener('war-selection-change', selected);
    expect(getState(tree, 'a')).toBe('mixed');
    await click(tree, 'a');
    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatchObject({
      checkedKeys: ['a', 'a1', 'a2'],
      key: 'a',
      action: 'check',
      source: 'user',
    });
    expect(selected).not.toHaveBeenCalled();
    await click(tree, 'b', 'label');
    expect(seen).toHaveLength(1);
    expect(getRow(tree, 'b').getAttribute('aria-selected')).toBe('true');
    expect(getState(tree, 'b')).toBe('false');
    tree.checkboxes = false;
    await tree.updateComplete;
    expect(tree.shadowRoot!.querySelector('[part="checkbox"]')).toBeNull();
    tree.checkboxes = true;
    await tree.updateComplete;
    expect(getState(tree, 'a')).toBe('true');
  });

  it('asks and waits in a controlled tree', async () => {
    const { tree, seen } = await setup({ checkedKeys: ['a1', 'later'] });
    await click(tree, 'b');
    expect(seen[0]!.checkedKeys).toEqual(['a1', 'b']);
    expect(getState(tree, 'b')).toBe('false');
    expect(await tree.setAllChecked(true)).toEqual(['a1']);
    tree.checkedKeys = ['a'];
    await tree.updateComplete;
    expect(getState(tree, 'a2')).toBe('true');
  });

  it('checks with the chosen key, without repeats', async () => {
    const { tree, seen } = await setup();
    await focus(tree, 'b');
    await emitKey(tree, ' ');
    await emitKey(tree, ' ', { repeat: true });
    expect(seen).toHaveLength(1);
    tree.keyboardCheckKey = 'enter';
    await tree.updateComplete;
    await emitKey(tree, 'Enter');
    expect(getState(tree, 'b')).toBe('false');
    expect(await tree.getCheckedKeys()).toEqual([]);
  });

  it('goes only down in `down`, and nowhere in `independent`', async () => {
    const { tree } = await setup({ checkMode: 'down' });
    await click(tree, 'a1');
    await click(tree, 'a2');
    expect(getState(tree, 'a')).toBe('false');
    tree.showIndeterminate = true;
    await tree.updateComplete;
    expect(getState(tree, 'a')).toBe('mixed');
    await click(tree, 'a');
    await click(tree, 'a1');
    expect(await tree.getCheckedKeys()).toEqual(['a', 'a2']);
    tree.checkMode = 'independent';
    tree.checkedCount = true;
    await tree.updateComplete;
    expect(await tree.getCheckedKeys()).toEqual(['a', 'a2']);
    expect(getPart(tree, 'a', 'checked-count').textContent).toContain('1 sub');
  });

  it('leaves disabled and locked boxes as they are', async () => {
    const { tree } = await setup({
      items: locked(),
      defaultCheckedKeys: ['core'],
    });
    await click(tree, 'core');
    expect(getRow(tree, 'core').getAttribute('aria-readonly')).toBe('true');
    await tree.setAllChecked(true);
    expect(await tree.getCheckedKeys()).toEqual(['core', 'x']);
    await tree.updateComplete;
    expect(getState(tree, 'plan')).toBe('mixed');
    tree.lockedStateAffectsParent = 'ignore';
    await tree.updateComplete;
    expect(getState(tree, 'plan')).toBe('true');
    await tree.setAllChecked(false);
    expect(await tree.getCheckedKeys()).toEqual(['core']);
    tree.isNodeDisabled = (item) => item.id === 'plan';
    tree.focusableWhenDisabled = false;
    await tree.updateComplete;
    expect(getRow(tree, 'x').getAttribute('aria-disabled')).toBe('true');
    await click(tree, 'x');
    expect(await tree.getCheckedKeys()).toEqual(['core']);
    await tree.setChecked('x', true, { force: true });
    expect(await tree.getCheckedKeys('child')).toEqual(['core', 'x']);
  });

  it('looks through nodes with no box and reports by strategy', async () => {
    const { tree } = await setup({
      isNodeCheckable: (item) => item.id !== 'a',
      defaultCheckedKeys: ['a1'],
    });
    expect(getRow(tree, 'a').hasAttribute('aria-checked')).toBe(false);
    expect(await tree.getIndeterminateKeys()).toEqual([]);
    tree.isNodeCheckable = undefined;
    tree.checkStrategy = 'parent';
    await tree.updateComplete;
    await tree.toggleAllChecked();
    expect(await tree.getCheckedKeys()).toEqual(['a2', 'b']);
    await tree.toggleChecked('a1');
    expect(await tree.getCheckedKeys()).toEqual(['a', 'b']);
    expect(await tree.getCheckedKeys('all')).toEqual(['a', 'a1', 'a2', 'b']);
    expect(await tree.getCheckedKeys('child')).toEqual(['a1', 'a2', 'b']);
    expect((await tree.getCheckedNodes())[0]!.label).toBe('A');
  });

  it('keeps one radio per group', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    setDevMode(true);
    const { tree } = await setup({
      checkMode: 'radio',
      defaultCheckedKeys: ['a1', 'a2', 'none'],
    });
    setDevMode(false);
    expect(warn).toHaveBeenCalledTimes(2);
    expect(await tree.getCheckedKeys()).toEqual(['a2']);
    expect(getRow(tree, 'a').hasAttribute('aria-checked')).toBe(false);
    expect(
      getRow(tree, 'a1').closest('[role=group]')?.ariaLabel ??
        getRow(tree, 'a1').closest('[role=group]')!.getAttribute('aria-label'),
    ).toBe('A');
    await click(tree, 'a1');
    await click(tree, 'a1');
    expect(await tree.getCheckedKeys()).toEqual(['a1']);
    tree.radioDeselect = true;
    await click(tree, 'a1');
    expect(await tree.getCheckedKeys()).toEqual([]);
    warn.mockRestore();
  });

  it('gives loaded children the check of their parent', async () => {
    const { tree } = await setup({
      items: [{ id: 'r', label: 'R', hasChildren: true }],
      defaultExpandDepth: 0,
      loadChildren: () =>
        Promise.resolve([
          { id: 'k', label: 'K' },
          { id: 'z', label: 'Z', disabled: true },
        ]),
    });
    await click(tree, 'r');
    expect(tree.pendingKeys).toEqual(['r']);
    tree.expand('r');
    await vi.waitFor(() => expect(getState(tree, 'k')).toBe('true'));
    expect(getState(tree, 'z')).toBe('false');
    expect(await tree.getCheckedKeys()).toEqual(['r', 'k']);
  });
});
