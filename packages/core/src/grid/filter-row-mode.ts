/** Compact filter row: collapsed by default shows only a filled-state dot per column. */
export function presentGridFilterRow(
  columns: readonly string[],
  model: Readonly<Record<string, unknown>>,
  mode: 'full' | 'compact' = 'full',
  visible = true,
) {
  const filled = columns.filter(
    (c) => model[c] !== undefined && model[c] !== '' && model[c] !== null,
  );
  return {
    visible,
    mode,
    cells: columns.map((id) => ({
      id,
      filled: filled.includes(id),
      showInput: mode === 'full' || filled.includes(id),
    })),
    summary: `${filled.length} of ${columns.length} filters active`,
  };
}
