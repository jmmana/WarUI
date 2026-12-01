import type { TreeDataNode } from '../../../../packages/core/src/treeview/data-model.js';

export {
  buildTree,
  TreeDataException,
} from '../../../../packages/core/src/treeview/data-model.js';
export type {
  TreeDataError,
  TreeDataNode,
} from '../../../../packages/core/src/treeview/data-model.js';

export function labelled(
  doc: Document,
  text: string,
  control: HTMLElement,
): HTMLLabelElement {
  const label = doc.createElement('label');
  label.append(`${text} `, control);
  return label;
}

export function checkbox(doc: Document, checked: boolean): HTMLInputElement {
  const input = doc.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  return input;
}

export function textInput(doc: Document, value: string): HTMLInputElement {
  const input = doc.createElement('input');
  input.type = 'text';
  input.value = value;
  return input;
}

export function select(
  doc: Document,
  options: readonly (readonly [string, string])[],
): HTMLSelectElement {
  const element = doc.createElement('select');
  for (const [value, label] of options) element.add(new Option(label, value));
  return element;
}

export function button(
  doc: Document,
  label: string,
  onClick: () => void,
): HTMLButtonElement {
  const element = doc.createElement('button');
  element.type = 'button';
  element.textContent = label;
  element.addEventListener('click', onClick);
  return element;
}

/** A polite log for dataError diagnostics. */
export function diagnostics(doc: Document): HTMLPreElement {
  const pre = doc.createElement('pre');
  pre.setAttribute('role', 'log');
  pre.setAttribute('aria-label', 'Diagnostics');
  pre.setAttribute('aria-live', 'polite');
  return pre;
}

export function showErrors(
  pre: HTMLElement,
  errors: readonly {
    code: string;
    key: string | number;
    parentKey?: unknown;
  }[],
): void {
  pre.textContent = errors.length
    ? errors
        .map(
          (e) =>
            `dataError ${e.code} key=${String(e.key)}` +
            (e.parentKey === undefined
              ? ''
              : ` parentKey=${String(e.parentKey)}`),
        )
        .join('\n')
    : 'No data errors';
}

export interface TreeView<T> {
  name: string;
  roots(): readonly TreeDataNode<T>[];
  label(node: TreeDataNode<T>): string;
  /** Expanded node keys. Kept by the caller so state survives a rebuild. */
  expanded: Set<string>;
  announce?: (message: string) => void;
  onFocus?: (key: string) => void;
}

/**
 * Renders a data-model tree with tree semantics (aria-level, aria-setsize, aria-posinset,
 * aria-expanded on parents) and keyboard support. Returns a function that redraws it; focus
 * stays on the same key when that node still exists.
 */
export function mountTree<T>(
  host: HTMLElement,
  view: TreeView<T>,
): () => void {
  const doc = host.ownerDocument;
  let focus: string | undefined;

  const draw = (): void => {
    const hadFocus = host.contains(doc.activeElement);
    const nodes = new Map<string, TreeDataNode<T>>();
    const tree = doc.createElement('ul');
    tree.setAttribute('role', 'tree');
    tree.setAttribute('aria-label', view.name);

    const group = (node: TreeDataNode<T>): HTMLUListElement => {
      const ul = doc.createElement('ul');
      ul.setAttribute('role', 'group');
      if (node.children.length === 0) {
        const empty = doc.createElement('li');
        empty.setAttribute('role', 'none');
        empty.textContent = 'No items';
        ul.append(empty);
      } else ul.append(...node.children.map(item));
      return ul;
    };

    const item = (node: TreeDataNode<T>): HTMLLIElement => {
      const id = String(node.key);
      nodes.set(id, node);
      const li = doc.createElement('li');
      li.setAttribute('role', 'treeitem');
      li.setAttribute('aria-level', String(node.depth + 1));
      li.setAttribute('aria-setsize', String(node.setSize));
      li.setAttribute('aria-posinset', String(node.posInSet));
      li.dataset['key'] = id;
      li.tabIndex = -1;
      const open = node.hasChildren && view.expanded.has(id);
      if (node.hasChildren) li.setAttribute('aria-expanded', String(open));
      const text = doc.createElement('span');
      text.textContent =
        (node.hasChildren ? (open ? '\u25BE ' : '\u25B8 ') : '') +
        view.label(node);
      li.append(text);
      if (open) li.append(group(node));
      return li;
    };

    tree.append(...view.roots().map(item));

    const keyOf = (event: Event): string | undefined =>
      (event.target as Element)
        .closest<HTMLElement>('[role="treeitem"]')
        ?.dataset['key'];
    const items = (): HTMLElement[] =>
      Array.from(tree.querySelectorAll<HTMLElement>('[role="treeitem"]'));

    const toggle = (id: string): void => {
      const node = nodes.get(id);
      if (!node?.hasChildren) return;
      if (view.expanded.has(id)) view.expanded.delete(id);
      else {
        view.expanded.add(id);
        if (node.children.length === 0) view.announce?.('No items');
      }
      focus = id;
      draw();
    };

    tree.addEventListener('click', (event) => {
      const id = keyOf(event);
      if (id !== undefined) toggle(id);
    });
    tree.addEventListener('focusin', (event) => {
      const id = keyOf(event);
      if (id === undefined) return;
      focus = id;
      for (const el of items()) el.tabIndex = el.dataset['key'] === id ? 0 : -1;
      view.onFocus?.(id);
    });
    tree.addEventListener('keydown', (event) => {
      const id = keyOf(event);
      const node = id === undefined ? undefined : nodes.get(id);
      if (id === undefined || !node) return;
      const open = node.hasChildren && view.expanded.has(id);
      switch (event.key) {
        case 'Enter':
        case ' ':
          event.preventDefault();
          toggle(id);
          break;
        case 'ArrowRight':
          if (node.hasChildren && !open) {
            event.preventDefault();
            toggle(id);
          }
          break;
        case 'ArrowLeft':
          if (open) {
            event.preventDefault();
            toggle(id);
          }
          break;
        case 'ArrowDown':
        case 'ArrowUp': {
          event.preventDefault();
          const list = items();
          const at = list.findIndex((el) => el.dataset['key'] === id);
          list[at + (event.key === 'ArrowDown' ? 1 : -1)]?.focus();
          break;
        }
      }
    });

    const all = items();
    const current = all.find((el) => el.dataset['key'] === focus) ?? all[0];
    if (current) current.tabIndex = 0;
    host.replaceChildren(tree);
    if (hadFocus) current?.focus();
  };

  draw();
  return draw;
}