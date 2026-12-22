/** Category label reordering of the `war-bar-chart` edit mode. */
import { moved } from './bar-chart-edit-rules.js';
import type { EditController } from './bar-chart-edit.js';

import { getDatumCategory } from './bar-chart-edit-rows.js';

/** Drags a category label to reorder it. */
export function handleLabelDrag(
  c: EditController,
  category: string,
  start: PointerEvent,
): void {
  if (!c.options.reorderable) return;
  if (c.options.locked?.includes(category)) return;
  start.preventDefault();
  const box = (start.target as Element).closest('svg')!.getBoundingClientRect();
  const move = (event: PointerEvent) => {
    const { horizontal, bandStart, band, categories } = c.host.geometry;
    const along = horizontal
      ? event.clientY - box.top
      : event.clientX - box.left;
    c.insertion = Math.max(
      0,
      Math.min(
        categories.length - 1,
        Math.floor((along - bandStart(0)) / band),
      ),
    );
    c.host.requestUpdate();
  };
  const up = () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    if (c.insertion >= 0) c.reorder(category, c.insertion);
    c.insertion = -1;
    c.host.requestUpdate();
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
}

/** Space picks a category up, arrows move it, Space or Enter drop it. */
export function handleLabelKey(
  c: EditController,
  category: string,
  event: KeyboardEvent,
): void {
  if (c.options.keyboardReorder === false) return;
  const position = c.categories().indexOf(category);
  const values = { category, position: position + 1 };
  if (event.key === ' ' || (event.key === 'Enter' && c.picked)) {
    event.preventDefault();
    if (c.picked) {
      const start = c.picked.start;
      c.picked = undefined;
      if (start !== c.host.data) c.past.push(start);
      c.say('drop', values);
    } else if (!c.options.locked?.includes(category)) {
      c.picked = { category, start: c.rows() };
      c.say('pick', values);
    }
  } else if (event.key === 'Escape' && c.picked) {
    c.host.data = c.picked.start;
    c.picked = undefined;
    c.say('cancel');
  } else if (c.picked && event.key.startsWith('Arrow')) {
    event.preventDefault();
    const delta = /Right|Down/.test(event.key) ? 1 : -1;
    if (c.reorder(category, position + delta, false))
      c.say('move', { category, position: position + delta + 1 });
  }
  event.stopPropagation();
  c.host.requestUpdate();
}

/** Moves a category to a position, unless it or the slot is locked. */
export function applyReorder(
  c: EditController,
  category: string,
  to: number,
  record = true,
): boolean {
  const names = c.categories();
  const from = names.indexOf(category);
  if (from < 0 || !c.options.reorderable) return false;
  const target = Math.max(0, Math.min(names.length - 1, to));
  if (target === from) return false;
  const locked = c.options.locked ?? [];
  const order = moved(names, from, target);
  const blocked =
    locked.some((name) => order.indexOf(name) !== names.indexOf(name)) ||
    c.options.canReorder?.(category, target) === false;
  if (blocked) {
    c.host.emit('reorder-rejected', { category, from, to: target });
    c.say('reject', { message: `${category} cannot move there` });
    return false;
  }
  const next = moved(c.rows(), from, target);
  c.host.emit('category-reorder', {
    category,
    from,
    to: target,
    order,
  });
  c.push(next, [], record);
  return true;
}

/** Gets the category names in data order. */
export function getEditCategories(c: EditController): string[] {
  return c.rows().map((d) => getDatumCategory(c, d));
}
