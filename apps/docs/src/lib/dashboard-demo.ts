import type { DashboardLayoutItem } from '@warlockcode/warui-core';

export const dashboardColumns = 12;
export const dashboardRowHeight = 36;

export interface BoardOptions {
  label: string;
  minRows: number;
  onRemove?: (id: string) => void;
}

/**
 * Renders a layout as an ordered list of persistent items. DOM order is the
 * (y, x, id) reading order, and focus stays on the same item after a re-render.
 */
export function createBoard(doc: Document, options: BoardOptions) {
  const list = doc.createElement('ul');
  list.setAttribute('role', 'list');
  list.setAttribute('aria-label', options.label);
  for (const [name, value] of [
    ['position', 'relative'],
    ['list-style', 'none'],
    ['margin', '0'],
    ['padding', '0'],
    ['border', 'var(--war-border-width) dashed var(--war-color-border)'],
  ] as const)
    list.style.setProperty(name, value);
  const nodes = new Map<string, HTMLLIElement>();

  const nodeFor = (id: string): HTMLLIElement => {
    const existing = nodes.get(id);
    if (existing) return existing;
    const node = doc.createElement('li');
    node.tabIndex = 0;
    node.dataset['id'] = id;
    const text = doc.createElement('span');
    node.append(text);
    if (options.onRemove) {
      const remove = doc.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute('aria-label', `Remove ${id}`);
      remove.addEventListener('click', () => options.onRemove?.(id));
      node.append(remove);
    }
    for (const [name, value] of [
      ['position', 'absolute'],
      ['box-sizing', 'border-box'],
      ['overflow', 'hidden'],
      ['border', 'var(--war-border-width) solid var(--war-color-border)'],
      ['border-radius', 'var(--war-radius-sm)'],
      ['background', 'Canvas'],
    ] as const)
      node.style.setProperty(name, value);
    nodes.set(id, node);
    return node;
  };

  const render = (layout: readonly DashboardLayoutItem[], animate: boolean) => {
    const reduced =
      doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)')
        .matches ?? false;
    const active = doc.activeElement as HTMLElement | null;
    const live = new Set(layout.map((entry) => entry.id));
    for (const [id, node] of nodes)
      if (!live.has(id)) {
        node.remove();
        nodes.delete(id);
      }
    const ordered = [...layout].sort(
      (a, b) =>
        a.y - b.y || a.x - b.x || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
    );
    let rows = 0;
    for (const entry of ordered) {
      const node = nodeFor(entry.id);
      node.dataset['x'] = String(entry.x);
      node.dataset['y'] = String(entry.y);
      node.dataset['w'] = String(entry.w);
      node.dataset['h'] = String(entry.h);
      const text = node.firstElementChild;
      if (text) text.textContent = `${entry.id} (x ${entry.x}, y ${entry.y})`;
      const style = node.style;
      style.setProperty(
        'inset-inline-start',
        `${(entry.x * 100) / dashboardColumns}%`,
      );
      style.setProperty('inset-block-start', `${entry.y * dashboardRowHeight}px`);
      style.setProperty(
        'inline-size',
        `${(entry.w * 100) / dashboardColumns}%`,
      );
      style.setProperty('block-size', `${entry.h * dashboardRowHeight}px`);
      style.setProperty(
        'transition',
        animate && !reduced
          ? 'inset-block-start 200ms ease, inset-inline-start 200ms ease'
          : 'none',
      );
      rows = Math.max(rows, entry.y + entry.h);
    }
    list.append(...ordered.map((entry) => nodeFor(entry.id)));
    list.style.setProperty(
      'block-size',
      `${Math.max(rows, options.minRows) * dashboardRowHeight}px`,
    );
    if (active && active !== doc.body && active !== doc.activeElement)
      if (active.isConnected) active.focus();
  };

  return { element: list, render };
}

/** Logical grid cell under a pointer event; mirrors the x axis in right-to-left. */
export function cellAt(list: HTMLElement, event: MouseEvent) {
  const rect = list.getBoundingClientRect();
  const rtl = list.ownerDocument.defaultView?.getComputedStyle(list).direction === 'rtl';
  const offset = rtl
    ? rect.right - list.clientLeft - event.clientX
    : event.clientX - rect.left - list.clientLeft;
  const x = Math.floor(offset / (list.clientWidth / dashboardColumns));
  const y = Math.floor(
    (event.clientY - rect.top - list.clientTop) / dashboardRowHeight,
  );
  return {
    x: Math.min(Math.max(0, x), dashboardColumns - 1),
    y: Math.max(0, y),
  };
}