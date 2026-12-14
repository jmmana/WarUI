export interface ViewportSubscription {
  readonly start: number;
  readonly end: number;
  readonly revision: number;
}

export interface ViewportDelta<TRow> {
  readonly revision: number;
  readonly upserts?: readonly { index: number; row: TRow }[];
  readonly removes?: readonly number[];
}

export interface ViewportRowModel<TRow> {
  /** Subscribes to a new range. The returned subscription is what the server receives. */
  subscribe(start: number, end: number): ViewportSubscription;
  /** Applies a delta. Returns false when its revision is not the current one. */
  apply(delta: ViewportDelta<TRow>): boolean;
  getRow(index: number): TRow | undefined;
  /** Indexes in the viewport that have no row yet. */
  missing(): number[];
  current(): ViewportSubscription;
}

export function createViewportRowModel<TRow>(): ViewportRowModel<TRow> {
  let sub: ViewportSubscription = { start: 0, end: -1, revision: 0 };
  let rows = new Map<number, TRow>();
  return {
    subscribe(start, end) {
      sub = { start, end, revision: sub.revision + 1 };
      const kept = new Map<number, TRow>();
      for (const [i, r] of rows) if (i >= start && i <= end) kept.set(i, r);
      rows = kept;
      return sub;
    },
    apply(delta) {
      if (delta.revision !== sub.revision) return false;
      for (const { index, row } of delta.upserts ?? [])
        if (index >= sub.start && index <= sub.end) rows.set(index, row);
      for (const index of delta.removes ?? []) rows.delete(index);
      return true;
    },
    getRow: (i) => rows.get(i),
    missing() {
      const out: number[] = [];
      for (let i = sub.start; i <= sub.end; i++) if (!rows.has(i)) out.push(i);
      return out;
    },
    current: () => sub,
  };
}
