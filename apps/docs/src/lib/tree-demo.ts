// The docs site imports the core source directly until the tree module is exported from the
// package entry point of `@warlockcode/warui-core`.
import {
  TreeDataModel,
  keyToDomId,
  type TreeDataNode,
} from '../../../../packages/core/src/tree/index.js';

export { TreeDataModel };
export type {
  TreeDataError,
  TreeDataNode,
} from '../../../../packages/core/src/tree/index.js';

export interface CategoryNode {
  id: string;
  label: string;
  children?: CategoryNode[];
}

export interface TreeReadyDetail {
  rootCount: number;
}

export interface TreeSelectDetail {
  key: string;
}

const ROOTS = ['Documents', 'Media', 'Projects'];

/**
 * Three root folders with 2-4 children per parent. `depth` is the number of levels (1-5),
 * roots included. Bottom-level leaves alternate between an empty and a missing children array.
 */
export function sampleTree(depth: number): CategoryNode[] {
  const levels = Math.max(1, Math.trunc(depth));
  const build = (
    id: string,
    label: string,
    suffix: string,
    level: number,
    seed: number,
  ): CategoryNode => {
    const node: CategoryNode = { id, label };
    if (level < levels) {
      const count = 2 + ((seed + level) % 3);
      node.children = Array.from({ length: count }, (_, i) => {
        const next = suffix === '' ? `${i + 1}` : `${suffix}.${i + 1}`;
        return build(
          `${id}.${i + 1}`,
          `${ROOTS[seed] ?? 'Item'} ${next}`,
          next,
          level + 1,
          seed + i,
        );
      });
    } else if (level > 1 && seed % 2 === 0) {
      node.children = [];
    }
    return node;
  };
  return ROOTS.map((name, i) => build(`root-${i + 1}`, name, '', 1, i));
}

/** A label wrapping a form control. */
export function labelled(
  doc: Document,
  text: string,
  control: HTMLElement,
): HTMLLabelElement {
  const label = doc.createElement('label');
  label.append(`${text} `, control);
  return label;
}

export interface TreeViewHandle {
  readonly element: HTMLElement;
  /** Re-renders from the model. Fires `ready` the first time. */
  refresh(focusKey?: string): void;
}

export interface MountOptions<T> {
  /** Accessible name of the tree. */
  name: string;
  /** Extra content appended to each row. */
  decorate?: (node: TreeDataNode<T>) => Node | undefined;
}

let instances = 0;

/**
 * Minimal DOM renderer for the docs demos. Labels are always set with `textContent`. Dispatches
 * `ready` ({rootCount}) once after the first render and `select` ({key}) on selection.
 */
