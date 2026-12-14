export interface ReplicaChange<TRow> {
  readonly revision: number;
  readonly upserts?: readonly TRow[];
  readonly deletes?: readonly string[];
}

export type ApplyOutcome = 'applied' | 'duplicate' | 'gap';

export interface RevisionedReplica<TRow> {
  hydrate(rows: readonly TRow[], revision: number): void;
  apply(change: ReplicaChange<TRow>): ApplyOutcome;
  /** Rows on the latest committed revision. */
  query(predicate?: (row: TRow) => boolean): TRow[];
  revision(): number;
  /** True after a gap, until the next hydrate. Queries still serve the last good revision. */
  needsSnapshot(): boolean;
}

export function createRevisionedReplica<TRow>(
  getId: (row: TRow) => string,
): RevisionedReplica<TRow> {
  let rows = new Map<string, TRow>();
  let revision = 0;
  let stale = false;
  return {
    hydrate(snapshot, rev) {
      rows = new Map(snapshot.map((r) => [getId(r), r]));
      revision = rev;
      stale = false;
    },
    apply(change) {
      if (change.revision <= revision) return 'duplicate';
      if (change.revision !== revision + 1) {
        stale = true;
        return 'gap';
      }
      for (const id of change.deletes ?? []) rows.delete(id);
      for (const row of change.upserts ?? []) rows.set(getId(row), row);
      revision = change.revision;
      return 'applied';
    },
    query: (predicate) =>
      [...rows.values()].filter((r) => (predicate ? predicate(r) : true)),
    revision: () => revision,
    needsSnapshot: () => stale,
  };
}
