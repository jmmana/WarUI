import { emitChange, getVisibleList } from './tree-headless-rows.js';
import type { HeadlessContext, TreeGridState } from './tree-headless-types.js';

/** Moves the focus target for a key, expanding or collapsing as needed. */
export function handleHeadlessKey<T>(
  ctx: HeadlessContext<T>,
  api: TreeGridState<T>,
  id: string,
  key: string,
): string | undefined {
  const rows = getVisibleList(ctx);
  const i = rows.findIndex((r) => r.id === id);
  const r = rows[i];
  if (!r) return undefined;
  const rtl = ctx.direction === 'rtl';
  const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
  const back = rtl ? 'ArrowRight' : 'ArrowLeft';
  let to: string | undefined;
  if (key === 'ArrowDown') to = rows[i + 1]?.id;
  else if (key === 'ArrowUp') to = rows[i - 1]?.id;
  else if (key === 'Home') to = rows[0]?.id;
  else if (key === 'End') to = rows.at(-1)?.id;
  else if (key === forward) {
    if (r.hasChildren && !r.expanded) api.expand(id);
    else if (r.hasChildren) to = rows[i + 1]?.id;
  } else if (key === back) {
    if (r.hasChildren && r.expanded) api.collapse(id);
    else to = r.parentId;
  } else return undefined;
  if (to !== undefined) {
    ctx.focused = to;
    emitChange(ctx);
  }
  return to;
}
