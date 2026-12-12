export interface OrderedRow {
  readonly id: string;
  readonly order: number;
}

export interface SparseOrderOptions {
  readonly rowOrderGap?: number;
  readonly integer?: boolean;
  readonly onRowOrderChange?: (event: {
    changedRows: readonly OrderedRow[];
  }) => void;
}

export interface SparseOrder {
  readonly rows: () => readonly OrderedRow[];
  /** Moves rows to before `beforeId` (null = end). Only the moved rows change when there is room. */
  move(ids: readonly string[], beforeId: string | null): readonly OrderedRow[];
  /** Renumbers a small window with the gap. Reports every changed row. */
  rebalanceOrder(aroundId?: string, window?: number): readonly OrderedRow[];
}

export function createSparseOrder(
  initial: readonly OrderedRow[],
  options: SparseOrderOptions = {},
): SparseOrder {
  const gap = options.rowOrderGap ?? 1000;
  let rows = [...initial].sort((a, b) => a.order - b.order);
  const report = (changed: OrderedRow[]) => {
    if (changed.length) options.onRowOrderChange?.({ changedRows: changed });
    return changed;
  };
  const fits = (lo: number, hi: number, n: number) =>
    options.integer === false ? hi > lo : hi - lo > n;
  const between = (lo: number, hi: number, n: number, i: number) => {
    const v = lo + ((hi - lo) * (i + 1)) / (n + 1);
    return options.integer === false ? v : Math.floor(v);
  };
  return {
    rows: () => rows,
    move(ids, beforeId) {
      const moving = ids
        .map((id) => rows.find((r) => r.id === id))
        .filter((r): r is OrderedRow => !!r);
      const rest = rows.filter((r) => !ids.includes(r.id));
      const at =
        beforeId === null
          ? rest.length
          : rest.findIndex((r) => r.id === beforeId);
      if (at < 0) return [];
      const lo =
        at === 0
          ? rest[0]
            ? rest[0].order - gap * (moving.length + 1)
            : 0
          : rest[at - 1]!.order;
      const hi =
        at === rest.length
          ? (rest.at(-1)?.order ?? 0) + gap * (moving.length + 1)
          : rest[at]!.order;
      if (!fits(lo, hi, moving.length)) {
        rows = [...rest.slice(0, at), ...moving, ...rest.slice(at)].map(
          (r, i) => ({ ...r, order: (i + 1) * gap }),
        );
        return report(
          rows.filter(
            (r, i) =>
              r.order !== [...initial].find((x) => x.id === r.id)?.order ||
              i < 0,
          ),
        );
      }
      const placed = moving.map((r, i) => ({
        id: r.id,
        order: between(lo, hi, moving.length, i),
      }));
      rows = [...rest.slice(0, at), ...placed, ...rest.slice(at)];
      return report(placed);
    },
    rebalanceOrder(aroundId, window = 8) {
      const center = aroundId ? rows.findIndex((r) => r.id === aroundId) : 0;
      const from = Math.max(0, center - window);
      const to = Math.min(rows.length, center + window + 1);
      const lo = from === 0 ? 0 : rows[from - 1]!.order;
      const hi =
        to === rows.length ? lo + gap * (to - from + 1) : rows[to]!.order;
      const step = Math.max(
        options.integer === false ? 0 : 1,
        (hi - lo) / (to - from + 1),
      );
      const changed: OrderedRow[] = [];
      const next = rows.map((r, i) => {
        if (i < from || i >= to) return r;
        const order =
          options.integer === false
            ? lo + step * (i - from + 1)
            : Math.floor(lo + step * (i - from + 1));
        if (order !== r.order) changed.push({ id: r.id, order });
        return { id: r.id, order };
      });
      rows = next;
      return report(changed);
    },
  };
}
