/** Completed-row presentation: style flag per row and an optional completed-last ordering. */
export function presentGridCompletedRows<T>(
  rows: readonly T[],
  isCompleted: (row: T) => boolean,
  completedLast = false,
) {
  const items = rows.map((row, i) => ({
    row,
    completed: isCompleted(row),
    index: i,
  }));
  const ordered = completedLast
    ? [...items].sort(
        (a, b) =>
          Number(a.completed) - Number(b.completed) || a.index - b.index,
      )
    : items;
  return ordered.map((x) => ({
    row: x.row,
    className: x.completed ? 'grid-row-completed' : '',
  }));
}
