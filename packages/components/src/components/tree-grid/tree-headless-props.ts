import { findVisibleRow, getVisibleList } from './tree-headless-rows.js';
import type {
  Handlers,
  HeadlessContext,
  TreeGridState,
} from './tree-headless-types.js';

/** Chains the user handler before the built-in one. */
export function mergeHandlers(a: Handlers | undefined, b: Handlers): Handlers {
  const out: Handlers = { ...a };
  for (const [k, mine] of Object.entries(b)) {
    const theirs = a?.[k];
    out[k] = theirs
      ? (e: never) => {
          theirs(e);
          if (!(e as { defaultPrevented?: boolean }).defaultPrevented)
            mine?.(e);
        }
      : mine;
  }
  return out;
}

/** Computes the window of rows to render for a scroll position. */
export function getHeadlessRange<T>(
  ctx: HeadlessContext<T>,
  {
    scrollTop,
    viewportHeight,
    rowHeight,
    overscan = 3,
  }: Parameters<TreeGridState<T>['getVirtualRange']>[0],
): ReturnType<TreeGridState<T>['getVirtualRange']> {
  const total = getVisibleList(ctx).length;
  const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const end = Math.min(
    total,
    Math.ceil((scrollTop + viewportHeight) / rowHeight) + overscan,
  );
  return {
    start,
    end,
    offsetTop: start * rowHeight,
    totalHeight: total * rowHeight,
  };
}

/** Builds the ARIA props of a row. */
export function getHeadlessRowProps<T>(
  ctx: HeadlessContext<T>,
  api: TreeGridState<T>,
  id: string,
  extra?: Handlers,
): Record<string, unknown> {
  const r = findVisibleRow(ctx, id);
  if (!r) return {};
  const mine: Handlers = {
    onKeyDown: (e: { key: string; preventDefault(): void }) => {
      const to = api.handleKeyDown(id, e.key);
      if (
        to !== undefined ||
        [
          'ArrowLeft',
          'ArrowRight',
          'ArrowUp',
          'ArrowDown',
          'Home',
          'End',
        ].includes(e.key)
      )
        e.preventDefault();
    },
    onFocus: () => {
      ctx.focused = id;
    },
  };
  return {
    role: 'row',
    'aria-level': r.level,
    'aria-setsize': r.setsize,
    'aria-posinset': r.posinset,
    'aria-rowindex': r.index + 1,
    'aria-expanded': r.hasChildren ? r.expanded : undefined,
    tabIndex: (ctx.focused ?? getVisibleList(ctx)[0]?.id) === id ? 0 : -1,
    'data-id': id,
    ...mergeHandlers(extra, mine),
  };
}

/** Builds the props of an expand toggle. */
export function getHeadlessToggleProps<T>(
  ctx: HeadlessContext<T>,
  api: TreeGridState<T>,
  id: string,
  extra?: Handlers,
): Record<string, unknown> {
  const r = findVisibleRow(ctx, id);
  return {
    'aria-hidden': true,
    'data-toggle': '',
    'aria-label': api.getMessage(r?.expanded ? 'collapse' : 'expand'),
    ...mergeHandlers(extra, { onClick: () => api.toggle(id) }),
  };
}
