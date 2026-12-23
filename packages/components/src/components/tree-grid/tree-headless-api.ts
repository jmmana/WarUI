import { treeLocaleDirection } from './tree-intl.js';
import {
  getHeadlessRange,
  getHeadlessRowProps,
  getHeadlessToggleProps,
} from './tree-headless-props.js';
import {
  emitChange,
  getExpandableIds,
  getExpandedSet,
  getVisibleList,
  setExpandedSet,
} from './tree-headless-rows.js';
import type { HeadlessContext, TreeGridState } from './tree-headless-types.js';

/** Builds the read-only getters of the headless state. */
export function createHeadlessReader<T>(
  ctx: HeadlessContext<T>,
  getApi: () => TreeGridState<T>,
): Pick<
  TreeGridState<T>,
  | 'getVisibleRows'
  | 'getVirtualRange'
  | 'getGridProps'
  | 'getRowProps'
  | 'getCellProps'
  | 'getToggleProps'
> {
  return {
    getVisibleRows: () => getVisibleList(ctx),
    getVirtualRange: (view) => getHeadlessRange(ctx, view),
    getGridProps: (extra) => ({
      role: 'treegrid',
      'aria-rowcount': getVisibleList(ctx).length,
      dir: ctx.direction,
      lang: ctx.locale,
      ...extra,
    }),
    getRowProps: (id, extra) => getHeadlessRowProps(ctx, getApi(), id, extra),
    getCellProps: (id, column, extra) => ({
      role: 'gridcell',
      'data-column': column,
      'data-row': id,
      ...extra,
    }),
    getToggleProps: (id, extra) =>
      getHeadlessToggleProps(ctx, getApi(), id, extra),
  };
}

/** Builds the actions that change the expansion, sort, locale and direction. */
export function createHeadlessActions<T>(
  ctx: HeadlessContext<T>,
): Pick<
  TreeGridState<T>,
  | 'expand'
  | 'collapse'
  | 'toggle'
  | 'expandAll'
  | 'collapseAll'
  | 'getExpanded'
  | 'setSort'
  | 'setLocale'
  | 'setDirection'
> {
  const self: Pick<TreeGridState<T>, 'expand' | 'collapse'> = {
    expand(id) {
      const s = new Set(getExpandedSet(ctx));
      if (!s.has(id)) setExpandedSet(ctx, s.add(id));
    },
    collapse(id) {
      const s = new Set(getExpandedSet(ctx));
      if (s.delete(id)) setExpandedSet(ctx, s);
    },
  };
  return {
    ...self,
    toggle(id) {
      if (getExpandedSet(ctx).has(id)) self.collapse(id);
      else self.expand(id);
    },
    expandAll: () => setExpandedSet(ctx, new Set(getExpandableIds(ctx))),
    collapseAll: () => setExpandedSet(ctx, new Set()),
    getExpanded: () => [...getExpandedSet(ctx)],
    setSort(next) {
      ctx.sort = next ?? null;
      emitChange(ctx);
    },
    setLocale(next) {
      if (next === ctx.locale) return;
      ctx.locale = next;
      ctx.direction = ctx.opts.direction ?? treeLocaleDirection(next);
      emitChange(ctx);
    },
    setDirection(next) {
      ctx.direction = next;
      emitChange(ctx);
    },
  };
}
