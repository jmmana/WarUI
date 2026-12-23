/**
 * Headless tree grid (A12-F20): state, visible rows, a virtual range, ARIA
 * prop getters and RTL-aware keyboard handling, with no DOM or CSS. It shares
 * the locale, collation and formatting code of the styled grid.
 */
import { treeFormat } from './tree-a11y.js';
import {
  createHeadlessActions,
  createHeadlessReader,
} from './tree-headless-api.js';
import { TREE_MESSAGES, treeLocaleDirection } from './tree-intl.js';
import { handleHeadlessKey } from './tree-headless-keys.js';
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
    ...createHeadlessReader(ctx, () => api),
    ...createHeadlessActions(ctx),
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
