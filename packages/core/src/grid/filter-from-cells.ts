/** Builds a filter model from selected cells: one column gives an in-list, several columns combine with AND. */
export function filterGridByCells(
  cells: readonly { column: string; value: unknown }[],
  mode: 'replace' | 'add' = 'replace',
  existing: Readonly<Record<string, readonly unknown[]>> = {},
): Record<string, unknown[]> {
  const out: Record<string, unknown[]> =
    mode === 'add'
      ? Object.fromEntries(
          Object.entries(existing).map(([k, v]) => [k, [...v]]),
        )
      : {};
  for (const c of cells) {
    const list = (out[c.column] ??= []);
    if (!list.includes(c.value)) list.push(c.value);
  }
  return out;
}
