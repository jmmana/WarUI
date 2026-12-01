export * from '../../../../packages/core/src/tree-data/index.js';
import type { TreeData } from '../../../../packages/core/src/tree-data/index.js';

/**
 * Renders the visible rows of a model as an ARIA tree into `host`. Returns a redraw function
 * to call after changing the model from outside; `onUpdate` runs after every draw.
 */
export function mountTree<T extends object>(
  host: HTMLElement,
  model: TreeData<T>,
  label: (item: T) => string,
  onUpdate: () => void = () => undefined,
): () => void {
  const doc = host.ownerDocument;
  const draw = (): void => {
    const hadFocus = host.contains(doc.activeElement);
    const rows = model.rows();
    const anyFocused = rows.some((r) => r.focused);
    const list = doc.createElement('ul');
    list.setAttribute('role', 'tree');
    list.setAttribute('aria-label', 'Tree');
    rows.forEach((row, i) => {
      const item = doc.createElement('li');
      const apply = (fn: () => void): void => {
        fn();
        draw();
      };
      item.id = row.id;
      item.setAttribute('role', 'treeitem');
      item.setAttribute('aria-level', String(row.depth + 1));
      item.setAttribute('aria-selected', String(row.selected));
      if (row.hasChildren)
        item.setAttribute('aria-expanded', String(row.expanded));
      if (row.alsoIn > 0)
        item.setAttribute(
          'aria-description',
          `Also appears in ${row.alsoIn} other ${row.alsoIn === 1 ? 'place' : 'places'}`,
        );
      item.tabIndex = row.focused || (!anyFocused && i === 0) ? 0 : -1;
      item.style.listStyle = 'none';
      item.style.marginInlineStart = `${row.depth * 1.25}rem`;
      if (row.selected) item.style.fontWeight = 'bold';

      const twisty = doc.createElement('button');
      twisty.type = 'button';
      twisty.tabIndex = -1;
      twisty.textContent = row.hasChildren ? (row.expanded ? '▾' : '▸') : '•';
      twisty.disabled = !row.hasChildren;
      twisty.setAttribute(
        'aria-label',
        row.expanded ? 'Collapse' : 'Expand',
      );
      twisty.addEventListener('click', (event) => {
        event.stopPropagation();
        apply(() => model.expand(row.instanceKey, !row.expanded));
      });
      const text = doc.createElement('span');
      text.textContent = ` ${label(row.item)}`;
      item.append(twisty, text);

      item.addEventListener('click', () =>
        apply(() => {
          model.focus(row.instanceKey);
          model.select(row.instanceKey, !row.selected);
        }),
      );
      item.addEventListener('keydown', (event) => {
        if (event.target !== item) return;
        const move = (to: number): void => {
          const target = rows[to];
          if (target) apply(() => model.focus(target.instanceKey));
        };
        switch (event.key) {
          case 'Enter':
          case ' ':
            event.preventDefault();
            apply(() => {
              model.focus(row.instanceKey);
              model.select(row.instanceKey, !row.selected);
            });
            break;
          case 'ArrowRight':
            event.preventDefault();
            apply(() => model.expand(row.instanceKey, true));
            break;
          case 'ArrowLeft':
            event.preventDefault();
            apply(() => model.expand(row.instanceKey, false));
            break;
          case 'ArrowDown':
            event.preventDefault();
            move(i + 1);
            break;
          case 'ArrowUp':
            event.preventDefault();
            move(i - 1);
            break;
        }
      });
      list.append(item);
    });
    host.replaceChildren(list);
    if (hadFocus) list.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    onUpdate();
  };
  draw();
  return draw;
}