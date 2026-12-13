export interface WarGridCollabChange {
  readonly rowId: string;
  readonly field: string;
  readonly value: unknown;
  readonly user: string;
  readonly baseVersion: number;
}

/** Last-writer-wins collaboration with version conflicts, review mode and a canApply gate. */
export function createGridCollaboration(
  options: {
    reviewMode?: boolean;
    canApply?: (c: WarGridCollabChange) => boolean;
    onEvent?: (
      name: 'remoteChange' | 'conflict' | 'changeCommitted',
      c: WarGridCollabChange,
    ) => void;
  } = {},
) {
  const versions = new Map<string, number>();
  const values = new Map<string, unknown>();
  const pending: WarGridCollabChange[] = [];
  const key = (c: { rowId: string; field: string }) =>
    `${c.rowId}\u0000${c.field}`;
  const commit = (c: WarGridCollabChange) => {
    versions.set(key(c), (versions.get(key(c)) ?? 0) + 1);
    values.set(key(c), c.value);
    options.onEvent?.('changeCommitted', c);
  };
  return {
    receive(
      c: WarGridCollabChange,
    ): 'applied' | 'conflict' | 'pending' | 'denied' {
      options.onEvent?.('remoteChange', c);
      if (options.canApply && !options.canApply(c)) return 'denied';
      if (c.baseVersion !== (versions.get(key(c)) ?? 0)) {
        options.onEvent?.('conflict', c);
        return 'conflict';
      }
      if (options.reviewMode) {
        pending.push(c);
        return 'pending';
      }
      commit(c);
      return 'applied';
    },
    acceptPending() {
      pending.splice(0).forEach(commit);
    },
    get pendingCount() {
      return pending.length;
    },
    getValue: (rowId: string, field: string) =>
      values.get(key({ rowId, field })),
    getVersion: (rowId: string, field: string) =>
      versions.get(key({ rowId, field })) ?? 0,
  };
}
