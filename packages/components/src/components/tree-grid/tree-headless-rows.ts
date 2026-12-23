import type { HeadlessContext, HeadlessRow } from './tree-headless-types.js';

/** Reads a value as display text, or returns the fallback. */
export function getRowText(value: unknown, fallback: string): string {
  return typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
    ? String(value)
    : fallback;
}

/** Resolves the id of a row from its option callback or its path. */
export function resolveRowId<T>(
  ctx: HeadlessContext<T>,
  row: T,
  path: string,
): string {
  return (
    ctx.opts.getRowId?.(row) ??
    getRowText((row as Record<string, unknown>)['id'], path)
  );
}

/** Calls every subscribed listener. */
export function emitChange<T>(ctx: HeadlessContext<T>): void {
  ctx.listeners.forEach((l) => l());
}

/** Returns the child rows of a row. */
export function getChildRows<T>(ctx: HeadlessContext<T>, row: T): T[] {
  return (
    ((row as Record<string, unknown>)[ctx.childrenField] as T[] | undefined) ??
    []
  );
}

/** Orders sibling rows by the active sort, keeping ties stable. */
export function applyRowOrder<T>(
  ctx: HeadlessContext<T>,
  list: readonly T[],
): T[] {
  if (!ctx.sort) return [...list];
  const c = new Intl.Collator(ctx.locale, ctx.opts.collatorOptions);
  const f = ctx.sort.field;
  const sign = ctx.sort.direction === 'desc' ? -1 : 1;
  return list
    .map((row, i) => ({ row, i }))
    .sort((a, b) => {
      const x = (a.row as Record<string, unknown>)[f];
      const y = (b.row as Record<string, unknown>)[f];
      if (x == null || y == null)
        return x == null ? (y == null ? a.i - b.i : 1) : -1;
      const r =
        typeof x === 'number' && typeof y === 'number'
          ? x - y
          : c.compare(getRowText(x, ''), getRowText(y, ''));
      return r * sign || a.i - b.i;
    })
    .map((e) => e.row);
}

/** Computes the expanded ids before any user change. */
export function getInitialExpanded<T>(ctx: HeadlessContext<T>): Set<string> {
  const out = new Set(ctx.opts.defaultExpanded ?? []);
  const depth = ctx.opts.defaultExpandDepth ?? 0;
  const walk = (list: readonly T[], level: number, path: string) =>
    list.forEach((r, i) => {
      const p = `${path}/${i}`;
      if (getChildRows(ctx, r).length && level < depth)
        out.add(resolveRowId(ctx, r, p));
      walk(getChildRows(ctx, r), level + 1, p);
    });
  if (depth > 0) walk(ctx.opts.data, 0, '');
  return out;
}

/** Returns the expanded ids, controlled or not. */
export function getExpandedSet<T>(ctx: HeadlessContext<T>): Set<string> {
  if (ctx.opts.expanded) return new Set(ctx.opts.expanded);
  return (ctx.uncontrolled ??= getInitialExpanded(ctx));
}

/** Stores the expanded ids and notifies the listeners. */
export function setExpandedSet<T>(
  ctx: HeadlessContext<T>,
  next: Set<string>,
): void {
  if (!ctx.opts.expanded) ctx.uncontrolled = next;
  ctx.opts.onExpandedChange?.([...next]);
  emitChange(ctx);
}

/** Flattens the rows that are visible with the current expansion. */
export function getVisibleList<T>(ctx: HeadlessContext<T>): HeadlessRow<T>[] {
  const exp = getExpandedSet(ctx);
  const out: HeadlessRow<T>[] = [];
  const walk = (
    list: readonly T[],
    level: number,
    parent: string | undefined,
    path: string,
  ) => {
    const sorted = applyRowOrder(ctx, list);
    sorted.forEach((row, i) => {
      const id = resolveRowId(ctx, row, `${path}/${i}`);
      const has = getChildRows(ctx, row).length > 0;
      const open = has && exp.has(id);
      out.push({
        id,
        row,
        level: level + 1,
        parentId: parent,
        hasChildren: has,
        expanded: open,
        posinset: i + 1,
        setsize: sorted.length,
        index: out.length,
      });
      if (open) walk(getChildRows(ctx, row), level + 1, id, `${path}/${i}`);
    });
  };
  walk(ctx.opts.data, 0, undefined, '');
  return out;
}

/** Finds a visible row by id. */
export function findVisibleRow<T>(
  ctx: HeadlessContext<T>,
  id: string,
): HeadlessRow<T> | undefined {
  return getVisibleList(ctx).find((r) => r.id === id);
}

/** Lists the ids of every row that has children. */
export function getExpandableIds<T>(ctx: HeadlessContext<T>): string[] {
  const out: string[] = [];
  const walk = (list: readonly T[], path: string) =>
    list.forEach((r, i) => {
      const p = `${path}/${i}`;
      if (getChildRows(ctx, r).length) out.push(resolveRowId(ctx, r, p));
      walk(getChildRows(ctx, r), p);
    });
  walk(ctx.opts.data, '');
  return out;
}
