/** Counts rows a draft filter would match, without applying it; supports a scope and a callback. */
export function previewGridFilterCount<T>(
  rows: readonly T[],
  draft: (row: T) => boolean,
  options: {
    scope?: 'all' | 'visible';
    visible?: readonly T[];
    onPreviewCount?: (n: number, total: number) => void;
  } = {},
): number {
  const base =
    options.scope === 'visible' && options.visible ? options.visible : rows;
  const n = base.filter(draft).length;
  options.onPreviewCount?.(n, base.length);
  return n;
}
