/** Category label reordering of the `war-bar-chart` edit mode. */
import { moved } from './bar-chart-edit-rules.js';
import type { EditController } from './bar-chart-edit.js';

import { getDatumCategory } from './bar-chart-edit-rows.js';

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

/** Kept here for callers of the earlier location. */
export { handleLabelDrag, handleLabelKey } from './bar-chart-edit-label-input.js';
