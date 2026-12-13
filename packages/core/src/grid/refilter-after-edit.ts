/** Controlled refiltering: edits mark the filter dirty only when the edited column affects it; refresh applies it. */
export function createGridRefilter(
  filterColumns: readonly string[],
  mode: 'immediate' | 'manual' = 'immediate',
  refresh?: () => void,
) {
  let dirty = false;
  return {
    get filterDirty() {
      return dirty;
    },
    onCellEdited(column: string) {
      if (!filterColumns.includes(column)) return;
      if (mode === 'immediate') refresh?.();
      else dirty = true;
    },
    refreshFilters() {
      dirty = false;
      refresh?.();
    },
  };
}
