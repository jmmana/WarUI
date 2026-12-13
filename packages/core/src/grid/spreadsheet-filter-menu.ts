/** Spreadsheet-style value menu: search, select all, per-value toggles and a scope for which values are listed. */
export function createGridValueMenu(
  values: readonly string[],
  selected: readonly string[] = values,
) {
  let sel = new Set(selected);
  return {
    list: (search = '') =>
      values
        .filter((v) => v.toLowerCase().includes(search.toLowerCase()))
        .map((v) => ({ value: v, checked: sel.has(v) })),
    toggle(v: string) {
      if (sel.has(v)) sel.delete(v);
      else sel.add(v);
    },
    selectAll(search = '') {
      for (const v of values)
        if (v.toLowerCase().includes(search.toLowerCase())) sel.add(v);
    },
    clearAll(search = '') {
      sel = new Set(
        [...sel].filter((v) => !v.toLowerCase().includes(search.toLowerCase())),
      );
    },
    get selected() {
      return values.filter((v) => sel.has(v));
    },
  };
}
