/** Edit API lifecycle: startEdit / commit / cancel with events carrying old and new values. */
export function createGridEditApi(
  read: (rowId: string, colId: string) => unknown,
  write: (rowId: string, colId: string, v: unknown) => void,
  onEvent?: (
    name: 'editBegin' | 'editCommit' | 'editCancel',
    detail: Record<string, unknown>,
  ) => void,
) {
  let current: { rowId: string; colId: string; old: unknown } | undefined;
  return {
    startEdit(rowId: string, colId: string) {
      if (current) this.cancelEdit();
      current = { rowId, colId, old: read(rowId, colId) };
      onEvent?.('editBegin', { rowId, colId });
    },
    commitEdit(value: unknown): boolean {
      if (!current) return false;
      const { rowId, colId, old } = current;
      current = undefined;
      if (Object.is(old, value)) return true;
      write(rowId, colId, value);
      onEvent?.('editCommit', { rowId, colId, oldValue: old, newValue: value });
      return true;
    },
    cancelEdit() {
      if (!current) return;
      onEvent?.('editCancel', { rowId: current.rowId, colId: current.colId });
      current = undefined;
    },
    isEditing: () => current !== undefined,
  };
}
