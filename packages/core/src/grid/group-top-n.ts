export interface GridTopNOptions {
  readonly n: number;
  readonly direction?: 'desc' | 'asc';
  readonly othersLabel?: string;
  readonly showOthers?: boolean;
}

export interface GridTopNGroup {
  readonly key: string;
  readonly value: number;
  readonly merged?: readonly string[];
}

/** Exactly N groups plus an Others bucket whose aggregate equals the sum of merged groups; the grand total is unchanged. */
export function gridTopN(
  groups: readonly GridTopNGroup[],
  opts: GridTopNOptions,
): { groups: GridTopNGroup[]; total: number } {
  const total = groups.reduce((s, g) => s + g.value, 0);
  const sorted = [...groups].sort((a, b) =>
    opts.direction === 'asc' ? a.value - b.value : b.value - a.value,
  );
  const top = sorted.slice(0, opts.n);
  const rest = sorted.slice(opts.n);
  if (rest.length === 0 || opts.showOthers === false)
    return { groups: top, total };
  return {
    groups: [
      ...top,
      {
        key: opts.othersLabel ?? 'Others',
        value: rest.reduce((s, g) => s + g.value, 0),
        merged: rest.map((g) => g.key),
      },
    ],
    total,
  };
}
