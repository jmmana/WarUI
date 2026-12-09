export interface PendingEdit<T> {
  readonly id: number;
  readonly rowId: string;
  readonly changes: Partial<T>;
}

export interface OptimisticStore<T extends object> {
  /** Applies an edit locally at once and returns its handle. */
  apply(rowId: string, changes: Partial<T>): number;
  /** The server accepted the edit; optionally replace the row with the server's version. */
  confirm(id: number, serverRow?: T): void;
  /** The server refused: remove the local edit so the row shows its last confirmed value. */
  rollback(id: number): PendingEdit<T> | undefined;
  /** Confirmed rows with pending edits layered on top, in order. */
  view(): T[];
  isPending(rowId: string): boolean;
  readonly pending: readonly PendingEdit<T>[];
}

/** Optimistic editing: show edits at once, keep the confirmed rows, settle or roll back later. */
export function createOptimisticStore<T extends object>(
  rows: readonly T[],
  getId: (row: T) => string,
): OptimisticStore<T> {
  let confirmed = [...rows];
  let pending: PendingEdit<T>[] = [];
  let sequence = 0;
  return {
    apply(rowId, changes) {
      if (!confirmed.some((r) => getId(r) === rowId))
        throw new Error(`Row ${rowId} not found`);
      const id = ++sequence;
      pending = [...pending, { id, rowId, changes }];
      return id;
    },
    confirm(id, serverRow) {
      const edit = pending.find((e) => e.id === id);
      if (!edit) return;
      pending = pending.filter((e) => e.id !== id);
      confirmed = confirmed.map((r) =>
        getId(r) === edit.rowId ? (serverRow ?? { ...r, ...edit.changes }) : r,
      );
    },
    rollback(id) {
      const edit = pending.find((e) => e.id === id);
      pending = pending.filter((e) => e.id !== id);
      return edit;
    },
    view() {
      return confirmed.map((r) =>
        pending
          .filter((e) => e.rowId === getId(r))
          .reduce<T>((acc, e) => ({ ...acc, ...e.changes }), r),
      );
    },
    isPending: (rowId) => pending.some((e) => e.rowId === rowId),
    get pending() {
      return pending;
    },
  };
}
