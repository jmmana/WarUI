import { afterEach } from 'vitest';
import './full.js';
import type { WarTreeItem, WarTreeView } from './war-tree-view.js';

/** The sample tree of the tests. */
export const getData = (): WarTreeItem[] => [
  {
    id: 'src',
    label: 'src',
    children: [
      { id: 'app', label: 'App.ts' },
      { id: 'arbol', label: 'Árbol.ts' },
    ],
  },
  { id: 'docs', label: 'docs', children: [{ id: 'guide', label: 'Guide' }] },
  { id: 'off', label: 'Locked', disabled: true },
  { id: 'web', label: 'Website', href: '#web' },
];

afterEach(() => {
  document.body.innerHTML = '';
});

/** Mounts a tree with the sample data and waits for it. */
export async function createTree(props: Partial<WarTreeView> = {}) {
  const tree = document.createElement('war-tree-view');
  Object.assign(tree, { items: getData(), ...props });
  document.body.append(tree);
  await tree.updateComplete;
  return tree;
}

/** The rows on screen. */
export const getRows = (tree: WarTreeView) => [
  ...tree.shadowRoot!.querySelectorAll<HTMLElement>('[role=treeitem]'),
];
/** The keys of the rows on screen. */
export const getKeys = (tree: WarTreeView) =>
  getRows(tree).map((row) => row.dataset.key);
/** The row with this key. */
export const getRow = (tree: WarTreeView, key: string) =>
  getRows(tree).find((entry) => entry.dataset.key === key)!;
/** The key of the focused row. */
export const getFocused = (tree: WarTreeView) =>
  (tree.shadowRoot!.activeElement as HTMLElement | null)?.dataset.key;
/** A part inside one row. */
export const getPart = (tree: WarTreeView, key: string, name: string) =>
  getRow(tree, key).querySelector<HTMLElement>(`[part~="${name}"]`)!;

/** Presses a key on the focused row. */
export async function emitKey(
  tree: WarTreeView,
  key: string,
  init: KeyboardEventInit = {},
) {
  const target = tree.shadowRoot!.activeElement ?? getRows(tree)[0]!;
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );
  await tree.updateComplete;
}

/** Focuses the row with this key. */
export async function focus(tree: WarTreeView, key: string) {
  tree.focusKey(key);
  await tree.updateComplete;
}

/** Clicks an element of the tree. */
export async function emitClick(
  tree: WarTreeView,
  element: HTMLElement,
  init: MouseEventInit = {},
) {
  element.dispatchEvent(
    new MouseEvent('click', {
      bubbles: true,
      composed: true,
      cancelable: true,
      detail: 1,
      ...init,
    }),
  );
  await tree.updateComplete;
}
