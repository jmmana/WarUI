import {
  buildTreeData,
  treeNodeDomId,
  type TreeData,
  type TreeDataNode,
  type TreeDataOptions,
} from '@warlockcode/warui-core';

export interface FolderItem {
  id: string;
  label: string;
  children?: FolderItem[];
}

const ROOT_NAMES = ['Documents', 'Media', 'Projects'] as const;

/**
 * Three root folders, each level holding 2-4 children. `depth` counts levels (1 = roots
 * only, clamped to 1-5). Some deepest nodes carry an empty `children` array and others
 * omit it, so both leaf shapes are exercised.
 */
export function sampleTree(depth: number): FolderItem[] {
  const levels = Math.min(Math.max(Math.trunc(depth) || 1, 1), 5);
  const make = (
    id: string,
    label: string,
    level: number,
    seed: number,
  ): FolderItem => {
    const item: FolderItem = { id, label };
    if (level < levels) {
      const count = 2 + ((seed + level) % 3);
      item.children = Array.from({ length: count }, (_, i) => {
        const suffix = `${id.split('.').slice(1).concat(String(i + 1)).join('.')}`;
        return make(
          `${id}.${i + 1}`,
          `${level + 1 < levels ? 'Folder' : 'File'} ${suffix}`,
          level + 1,
          seed + i + 1,
        );
      });
    } else if (seed % 2 === 0) {
      item.children = [];
    }
    return item;
  };
  return ROOT_NAMES.map((name, i) =>
    make(name.toLowerCase(), name, 1, i),
  );
}

export function button(
  doc: Document,
  label: string,
  onClick: () => void,
): HTMLButtonElement {
  const el = doc.createElement('button');
  el.type = 'button';
  el.textContent = label;
  el.addEventListener('click', onClick);
  return el;
}

export function labelled(
  doc: Document,
  text: string,
  control: HTMLElement,
): HTMLLabelElement {
  const el = doc.createElement('label');
  el.append(`${text} `, control);
  return el;
}

export function selectOf(
  doc: Document,
  values: readonly string[],
  initial: string,
  onChange: (value: string) => void,
): HTMLSelectElement {
  const el = doc.createElement('select');
  for (const value of values) el.add(new Option(value, value));
  el.value = initial;
  el.addEventListener('change', () => onChange(el.value));
  return el;
}

export function checkboxOf(
  doc: Document,
  checked: boolean,
  onChange: (checked: boolean) => void,
): HTMLInputElement {
  const el = doc.createElement('input');
  el.type = 'checkbox';
  el.checked = checked;
  el.addEventListener('change', () => onChange(el.checked));
  return el;
}

export function textOf(
  doc: Document,
  value: string,
  onInput: (value: string) => void,
): HTMLInputElement {
  const el = doc.createElement('input');
  el.type = 'text';
  el.value = value;
  el.addEventListener('input', () => onInput(el.value));
  return el;
}

export function createLog(doc: Document) {
  const element = doc.createElement('pre');
  element.setAttribute('role', 'log');
  element.setAttribute('aria-label', 'Event log');
  return {
    element,
    write(line: string): void {
      element.append(`${line}\n`);
    },
  };
}

/** Writes the view's `war-ready` and `war-data-error` events to the log. */
export function wireLog<T>(
  view: TreeDemoView<T>,
  log: ReturnType<typeof createLog>,
): void {
  view.element.addEventListener('war-ready', (event) =>
    log.write(`ready ${JSON.stringify((event as CustomEvent).detail)}`),
  );
  view.element.addEventListener('war-data-error', (event) =>
    log.write(`dataError ${JSON.stringify((event as CustomEvent).detail)}`),
  );
}

export interface TreeDemoOptions<T> {
  /** Extra text drawn after the label. Hidden from assistive technology. */
  badge?: (node: TreeDataNode<T>) => string;
}

/**
 * Minimal DOM renderer for the docs examples. It draws the nested tree ARIA pattern from
 * core tree data and keeps expansion, selection and the active item keyed by node key, so
 * they survive rebinding. It is a demo helper, not the WarTreeView component.
 */
export class TreeDemoView<T> {
  readonly element: HTMLElement;
  private readonly expanded = new Set<string>();
  private tree: TreeData<T> = buildTreeData<T>(null);
  private active: string | undefined;
  private selected: string | undefined;
  private ready = false;
  private typed = '';
  private typedAt = 0;

  constructor(
    private readonly doc: Document,
    private readonly options: TreeDemoOptions<T> = {},
  ) {
    this.element = doc.createElement('div');
    this.element.addEventListener('click', (event) => this.onClick(event));
    this.element.addEventListener('keydown', (event) => this.onKey(event));
  }

  /** Binds data, re-renders and dispatches `war-data-error` and, once, `war-ready`. */
  bind(
    data: readonly T[] | null | undefined,
    options: TreeDataOptions<T> = {},
  ): TreeData<T> {
    this.tree = buildTreeData(data, options);
    if (this.selected !== undefined && !this.tree.getNode(this.selected)) {
      this.selected = undefined;
    }
    this.render();
    for (const detail of this.tree.errors) {
      this.element.dispatchEvent(new CustomEvent('war-data-error', { detail }));
    }
    if (!this.ready) {
      this.ready = true;
      this.element.dispatchEvent(
        new CustomEvent('war-ready', {
          detail: { count: this.tree.roots.length },
        }),
      );
    }
    return this.tree;
  }

