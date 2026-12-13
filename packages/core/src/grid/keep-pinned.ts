export interface KeepPinnedOptions {
  readonly keepPinnedRows?: boolean;
}

export interface PinnedView<T> {
  readonly pinned: readonly (T & { outsideView?: boolean })[];
  /** Rows counted in filtered totals. Kept-outside rows do not count. */
  readonly filteredCount: number;
  readonly body: readonly T[];
}

/** Pinned rows follow the filter unless keepPinnedRows is on; then they stay and are marked. */
export function resolvePinned<T extends { id: string }>(
  allRows: readonly T[],
  pinnedIds: readonly string[],
  passesFilter: (row: T) => boolean,
  pageRows: readonly T[],
  options: KeepPinnedOptions = {},
): PinnedView<T> {
  const byId = new Map(allRows.map((r) => [r.id, r]));
  const pinned: (T & { outsideView?: boolean })[] = [];
  const inPage = new Set(pageRows.map((r) => r.id));
  for (const id of pinnedIds) {
    const row = byId.get(id);
    if (!row) continue;
    const visible = passesFilter(row) && inPage.has(id);
    if (options.keepPinnedRows)
      pinned.push(visible ? row : { ...row, outsideView: true });
    else if (passesFilter(row)) pinned.push(row);
  }
  const filtered = allRows.filter(passesFilter).length;
  return { pinned, filteredCount: filtered, body: pageRows };
}

/** CSS part name used on a pinned row that is outside the current view. */
export const PINNED_OUTSIDE_PART = 'pinned-row-outside-view';