export function mountTree<T>(
  doc: Document,
  model: TreeDataModel<T>,
  options: MountOptions<T>,
): TreeViewHandle {
  const prefix = `war-tree-${++instances}`;
  const element = doc.createElement('div');
  const items = new Map<string, HTMLElement>();
  let focusKey: string | undefined;
  let ready = false;
  let typed = '';
  let typedTimer: ReturnType<typeof setTimeout> | undefined;

  function renderList(
    nodes: readonly TreeDataNode<T>[],
    level: number,
  ): HTMLElement {
    const list = doc.createElement('ul');
    list.setAttribute('role', level === 0 ? 'tree' : 'group');
    if (level === 0) list.setAttribute('aria-label', options.name);
    list.style.listStyle = 'none';
    list.style.margin = '0';
    list.style.paddingInlineStart = level === 0 ? '0' : '1.25rem';
    for (const node of nodes) list.append(renderNode(node));
    return list;
  }

  function renderNode(node: TreeDataNode<T>): HTMLElement {
    const siblings = node.parent ? node.parent.children : model.roots;
    const parent = node.children.length > 0;
    const open = parent && model.isExpanded(node.key);
    const li = doc.createElement('li');
    li.id = keyToDomId(node.key, prefix);
    li.dataset['key'] = node.key;
    li.setAttribute('role', 'treeitem');
    li.setAttribute('aria-level', String(node.depth + 1));
    li.setAttribute('aria-setsize', String(siblings.length));
    li.setAttribute('aria-posinset', String(node.index + 1));
    li.setAttribute('aria-label', node.ariaLabel);
    if (parent) li.setAttribute('aria-expanded', String(open));
    if (model.selectedKey === node.key) li.setAttribute('aria-selected', 'true');
    li.tabIndex = node.key === focusKey ? 0 : -1;
    items.set(node.key, li);

    const row = doc.createElement('div');
    const toggle = doc.createElement('span');
    toggle.setAttribute('aria-hidden', 'true');
    toggle.dataset['toggle'] = 'true';
    toggle.style.display = 'inline-block';
    toggle.style.width = '1rem';
    toggle.textContent = parent ? (open ? '▾' : '▸') : '';
    const text = doc.createElement('span');
    text.textContent = node.label;
    row.append(toggle, text);
    const extra = options.decorate?.(node);
    if (extra) row.append(extra);
    li.append(row);
    if (open) li.append(renderList(node.children, 1));
    return li;
  }

  function refresh(key?: string): void {
    const hadFocus = element.contains(doc.activeElement);
    if (key !== undefined) focusKey = key;
    const visible = model.visible();
    if (!visible.some((n) => n.key === focusKey)) focusKey = visible[0]?.key;
    items.clear();
    element.replaceChildren();
    if (model.roots.length === 0) {
      const empty = doc.createElement('p');
      empty.setAttribute('role', 'status');
      empty.textContent = 'No items to display';
      element.append(empty);
    } else {
      element.append(renderList(model.roots, 0));
    }
    if (hadFocus && focusKey !== undefined) items.get(focusKey)?.focus();
    if (!ready) {
      ready = true;
      element.dispatchEvent(
        new CustomEvent<TreeReadyDetail>('ready', {
          detail: { rootCount: model.roots.length },
        }),
      );
    }
  }

  element.addEventListener('click', (event) => {
    const target = event.target as Element;
    const key = target.closest<HTMLElement>('[role="treeitem"]')?.dataset['key'];
    if (key === undefined) return;
    const toggled = target.closest('[data-toggle]') !== null;
    if (toggled) model.toggle(key);
    else model.select(key);
    refresh(key);
    if (!toggled) {
      element.dispatchEvent(
        new CustomEvent<TreeSelectDetail>('select', { detail: { key } }),
      );
    }
  });

  element.addEventListener('keydown', (event) => {
    const key = (event.target as Element).closest<HTMLElement>(
      '[role="treeitem"]',
    )?.dataset['key'];
    if (key === undefined) return;
    const node = model.getNode(key);
    if (!node) return;
    const visible = model.visible();
    const at = visible.indexOf(node);
    const parent = node.children.length > 0;
    let next: TreeDataNode<T> | undefined;
    let handled = true;
    switch (event.key) {
      case 'ArrowDown':
        next = visible[at + 1];
        break;
      case 'ArrowUp':
        next = visible[at - 1];
        break;
      case 'Home':
        next = visible[0];
        break;
      case 'End':
        next = visible[visible.length - 1];
        break;
      case 'ArrowRight':
        if (parent && !model.isExpanded(key)) {
          model.expand(key);
          refresh(key);
        } else next = node.children[0];
        break;
      case 'ArrowLeft':
        if (parent && model.isExpanded(key)) {
          model.collapse(key);
          refresh(key);
        } else next = node.parent;
        break;
      case 'Enter':
      case ' ':
        model.select(key);
        refresh(key);
        element.dispatchEvent(
          new CustomEvent<TreeSelectDetail>('select', { detail: { key } }),
        );
        break;
      default:
        handled = false;
        if (
          event.key.length === 1 &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey
        ) {
          typed += event.key.toLocaleLowerCase();
          clearTimeout(typedTimer);
          typedTimer = setTimeout(() => {
            typed = '';
          }, 500);
          const start = typed.length === 1 ? at + 1 : at;
          const order = [...visible.slice(start), ...visible.slice(0, start)];
          next = order.find((n) =>
            n.label.toLocaleLowerCase().startsWith(typed),
          );
        }
    }
    if (handled) event.preventDefault();
    if (next) refresh(next.key);
  });

  return { element, refresh };
}