  expandAll(): void {
    const walk = (nodes: readonly TreeDataNode<T>[]): void => {
      for (const node of nodes) {
        if (node.children.length > 0) this.expanded.add(node.key);
        walk(node.children);
      }
    };
    walk(this.tree.roots);
    this.render();
  }

  collapseAll(): void {
    this.expanded.clear();
    this.render();
  }

  private visible(): TreeDataNode<T>[] {
    const out: TreeDataNode<T>[] = [];
    const walk = (nodes: readonly TreeDataNode<T>[]): void => {
      for (const node of nodes) {
        out.push(node);
        if (this.expanded.has(node.key)) walk(node.children);
      }
    };
    walk(this.tree.roots);
    return out;
  }

  private render(): void {
    const hadFocus = this.element.contains(this.doc.activeElement);
    const visible = this.visible();
    if (!visible.some((n) => n.key === this.active)) {
      this.active = visible[0]?.key;
    }
    this.element.replaceChildren();
    if (visible.length === 0) {
      const empty = this.doc.createElement('p');
      empty.setAttribute('role', 'status');
      empty.textContent = 'No data';
      this.element.append(empty);
      return;
    }
    const root = this.doc.createElement('ul');
    root.setAttribute('role', 'tree');
    root.style.paddingInlineStart = '0';
    root.append(...this.tree.roots.map((node) => this.item(node)));
    this.element.append(root);
    if (hadFocus && this.active !== undefined) {
      this.element
        .querySelector<HTMLElement>(`#${treeNodeDomId(this.active)}`)
        ?.focus();
    }
  }

  private item(node: TreeDataNode<T>): HTMLLIElement {
    const li = this.doc.createElement('li');
    li.setAttribute('role', 'treeitem');
    li.id = treeNodeDomId(node.key);
    li.dataset.key = node.key;
    li.style.listStyle = 'none';
    li.setAttribute('aria-level', String(node.depth + 1));
    li.setAttribute('aria-setsize', String(node.setSize));
    li.setAttribute('aria-posinset', String(node.posInSet));
    li.setAttribute('aria-label', node.ariaLabel);
    li.setAttribute('aria-selected', String(this.selected === node.key));
    li.tabIndex = node.key === this.active ? 0 : -1;

    const open = node.children.length > 0 && this.expanded.has(node.key);
    if (node.children.length > 0) li.setAttribute('aria-expanded', String(open));

    const row = this.doc.createElement('span');
    const marker = this.doc.createElement('span');
    marker.setAttribute('aria-hidden', 'true');
    marker.textContent = node.children.length > 0 ? (open ? '▾ ' : '▸ ') : '  ';
    const text = this.doc.createElement('span');
    text.textContent = node.label;
    row.append(marker, text);
    if (this.options.badge) {
      const badge = this.doc.createElement('code');
      badge.setAttribute('aria-hidden', 'true');
      badge.textContent = ` [${this.options.badge(node)}]`;
      row.append(badge);
    }
    li.append(row);

    if (open) {
      const group = this.doc.createElement('ul');
      group.setAttribute('role', 'group');
      group.style.paddingInlineStart = '1.25rem';
      group.append(...node.children.map((child) => this.item(child)));
      li.append(group);
    }
    return li;
  }

  private nodeOf(target: EventTarget | null): TreeDataNode<T> | undefined {
    const li = (target as Element | null)?.closest?.('[role="treeitem"]');
    const key = li instanceof HTMLElement ? li.dataset.key : undefined;
    return key === undefined ? undefined : this.tree.getNode(key);
  }

  private toggle(key: string): void {
    if (!this.expanded.delete(key)) this.expanded.add(key);
  }

  private onClick(event: MouseEvent): void {
    const node = this.nodeOf(event.target);
    if (!node) return;
    this.active = node.key;
    this.selected = node.key;
    if (node.children.length > 0) this.toggle(node.key);
    this.render();
  }

  private onKey(event: KeyboardEvent): void {
    const node = this.nodeOf(event.target);
    if (!node) return;
    const visible = this.visible();
    const i = visible.findIndex((n) => n.key === node.key);
    const hasKids = node.children.length > 0;
    const open = this.expanded.has(node.key);
    let next: TreeDataNode<T> | undefined;
    switch (event.key) {
      case 'ArrowDown':
        next = visible[i + 1] ?? node;
        break;
      case 'ArrowUp':
        next = visible[i - 1] ?? node;
        break;
      case 'Home':
        next = visible[0];
        break;
      case 'End':
        next = visible[visible.length - 1];
        break;
      case 'ArrowRight':
        if (hasKids && !open) this.expanded.add(node.key);
        else next = node.children[0];
        break;
      case 'ArrowLeft':
        if (hasKids && open) this.expanded.delete(node.key);
        else next = node.parent;
        break;
      case 'Enter':
      case ' ':
        this.selected = node.key;
        if (hasKids) this.toggle(node.key);
        break;
      default: {
        if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) {
          return;
        }
        // Type-ahead matches the visible label.
        const now = Date.now();
        this.typed = now - this.typedAt > 500 ? event.key : this.typed + event.key;
        this.typedAt = now;
        const needle = this.typed.toLowerCase();
        const start = this.typed.length === 1 ? i + 1 : i;
        next = [...visible.slice(start), ...visible.slice(0, start)].find((n) =>
          n.label.toLowerCase().startsWith(needle),
        );
      }
    }
    event.preventDefault();
    this.active = (next ?? node).key;
    this.render();
  }
}