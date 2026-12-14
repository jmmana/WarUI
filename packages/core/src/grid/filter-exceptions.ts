/** Keeps selected or pinned rows visible even when filters exclude them. */
export function applyGridFilterWithExceptions<T>(
  rows: readonly T[],
  passes: (row: T) => boolean,
  options: {
    keepSelectedVisible?: boolean;
    keepPinnedVisible?: boolean;
    isSelected?: (row: T) => boolean;
    isPinned?: (row: T) => boolean;
  } = {},
): { row: T; exception: boolean }[] {
  return rows.flatMap((row): { row: T; exception: boolean }[] => {
    if (passes(row)) return [{ row, exception: false }];
    const keep = isGridFilterException(row, options);
    return keep ? [{ row, exception: true }] : [];
  });
}

export function isGridFilterException<T>(
  row: T,
  options: {
    keepSelectedVisible?: boolean;
    keepPinnedVisible?: boolean;
    isSelected?: (row: T) => boolean;
    isPinned?: (row: T) => boolean;
  },
): boolean {
  return (
    (!!options.keepSelectedVisible && !!options.isSelected?.(row)) ||
    (!!options.keepPinnedVisible && !!options.isPinned?.(row))
  );
}
