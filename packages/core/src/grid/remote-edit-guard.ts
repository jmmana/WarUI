export type WarGridEditingPolicy = 'defer' | 'overwrite' | 'prompt';

export interface WarGridRemoteChange {
  readonly rowId: string;
  readonly field: string;
  readonly value: unknown;
}

export interface WarGridStructuralChange {
  readonly seq: number;
  readonly kind:
    | 'row-add'
    | 'row-remove'
    | 'row-move'
    | 'column-add'
    | 'column-remove'
    | 'column-move';
  readonly id: string;
  readonly index?: number;
}

export interface WarGridEditingConflict {
  readonly change: WarGridRemoteChange;
  readonly policy: WarGridEditingPolicy;
}

export interface WarGridRemoteApplyResult {
  readonly applied: readonly WarGridRemoteChange[];
  readonly deferred: readonly WarGridRemoteChange[];
  readonly prompted: readonly WarGridRemoteChange[];
}

export interface WarGridEditGuard {
  beginEdit(rowId: string, field: string): void;
  /** Ends the edit; returns the deferred changes now safe to apply. */
  endEdit(rowId: string, field: string): readonly WarGridRemoteChange[];
  applyRemoteChanges(
    changes: readonly WarGridRemoteChange[],
    options: {
      policy?: WarGridEditingPolicy;
      apply: (c: WarGridRemoteChange) => void;
      onEditingConflict?: (c: WarGridEditingConflict) => void;
    },
  ): WarGridRemoteApplyResult;
  recordStructural(change: Omit<WarGridStructuralChange, 'seq'>): number;
  getStructuralChanges(since: number): readonly WarGridStructuralChange[];
}

export function createEditGuard(): WarGridEditGuard {
  const editing = new Set<string>();
  const deferred = new Map<string, WarGridRemoteChange>();
  const log: WarGridStructuralChange[] = [];
  const key = (r: string, f: string) => `${r}\u0000${f}`;
  return {
    beginEdit: (r, f) => void editing.add(key(r, f)),
    endEdit(r, f) {
      const k = key(r, f);
      editing.delete(k);
      const d = deferred.get(k);
      deferred.delete(k);
      return d ? [d] : [];
    },
    applyRemoteChanges(changes, o) {
      const policy = o.policy ?? 'defer';
      const applied: WarGridRemoteChange[] = [];
      const def: WarGridRemoteChange[] = [];
      const prompted: WarGridRemoteChange[] = [];
      for (const c of changes) {
        const k = key(c.rowId, c.field);
        if (!editing.has(k) || policy === 'overwrite') {
          if (editing.has(k)) o.onEditingConflict?.({ change: c, policy });
          o.apply(c);
          applied.push(c);
          continue;
        }
        o.onEditingConflict?.({ change: c, policy });
        if (policy === 'defer') {
          deferred.set(k, c);
          def.push(c);
        } else prompted.push(c);
      }
      return { applied, deferred: def, prompted };
    },
    recordStructural(change) {
      const seq = (log[log.length - 1]?.seq ?? 0) + 1;
      log.push({ ...change, seq });
      return seq;
    },
    getStructuralChanges: (since) => log.filter((c) => c.seq > since),
  };
}
