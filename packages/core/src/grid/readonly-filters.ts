/** Read-only filter surface: shows the model but refuses user edits until unlocked; code can still set it. */
export function createGridReadOnlyFilter<M>(initial: M, readOnly = true) {
  let model = initial;
  let locked = readOnly;
  return {
    setFilterModel(next: M) {
      model = next;
    },
    userEdit(next: M): boolean {
      if (locked) return false;
      model = next;
      return true;
    },
    getFilterReadOnlyState: () => ({ readOnly: locked, model }),
    setReadOnly(v: boolean) {
      locked = v;
    },
  };
}
