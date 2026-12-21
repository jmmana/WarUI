import type {
  HeadlessItem,
  HeadlessOptions,
  HeadlessState,
} from './transfer-headless.js';

export type HeadlessSide = 'source' | 'target';
export type HeadlessKey = string | number;

/** Mutable state shared by the headless transfer list functions. */
export interface HeadlessContext {
  options: HeadlessOptions;
  byKey: Map<HeadlessKey, HeadlessItem>;
  target: HeadlessKey[];
  selection: HeadlessState['selection'];
  focused: HeadlessState['focused'];
  listeners: Set<() => void>;
  queries: Record<HeadlessSide, string>;
  announcement: string;
}

/** Creates the state for a headless list from its options. */
export function createHeadlessContext(options: HeadlessOptions): HeadlessContext {
  const byKey = new Map(options.items.map((i) => [i.key, i]));
  return {
    options,
    byKey,
    target: [...(options.defaultValue ?? [])].filter((k) => byKey.has(k)),
    selection: { source: [], target: [] },
    focused: {},
    listeners: new Set(),
    queries: { source: '', target: '' },
    announcement: '',
  };
}

/** Notifies every listener that the state changed. */
export function emitHeadlessChange(ctx: HeadlessContext): void {
  ctx.listeners.forEach((l) => l());
}

/** Returns the items currently shown on one side. */
export function getHeadlessList(
  ctx: HeadlessContext,
  side: HeadlessSide,
): HeadlessItem[] {
  return side === 'target'
    ? ctx.target
        .map((k) => ctx.byKey.get(k))
        .filter((x): x is HeadlessItem => Boolean(x))
    : ctx.options.items.filter((i) => !ctx.target.includes(i.key));
}

/** Toggles one key in the selection of a side. */
export function toggleHeadlessSelection(
  ctx: HeadlessContext,
  side: HeadlessSide,
  key: HeadlessKey,
): void {
  const sel = ctx.selection[side];
  ctx.selection[side] = sel.includes(key)
    ? sel.filter((k) => k !== key)
    : [...sel, key];
  emitHeadlessChange(ctx);
}

/** Moves the selected (or all enabled) keys of a side to the other side. */
export function getMoveHeadlessKeys(
  ctx: HeadlessContext,
  from: HeadlessSide,
  all = false,
): HeadlessKey[] {
  const keys = (
    all
      ? getHeadlessList(ctx, from)
          .filter((i) => !i.disabled)
          .map((i) => i.key)
      : ctx.selection[from]
  ).filter((k) => !ctx.byKey.get(k)?.disabled);
  if (!keys.length) return ctx.target;
  ctx.target =
    from === 'source'
      ? [...ctx.target, ...keys]
      : ctx.target.filter((k) => !keys.includes(k));
  ctx.selection[from] = [];
  ctx.announcement = `${keys.length} moved`;
  ctx.options.onValueChange?.([...ctx.target]);
  emitHeadlessChange(ctx);
  return ctx.target;
}

/** Moves the focused item of a side by a number of enabled items. */
export function getStepHeadlessFocus(
  ctx: HeadlessContext,
  side: HeadlessSide,
  key: HeadlessKey,
  step: number,
): void {
  const items = getHeadlessList(ctx, side).filter((i) => !i.disabled);
  const at = items.findIndex((i) => i.key === key);
  const next = items[Math.max(0, Math.min(items.length - 1, at + step))];
  if (next) {
    ctx.focused[side] = next.key;
    emitHeadlessChange(ctx);
  }
}

/** Copies the state so callers cannot mutate it. */
export function getHeadlessState(ctx: HeadlessContext): HeadlessState {
  return {
    source: getHeadlessList(ctx, 'source'),
    target: getHeadlessList(ctx, 'target'),
    selection: {
      source: [...ctx.selection.source],
      target: [...ctx.selection.target],
    },
    focused: { ...ctx.focused },
  };
}
