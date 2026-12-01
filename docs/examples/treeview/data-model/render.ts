import type { TreeDataNode } from '@warlockcode/warui-core';

/**
 * Minimal DOM renderer shared by the data-model examples. Items are keyed by `data-key`, so a
 * reorder keeps the focused key and nothing else has to be restored.
 */
export function renderTree<T>(
  host: HTMLElement,
  roots: readonly TreeDataNode<T>[],
  label: (item: T) => string,
  selectedKey?: string,
): void {
  const active = host.contains(document.activeElement)
    ? (document.activeElement as HTMLElement).dataset['key']
    : undefined;
  const list = (
    nodes: readonly TreeDataNode<T>[],
    role: 'tree' | 'group',
  ): HTMLUListElement => {
    const ul = document.createElement('ul');
    ul.setAttribute('role', role);
    for (const node of nodes) {
      const li = document.createElement('li');
      li.setAttribute('role', 'treeitem');
      li.tabIndex = -1;
      li.dataset['key'] = String(node.key);
      li.setAttribute('aria-level', String(node.depth + 1));
      li.setAttribute('aria-posinset', String(node.posInSet));
      li.setAttribute('aria-setsize', String(node.setSize));
      li.setAttribute('aria-selected', String(String(node.key) === selectedKey));
      const text = document.createElement('span');
      text.textContent = label(node.item);
      li.append(text);
      if (node.children.length > 0) {
        li.setAttribute('aria-expanded', 'true');
        li.append(list(node.children, 'group'));
      }
      ul.append(li);
    }
    return ul;
  };
  host.replaceChildren(list(roots, 'tree'));
  if (active)
    host
      .querySelector<HTMLElement>(`[data-key="${CSS.escape(active)}"]`)
      ?.focus();
}

/** Returns the key of the tree item under a click or focus event. */
export function keyFromEvent(event: Event): string | undefined {
  const item = (event.target as HTMLElement).closest<HTMLElement>('li');
  item?.focus();
  return item?.dataset['key'];
}