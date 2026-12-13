export type WarGridConflictPolicy =
  'client-wins' | 'server-wins' | 'field-merge' | 'manual';

export interface WarGridQueuedEdit {
  readonly rowId: string;
  readonly baseVersion?: unknown;
  /** Fields changed by the client, with the values it wants. */
  readonly changes: Readonly<Record<string, unknown>>;
  /** Client values of the fields before the edit. */
  readonly base?: Readonly<Record<string, unknown>>;
}

export interface WarGridServerRow {
  readonly deleted?: boolean;
  readonly row: Readonly<Record<string, unknown>>;
}

export interface WarGridSyncConflict {
  readonly rowId: string;
  readonly fields: readonly string[];
  readonly client: Readonly<Record<string, unknown>>;
  readonly server: Readonly<Record<string, unknown>>;
  readonly serverDeleted: boolean;
}

export interface WarGridConflictDecision {
  readonly rowId: string;
  readonly policy: WarGridConflictPolicy;
  readonly result: 'applied' | 'dropped' | 'pending';
  readonly values?: Readonly<Record<string, unknown>>;
}

export interface WarGridConflictOptions {
  readonly policy: WarGridConflictPolicy;
  readonly rowVersionField?: string;
  readonly onDecision?: (d: WarGridConflictDecision) => void;
}

export interface WarGridConflictResolver {
  /** Replays an edit; returns the values to write, or undefined if none. */
  replay(
    edit: WarGridQueuedEdit,
    server: WarGridServerRow,
  ): Readonly<Record<string, unknown>> | undefined;
  pending(): readonly WarGridSyncConflict[];
  /** Resolves a pending conflict with a per-field choice. */
  resolveConflict(
    rowId: string,
    choice: Readonly<Record<string, 'client' | 'server'>>,
  ): Readonly<Record<string, unknown>> | undefined;
}

export function createConflictResolver(
  options: WarGridConflictOptions,
): WarGridConflictResolver {
  const pending = new Map<string, WarGridSyncConflict>();
  const emit = (d: WarGridConflictDecision) => options.onDecision?.(d);

  const conflictFields = (e: WarGridQueuedEdit, s: WarGridServerRow) => {
    const versionField = options.rowVersionField;
    if (versionField && e.baseVersion !== undefined) {
      if (s.row[versionField] === e.baseVersion) return [];
      return Object.keys(e.changes);
    }
    return Object.keys(e.changes).filter(
      (f) =>
        e.base !== undefined &&
        !Object.is(s.row[f], e.base[f]) &&
        !Object.is(s.row[f], e.changes[f]),
    );
  };

  return {
    replay(edit, server) {
      if (server.deleted) {
        const c: WarGridSyncConflict = {
          rowId: edit.rowId,
          fields: Object.keys(edit.changes),
          client: edit.changes,
          server: {},
          serverDeleted: true,
        };
        if (options.policy === 'manual') {
          pending.set(edit.rowId, c);
          emit({ rowId: edit.rowId, policy: 'manual', result: 'pending' });
        } else {
          emit({
            rowId: edit.rowId,
            policy: options.policy,
            result: 'dropped',
          });
        }
        return undefined;
      }
      const fields = conflictFields(edit, server);
      if (fields.length === 0) {
        emit({
          rowId: edit.rowId,
          policy: options.policy,
          result: 'applied',
          values: edit.changes,
        });
        return edit.changes;
      }
      const policy = options.policy;
      if (policy === 'manual') {
        pending.set(edit.rowId, {
          rowId: edit.rowId,
          fields,
          client: edit.changes,
          server: server.row,
          serverDeleted: false,
        });
        emit({ rowId: edit.rowId, policy, result: 'pending' });
        return undefined;
      }
      let values: Record<string, unknown> | undefined;
      if (policy === 'client-wins') values = { ...edit.changes };
      else if (policy === 'server-wins') values = undefined;
      else {
        values = {};
        for (const f of Object.keys(edit.changes))
          if (!fields.includes(f)) values[f] = edit.changes[f];
        if (Object.keys(values).length === 0) values = undefined;
      }
      emit({
        rowId: edit.rowId,
        policy,
        result: values ? 'applied' : 'dropped',
        values,
      });
      return values;
    },
    pending: () => [...pending.values()],
    resolveConflict(rowId, choice) {
      const c = pending.get(rowId);
      if (!c) return undefined;
      const values: Record<string, unknown> = {};
      for (const f of c.fields)
        if (!c.serverDeleted && choice[f] === 'server') continue;
        else if (c.serverDeleted && choice[f] !== 'client') continue;
        else values[f] = c.client[f];
      pending.delete(rowId);
      const has = Object.keys(values).length > 0;
      emit({
        rowId,
        policy: 'manual',
        result: has ? 'applied' : 'dropped',
        values: has ? values : undefined,
      });
      return has ? values : undefined;
    },
  };
}
