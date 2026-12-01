import type { TreeModel, TreeRow } from '@warlockcode/warui-core';

export interface FolderItem {
  id: string;
  name: string;
  depth: number;
}

export interface TreeViewOptions<T> {
  label: string;
  /** Where the loading indicator shows. Default `'expander'`. */
  indicator?: 'expander' | 'placeholder-row' | 'both';
  /** Extra text after the label of each node. */
  badge?: (item: T) => string;
}

/** A visible, ordered request log. */
export function createLog(doc: Document, label: string) {
  const element = doc.createElement('ol');
  element.setAttribute('aria-label', label);
  return {
    element,
    add(line: string) {
      const entry = doc.createElement('li');
      entry.textContent = line;
      element.append(entry);
    },
    clear() {
      element.replaceChildren();
    },
  };
}

/** A polite live region whose text is also visible. */
export function createStatus(doc: Document, label: string) {
  const element = doc.createElement('output');
  element.setAttribute('aria-label', label);
  element.setAttribute('aria-live', 'polite');
  return {
    element,
    set(text: string) {
      element.textContent = text;
    },
  };
}

/** A mock server: resolves `count` folders after `latency` ms and honors the abort signal. */
export function folderLoader(
  settings: { latency: number; count: number },
  log: (line: string) => void,
) {
  return (item: FolderItem, signal: AbortSignal): Promise<FolderItem[]> => {
    const started = Date.now();
    log(`loadChildren(${item.id}) started`);
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        log(`loadChildren(${item.id}) resolved after ${Date.now() - started} ms`);
        resolve(
          Array.from({ length: settings.count }, (_, i) => ({
            id: `${item.id}.${i + 1}`,
            name: `Folder ${item.id}.${i + 1}`,
            depth: item.depth + 1,
          })),
        );
      }, settings.latency);
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      });
    });
  };
}

/**
 * Renders a TreeModel as an ARIA tree with roving focus. Leaves have no `aria-expanded`;
 * loading nodes have `aria-busy`. The indicator is static text, so it needs no reduced-motion
 * handling.
 */
export function mountTree<T>(
  doc: Document,
  model: TreeModel<T>,
  options: TreeViewOptions<T>,
): { element: HTMLElement; refresh(): void } {
  const tree = doc.createElement('div');
  tree.setAttribute('role', 'tree');
  tree.setAttribute('aria-label', options.label);
  const position = options.indicator ?? 'expander';
  let activeId: string | undefined;

  const draw = (): void => {
    const rows = model.rows();
    const hadFocus = tree.contains(doc.activeElement);
    if (!rows.some((r) => r.node.id === activeId)) activeId = rows[0]?.node.id;
    const parts: HTMLElement[] = [];
    for (const row of rows) {
      const item = doc.createElement('div');
      item.setAttribute('role', 'treeitem');
      item.setAttribute('aria-level', String(row.depth + 1));
      item.dataset.id = row.node.id;
      item.tabIndex = row.node.id === activeId ? 0 : -1;
      item.style.paddingInlineStart = `${row.depth * 1.25}rem`;
      if (row.hasChildren)
        item.setAttribute('aria-expanded', String(row.expanded));
      if (row.loading) item.setAttribute('aria-busy', 'true');
      const spinner =
        row.indicatorVisible && (position === 'expander' || position === 'both');
      const mark = row.hasChildren
        ? spinner
          ? '[…]'
          : row.expanded
            ? '[-]'
            : '[+]'
        : '[ ]';
      let text = `${mark} ${row.node.label}`;
      if (options.badge) text += ` ${options.badge(row.node.item)}`;
      if (row.loadState === 'error')
        text += ` (failed: ${row.error instanceof Error ? row.error.message : String(row.error)})`;
      item.textContent = text;
      parts.push(item);
      if (
        row.indicatorVisible &&
        row.expanded &&
        (position === 'placeholder-row' || position === 'both')
      ) {
        const placeholder = doc.createElement('div');
        placeholder.setAttribute('aria-hidden', 'true');
        placeholder.style.paddingInlineStart = `${(row.depth + 1) * 1.25}rem`;
        placeholder.textContent = 'Loading…';
        parts.push(placeholder);
      }
    }
    tree.replaceChildren(...parts);
    if (hadFocus) {
      for (const el of tree.querySelectorAll<HTMLElement>('[role="treeitem"]'))
        if (el.dataset.id === activeId) el.focus();
    }
  };

  const itemId = (event: Event): string | undefined =>
    (event.target as HTMLElement)
      .closest<HTMLElement>('[role="treeitem"]')?.dataset.id;

  tree.addEventListener('click', (event) => {
    const id = itemId(event);
    if (!id) return;
    activeId = id;
    const row = model.rows().find((r) => r.node.id === id);
    if (row?.hasChildren) model.toggle(id);
    else draw();
  });

  tree.addEventListener('keydown', (event) => {
    const id = itemId(event);
    if (!id) return;
    const rows = model.rows();
    const index = rows.findIndex((r) => r.node.id === id);
    const row = rows[index];
    if (!row) return;
    const go = (target: TreeRow<T> | undefined): void => {
      if (!target) return;
      activeId = target.node.id;
      draw();
    };
    switch (event.key) {
      case 'ArrowDown':
        go(rows[index + 1]);
        break;
      case 'ArrowUp':
        go(rows[index - 1]);
        break;
      case 'ArrowRight': {
        if (!row.hasChildren) return;
        if (!row.expanded) model.expand(id);
        else {
          const next = rows[index + 1];
          if (next && next.depth > row.depth) go(next);
        }
        break;
      }
      case 'ArrowLeft':
        if (row.expanded) model.collapse(id);
        else go(rows.find((r) => r.node === row.node.parent));
        break;
      case 'Enter':
        if (row.hasChildren && !row.expanded) model.expand(id);
        break;
      default:
        return;
    }
    event.preventDefault();
  });

  model.onChange(draw);
  return { element: tree, refresh: draw };
}