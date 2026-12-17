/**
 * Headless tree grid (A12-F20): state, visible rows, a virtual range, ARIA
 * prop getters and RTL-aware keyboard handling, with no DOM or CSS. It shares
 * the locale, collation and formatting code of the styled grid.
 */
import { treeFormat } from './tree-a11y.js';
import { TREE_MESSAGES, treeLocaleDirection } from './tree-intl.js';
import { handleHeadlessKey } from './tree-headless-keys.js';
import {
  getHeadlessRange,
  getHeadlessRowProps,
  getHeadlessToggleProps,
} from './tree-headless-props.js';
import {
  emitChange,
  findVisibleRow,
  getExpandableIds,
  getExpandedSet,
  getVisibleList,
  setExpandedSet,
} from './tree-headless-rows.js';
import type {
  HeadlessContext,
  HeadlessOptions,
  TreeGridState,
} from './tree-headless-types.js';

export type {
  HeadlessOptions,
  HeadlessRow,
  TreeGridState,
} from './tree-headless-types.js';

/** Creates the state of a headless tree grid. */
export function createTreeGridState<T extends Record<string, unknown>>(
  options: HeadlessOptions<T>,
): TreeGridState<T> {
  const locale = options.locale ?? 'en';
  const ctx: HeadlessContext<T> = {
    opts: { ...options },
    locale,
    direction: options.direction ?? treeLocaleDirection(locale),
    sort: options.sort ?? null,
    uncontrolled: undefined,
    focused: undefined,
    listeners: new Set<() => void>(),
    childrenField: options.childrenField ?? 'children',
  };
  const api: TreeGridState<T> = {
    get locale() {
      return ctx.locale;
    },
    get direction() {
      return ctx.direction;
    },
    getVisibleRows: () => getVisibleList(ctx),
    getVirtualRange: (view) => getHeadlessRange(ctx, view),
    getGridProps: (extra) => ({
      role: 'treegrid',
      'aria-rowcount': getVisibleList(ctx).length,
      dir: ctx.direction,
      lang: ctx.locale,
      ...extra,
    }),
    getRowProps: (id, extra) => getHeadlessRowProps(ctx, api, id, extra),
    getCellProps: (id, column, extra) => ({
      role: 'gridcell',
      'data-column': column,
      'data-row': id,
      ...extra,
    }),
    getToggleProps: (id, extra) => getHeadlessToggleProps(ctx, api, id, extra),
    expand(id) {
      const s = new Set(getExpandedSet(ctx));
      if (!s.has(id)) setExpandedSet(ctx, s.add(id));
    },
    collapse(id) {
      const s = new Set(getExpandedSet(ctx));
      if (s.delete(id)) setExpandedSet(ctx, s);
    },
    toggle(id) {
      if (getExpandedSet(ctx).has(id)) api.collapse(id);
      else api.expand(id);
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
    handleKeyDown: (id, key) => handleHeadlessKey(ctx, api, id, key),
    getFocusedId: () => ctx.focused,
    getMessage(key, vars = {}) {
      const t = ctx.opts.messages?.[key] ?? TREE_MESSAGES[key] ?? key;
      return treeFormat(t, vars, ctx.locale);
    },
    subscribe(listener) {
      ctx.listeners.add(listener);
      return () => ctx.listeners.delete(listener);
    },
  };
  return api;
}
