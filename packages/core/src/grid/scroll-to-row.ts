export type GridScrollAlign = 'start' | 'center' | 'end' | 'auto';

export class GridScrollError extends Error {
  constructor(
    readonly code:
      'invalid-index' | 'unknown-id' | 'hidden-column' | 'superseded',
    message: string,
  ) {
    super(message);
  }
}

/** Target scrollTop for a row. pinnedTop/pinnedBottom are excluded from the body viewport. */
export function gridScrollTopForRow(opts: {
  rowTop: number;
  rowHeight: number;
  scrollTop: number;
  viewportHeight: number;
  pinnedTop?: number;
  pinnedBottom?: number;
  align?: GridScrollAlign;
}): number {
  const body =
    opts.viewportHeight - (opts.pinnedTop ?? 0) - (opts.pinnedBottom ?? 0);
  const align = opts.align ?? 'auto';
  const start = opts.rowTop;
  const end = opts.rowTop + opts.rowHeight - body;
  if (align === 'start') return Math.max(0, start);
  if (align === 'end') return Math.max(0, end);
  if (align === 'center')
    return Math.max(0, opts.rowTop - (body - opts.rowHeight) / 2);
  if (opts.rowTop < opts.scrollTop) return Math.max(0, start);
  if (opts.rowTop + opts.rowHeight > opts.scrollTop + body)
    return Math.max(0, end);
  return opts.scrollTop;
}

/** Resolves an index or id to an index or throws a typed error. */
export function gridResolveRow(
  target: number | string,
  rowCount: number,
  idToIndex: (id: string) => number | undefined,
): number {
  if (typeof target === 'number') {
    if (!Number.isInteger(target) || target < 0 || target >= rowCount)
      throw new GridScrollError(
        'invalid-index',
        `row index ${target} out of range`,
      );
    return target;
  }
  const i = idToIndex(target);
  if (i === undefined)
    throw new GridScrollError('unknown-id', `unknown row id ${target}`);
  return i;
}
