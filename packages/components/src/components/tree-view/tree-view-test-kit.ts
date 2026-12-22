import { afterEach } from 'vitest';
import './full.js';
import type { WarTreeItem, WarTreeView } from './war-tree-view.js';

export const data = (): WarTreeItem[] => [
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

export async function mount(props: Partial<WarTreeView> = {}) {
  const tree = document.createElement('war-tree-view');
  Object.assign(tree, { items: data(), ...props });
  document.body.append(tree);
  await tree.updateComplete;
  return tree;
}

export const rows = (tree: WarTreeView) => [
  ...tree.shadowRoot!.querySelectorAll<HTMLElement>('[role=treeitem]'),
];
export const keys = (tree: WarTreeView) =>
  rows(tree).map((row) => row.dataset.key);
export const row = (tree: WarTreeView, key: string) =>
  rows(tree).find((entry) => entry.dataset.key === key)!;
export const focused = (tree: WarTreeView) =>
  (tree.shadowRoot!.activeElement as HTMLElement | null)?.dataset.key;
export const part = (tree: WarTreeView, key: string, name: string) =>
  row(tree, key).querySelector<HTMLElement>(`[part~="${name}"]`)!;

export async function press(
  tree: WarTreeView,
  key: string,
  init: KeyboardEventInit = {},
) {
  const target = tree.shadowRoot!.activeElement ?? rows(tree)[0]!;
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

export async function focus(tree: WarTreeView, key: string) {
  tree.focusKey(key);
  await tree.updateComplete;
}

export async function click(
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
