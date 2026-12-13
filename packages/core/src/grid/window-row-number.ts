/** Row number, rank and dense rank within partitions in a chosen order. */
export function partitionRanks(
  rows: readonly Record<string, unknown>[],
  o: {
    fn: 'rowNumber' | 'rank' | 'denseRank';
    orderBy: string;
    partitionBy?: string;
    direction?: 'asc' | 'desc';
  },
): number[] {
  const out = new Array<number>(rows.length).fill(0);
  const dir = o.direction === 'desc' ? -1 : 1;
  const parts = new Map<string, number[]>();
  rows.forEach((r, i) => {
    const k = o.partitionBy ? `${r[o.partitionBy] as string}` : '';
    parts.set(k, [...(parts.get(k) ?? []), i]);
  });
  for (const idx of parts.values()) {
    const ord = [...idx].sort(
      (a, b) =>
        dir * (Number(rows[a]?.[o.orderBy]) - Number(rows[b]?.[o.orderBy])) ||
        a - b,
    );
    let rank = 0;
    let dense = 0;
    ord.forEach((rowIdx, p) => {
      const same =
        p > 0 && rows[ord[p - 1]!]?.[o.orderBy] === rows[rowIdx]?.[o.orderBy];
      if (!same) {
        rank = p + 1;
        dense++;
      }
      out[rowIdx] =
        o.fn === 'rowNumber' ? p + 1 : o.fn === 'rank' ? rank : dense;
    });
  }
  return out;
}

/** Top-N per group using a rank column. */
export function topNPerGroup(ranks: readonly number[], n: number): number[] {
  return ranks.flatMap((r, i) => (r <= n ? [i] : []));
}
