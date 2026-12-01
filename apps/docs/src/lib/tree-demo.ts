import {
  TreeData,
  type TreeKey,
} from '../../../../packages/core/src/treeview/index.js';

export * from '../../../../packages/core/src/treeview/index.js';

export function button(
  doc: Document,
  label: string,
  onClick: () => void | Promise<void>,
): HTMLButtonElement {
  const element = doc.createElement('button');
  element.type = 'button';
  element.textContent = label;
  element.addEventListener('click', () => {
    void onClick();
  });
  return element;
}

export function createTreeList(doc: Document, label: string): HTMLUListElement {
  const list = doc.createElement('ul');
  list.setAttribute('role', 'tree');
  list.setAttribute('aria-label', label);
  list.style.listStyle = 'none';
  list.style.paddingLeft = '0';
  return list;
}

/** Draws the loaded nodes as a flat list of tree items. Without `all`, only expanded branches. */
export function drawTree<T extends object>(
  doc: Document,
  tree: TreeData<T>,
  list: HTMLElement,
  options: { all?: boolean; current?: TreeKey | null } = {},
): void {
  list.replaceChildren();
  const visit = (node: ReturnType<TreeData<T>['getRoots']>[number]): void => {
    const open = options.all === true || tree.isExpanded(node.key);
    const item = doc.createElement('li');
    item.setAttribute('role', 'treeitem');
    item.setAttribute('aria-level', String(node.depth + 1));
    if (node.hasChildren) item.setAttribute('aria-expanded', String(open));
    item.tabIndex = -1;
    item.dataset.key = String(node.key);
    item.textContent = node.label;
    item.style.paddingLeft = `${node.depth * 1.25}rem`;
    if (node.key === options.current) {
      item.setAttribute('aria-current', 'true');
      item.style.fontWeight = '600';
    }
    list.append(item);
    if (open) for (const child of tree.getChildren(node.key) ?? []) visit(child);
  };
  for (const root of tree.getRoots()) visit(root);
}

export async function loadAll<T extends object>(
  tree: TreeData<T>,
): Promise<void> {
  for (const root of tree.getRoots()) {
    await tree.getDescendants(root.key, { includeUnloaded: true });
  }
}

export function focusNode(list: HTMLElement, key: TreeKey): void {
  for (const item of Array.from(list.children)) {
    if (item instanceof HTMLElement && item.dataset.key === String(key)) {
      item.focus();
      return;
    }
  }
}